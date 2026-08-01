/**
 * Milestone 8 — push registration, local fallback, deep-link listeners.
 */
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { getSupabase } from './supabase';
import { isDemoMode } from './backendMode';

type NotificationsModule = typeof import('expo-notifications');

let Notifications: NotificationsModule | null = null;
let responseSub: { remove: () => void } | null = null;

async function loadNotifications(): Promise<NotificationsModule | null> {
  if (Notifications) return Notifications;
  try {
    Notifications = await import('expo-notifications');
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
    return Notifications;
  } catch {
    return null;
  }
}

export type NotificationDeepLink = {
  screen?: string;
  orderId?: string;
  productId?: string;
  [key: string]: unknown;
};

/** Route from push/inbox data payload */
export function openNotificationDeepLink(data?: NotificationDeepLink | null) {
  if (!data) {
    router.push('/notifications');
    return;
  }
  const screen = String(data.screen || '');
  if (screen === 'track' && data.orderId) {
    router.push({ pathname: '/track', params: { id: String(data.orderId) } });
    return;
  }
  if (screen === 'product' && data.productId) {
    router.push({ pathname: '/product/[id]', params: { id: String(data.productId) } });
    return;
  }
  if (screen === 'rewards') {
    router.push('/rewards');
    return;
  }
  if (screen === 'orders') {
    router.push('/(tabs)/orders');
    return;
  }
  router.push('/notifications');
}

export function startNotificationResponseListener() {
  void (async () => {
    const N = await loadNotifications();
    if (!N || responseSub) return;
    responseSub = N.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as NotificationDeepLink;
      openNotificationDeepLink(data);
    });
  })();
  return () => {
    responseSub?.remove();
    responseSub = null;
  };
}

export async function getPushPermissionStatus(): Promise<
  'granted' | 'denied' | 'undetermined' | 'unavailable'
> {
  const N = await loadNotifications();
  if (!N) return 'unavailable';
  const { status } = await N.getPermissionsAsync();
  return status as 'granted' | 'denied' | 'undetermined';
}

/**
 * Register / refresh Expo push token for the authenticated user.
 * Replaces prior token row for this device via upsert on token.
 */
export async function registerForPushNotifications(userId?: string): Promise<string | null> {
  if (isDemoMode()) return null;
  const N = await loadNotifications();
  if (!N) return null;

  if (Platform.OS === 'android') {
    await N.setNotificationChannelAsync('default', {
      name: 'SO GOOD',
      importance: N.AndroidImportance.DEFAULT,
    });
  }

  const { status: existing } = await N.getPermissionsAsync();
  let final = existing;
  if (existing !== 'granted') {
    const { status } = await N.requestPermissionsAsync();
    final = status;
  }
  if (final !== 'granted') return null;

  const projectId =
    Constants.easConfig?.projectId ??
    (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;

  try {
    const token = projectId
      ? (await N.getExpoPushTokenAsync({ projectId })).data
      : (await N.getExpoPushTokenAsync()).data;

    const sb = getSupabase();
    if (sb && token && userId) {
      // Drop stale tokens for this user on same platform (replacement)
      await sb.from('push_tokens').delete().eq('user_id', userId).eq('platform', Platform.OS);
      await sb.from('push_tokens').upsert(
        { token, user_id: userId, platform: Platform.OS },
        { onConflict: 'token' }
      );
    }
    return token;
  } catch {
    return null;
  }
}

export async function unregisterPushToken(userId?: string) {
  if (!userId || isDemoMode()) return;
  const sb = getSupabase();
  if (!sb) return;
  await sb.from('push_tokens').delete().eq('user_id', userId).eq('platform', Platform.OS);
}

export async function notifyLocal(
  title: string,
  body: string,
  data?: NotificationDeepLink
) {
  const N = await loadNotifications();
  if (!N) return;
  await N.scheduleNotificationAsync({
    content: { title, body, data: data || {} },
    trigger: null,
  });
}

/** After admin status RPC — fire push if payload present */
export async function dispatchOrderNotify(payload: {
  userId?: string;
  title?: string;
  body?: string;
  data?: Record<string, unknown>;
} | null) {
  if (!payload?.userId || !payload.title || !payload.body) return;
  const sb = getSupabase();
  if (!sb) {
    await notifyLocal(payload.title, payload.body, payload.data as NotificationDeepLink);
    return;
  }
  const base = process.env.EXPO_PUBLIC_SUPABASE_URL;
  if (!base) {
    await notifyLocal(payload.title, payload.body, payload.data as NotificationDeepLink);
    return;
  }
  try {
    const { data: session } = await sb.auth.getSession();
    const token = session.session?.access_token;
    if (!token) return;
    await fetch(`${base.replace(/\/$/, '')}/functions/v1/notify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        apikey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
      },
      body: JSON.stringify({
        title: payload.title,
        body: payload.body,
        userId: payload.userId,
        data: payload.data,
        type: 'order_status',
      }),
    });
  } catch {
    await notifyLocal(payload.title, payload.body, payload.data as NotificationDeepLink);
  }
}

export function openSettingsForNotifications() {
  void Linking.openSettings();
}
