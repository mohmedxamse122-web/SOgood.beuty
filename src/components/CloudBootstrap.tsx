import { useEffect } from 'react';
import * as Linking from 'expo-linking';
import { completeAuthFromUrl, restoreSession, subscribeAuth } from '../lib/auth';
import { mergeGuestCartWishlistOnLogin } from '../lib/cartWishlist';
import { fetchOrdersCloud, fetchProductsCloud } from '../lib/cloud';
import { fetchAddressesCloud, fetchProfileCloud } from '../lib/profile';
import { registerForPushNotifications, startNotificationResponseListener } from '../lib/notifications';
import { fetchNotificationPrefs } from '../lib/notificationInbox';
import { useAppStore } from '../store';
import type { User } from '../store';

/** Hydrate session, catalog, cart/wishlist merge, profile, addresses, orders + push */
export function CloudBootstrap() {
  const login = useAppStore((s) => s.login);
  const logout = useAppStore((s) => s.logout);
  const user = useAppStore((s) => s.user);
  const setCatalog = useAppStore((s) => s.setCatalog);
  const setAddresses = useAppStore((s) => s.setAddresses);
  const mergeOrders = useAppStore((s) => s.mergeOrders);
  const updateSettings = useAppStore((s) => s.updateSettings);

  useEffect(() => {
    const stop = startNotificationResponseListener();
    return () => stop();
  }, []);

  useEffect(() => {
    let alive = true;

    async function hydrateForUser(sessionUser: User) {
      login(sessionUser);
      if (sessionUser.id) {
        const profile = await fetchProfileCloud(sessionUser.id);
        if (alive && profile) login({ ...sessionUser, ...profile });
        const addresses = await fetchAddressesCloud();
        if (alive && addresses) setAddresses(addresses);
        if (alive) await mergeGuestCartWishlistOnLogin();
        const remote = await fetchOrdersCloud(sessionUser.email);
        if (alive && remote) mergeOrders(remote);

        const prefs = await fetchNotificationPrefs();
        if (alive) {
          updateSettings({ notifications: prefs.pushEnabled });
          if (prefs.pushEnabled) {
            void registerForPushNotifications(sessionUser.id);
          }
        }
      }
    }

    (async () => {
      const products = await fetchProductsCloud();
      if (alive) setCatalog(products);

      const sessionUser = await restoreSession();
      if (alive && sessionUser) await hydrateForUser(sessionUser);
    })();

    const unsub = subscribeAuth((u) => {
      if (!alive) return;
      if (u) {
        void hydrateForUser(u);
      } else if (useAppStore.getState().user?.id) {
        logout();
      }
    });

    const onUrl = ({ url }: { url: string }) => {
      if (!url.includes('auth/callback') && !url.includes('access_token')) return;
      void completeAuthFromUrl(url).then((result) => {
        if (result.ok) void hydrateForUser(result.user);
      });
    };
    const linkSub = Linking.addEventListener('url', onUrl);

    return () => {
      alive = false;
      unsub();
      linkSub.remove();
    };
  }, [login, logout, setCatalog, setAddresses, mergeOrders, updateSettings]);

  useEffect(() => {
    if (!user?.id) return;
    void fetchNotificationPrefs().then((prefs) => {
      if (prefs.pushEnabled) void registerForPushNotifications(user.id);
    });
  }, [user?.id]);

  return null;
}
