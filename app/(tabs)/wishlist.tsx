import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Share,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '../../src/store';
import { Button, EmptyState, ProductCard, Tap } from '../../src/components/ui';
import { isCloudMode } from '../../src/lib/backendMode';
import {
  getCartWishlistSyncStatus,
  subscribeCartWishlistSync,
  type SyncStatus,
} from '../../src/lib/cartWishlist';
import { useBrandFonts } from '../../src/theme/FontProvider';
import { useThemeColors } from '../../src/theme/ThemeContext';
import { spacing } from '../../src/theme';
import { useT } from '../../src/i18n';

export default function WishlistScreen() {
  const t = useT();
  const fonts = useBrandFonts();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);
  const addToCart = useAppStore((s) => s.addToCart);
  const catalog = useAppStore((s) => s.catalog);
  const user = useAppStore((s) => s.user);
  const items = catalog.filter((p) => wishlistIds.includes(p.id));
  const colW = (width - spacing.lg * 2 - 14) / 2;
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(getCartWishlistSyncStatus());
  const cloudSignedIn = isCloudMode() && Boolean(user?.id);

  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(rise, {
        toValue: 0,
        duration: 440,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, rise]);

  useEffect(() => subscribeCartWishlistSync(setSyncStatus), []);

  async function shareList() {
    const list =
      items.length > 0
        ? items.map((p, i) => `${i + 1}. ${p.name} — $${p.price.toFixed(2)}`).join('\n')
        : '—';
    try {
      await Share.share({ message: t.shareSavedMsg.replace('{list}', list) });
    } catch {
      // cancelled
    }
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg, paddingTop: insets.top + 18 }]}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 56 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: fade, transform: [{ translateY: rise }] }}>
          <View style={styles.head}>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 11,
                  letterSpacing: 2.4,
                  color: colors.muted,
                  fontFamily: fonts.sansMedium,
                }}
              >
                {t.tabSaved}
              </Text>
              <Text style={{ fontSize: 34, color: colors.text, fontFamily: fonts.display, marginTop: 6 }}>
                {t.wishlist}
              </Text>
            </View>
            {items.length > 0 && (
              <Tap onPress={() => void shareList()}>
                <Text style={{ color: colors.gold, fontFamily: fonts.sansSemi }}>{t.shareSaved}</Text>
              </Tap>
            )}
          </View>

          {cloudSignedIn && (
            <View style={styles.syncRow}>
              {syncStatus === 'syncing' ? (
                <ActivityIndicator size="small" color={colors.gold} />
              ) : null}
              <Text style={{ color: colors.muted, fontSize: 12, fontFamily: fonts.sans }}>
                {syncStatus === 'syncing'
                  ? t.wishlistSyncing
                  : syncStatus === 'error'
                    ? t.wishlistSyncError
                    : syncStatus === 'ok'
                      ? t.wishlistSynced
                      : t.wishlistCloudHint}
              </Text>
            </View>
          )}
          {!isCloudMode() && (
            <Text style={{ color: colors.muted, fontSize: 12, fontFamily: fonts.sans, marginBottom: 14 }}>
              {t.wishlistDemoHint}
            </Text>
          )}

          {items.length === 0 ? (
            <EmptyState
              title={t.wishlistEmpty}
              body={t.comeForItHint}
              actionLabel={t.browseProducts}
              onAction={() => router.push('/(tabs)/home')}
            />
          ) : (
            <View style={styles.grid}>
              {items.map((p) => (
                <View key={p.id} style={{ width: colW }}>
                  <ProductCard
                    product={p}
                    width={colW}
                    wished
                    onToggleWish={() => toggleWishlist(p.id)}
                  />
                  <Button
                    label={t.moveToCart}
                    variant="ghost"
                    onPress={() => {
                      addToCart(p);
                      toggleWishlist(p.id);
                    }}
                    style={{ marginTop: 8 }}
                  />
                </View>
              ))}
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 10 },
  syncRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
});
