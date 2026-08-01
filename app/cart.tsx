import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, EmptyState, ProductCard, SectionHeader, Tap } from '../src/components/ui';
import { ProductThumb } from '../src/components/ProductPhoto';
import { isCloudMode } from '../src/lib/backendMode';
import {
  getCartWishlistSyncStatus,
  subscribeCartWishlistSync,
  type SyncStatus,
} from '../src/lib/cartWishlist';
import { useAppStore } from '../src/store';
import { useBrandFonts } from '../src/theme/FontProvider';
import { useThemeColors } from '../src/theme/ThemeContext';
import { spacing } from '../src/theme';
import { useT } from '../src/i18n';

export default function CartScreen() {
  const t = useT();
  const fonts = useBrandFonts();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const cart = useAppStore((s) => s.cart);
  const catalog = useAppStore((s) => s.catalog);
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);
  const updateQty = useAppStore((s) => s.updateQty);
  const removeFromCart = useAppStore((s) => s.removeFromCart);
  const clearCart = useAppStore((s) => s.clearCart);
  const user = useAppStore((s) => s.user);
  const couponCode = useAppStore((s) => s.couponCode);
  const applyCoupon = useAppStore((s) => s.applyCoupon);
  const clearCoupon = useAppStore((s) => s.clearCoupon);
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(getCartWishlistSyncStatus());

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

  const subtotal = useMemo(
    () => cart.reduce((sum, c) => sum + c.product.price * c.qty, 0),
    [cart]
  );
  const discount = useMemo(
    () => (couponCode === 'SOGOOD10' ? +(subtotal * 0.1).toFixed(2) : 0),
    [couponCode, subtotal]
  );
  const shipping = useMemo(() => {
    if (!cart.length) return 0;
    return couponCode === 'FREESHIP' ? 0 : 5;
  }, [cart.length, couponCode]);
  const total = +(subtotal - discount + shipping).toFixed(2);
  const suggested = catalog.filter((p) => !cart.some((c) => c.product.id === p.id)).slice(0, 6);
  const cloudSignedIn = isCloudMode() && Boolean(user?.id);

  function onApplyCoupon() {
    const result = applyCoupon(couponInput);
    setCouponMsg(result.message);
    if (result.ok) setCouponInput('');
  }

  function onClearCart() {
    Alert.alert(t.clearCartTitle, t.clearCartBody, [
      { text: t.visitBack, style: 'cancel' },
      {
        text: t.clearCart,
        style: 'destructive',
        onPress: () => clearCart(),
      },
    ]);
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg, paddingTop: insets.top + 12 }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        <Animated.View style={{ opacity: fade, transform: [{ translateY: rise }] }}>
          <View style={{ paddingHorizontal: spacing.lg }}>
            <Tap onPress={() => router.back()} hitSlop={12} style={styles.back}>
              <Text style={{ color: colors.muted, fontFamily: fonts.sansMedium }}>{t.visitBack}</Text>
            </Tap>
            <View style={styles.headRow}>
              <Text
                style={{
                  fontSize: 36,
                  color: colors.text,
                  fontFamily: fonts.display,
                  flex: 1,
                }}
              >
                {t.yourCart}
              </Text>
              {cart.length > 0 && (
                <Tap onPress={onClearCart} hitSlop={8}>
                  <Text style={{ color: colors.danger, fontFamily: fonts.sansMedium, fontSize: 13 }}>
                    {t.clearCart}
                  </Text>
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
                    ? t.cartSyncing
                    : syncStatus === 'error'
                      ? t.cartSyncError
                      : syncStatus === 'ok'
                        ? t.cartSynced
                        : t.cartCloudHint}
                </Text>
              </View>
            )}
            {isCloudMode() && !user?.id && (
              <Text style={{ color: colors.muted, fontSize: 12, fontFamily: fonts.sans, marginBottom: 12 }}>
                {t.cartGuestHint}
              </Text>
            )}
            {!isCloudMode() && (
              <Text style={{ color: colors.muted, fontSize: 12, fontFamily: fonts.sans, marginBottom: 12 }}>
                {t.cartDemoHint}
              </Text>
            )}

            {cart.length === 0 ? (
              <EmptyState
                title={t.cartEmpty}
                body={t.cartEmptyBody}
                actionLabel={t.browseProducts}
                onAction={() => router.replace('/(tabs)/home')}
              />
            ) : (
              cart.map((item) => (
                <View key={item.product.id} style={[styles.row, { borderBottomColor: colors.border }]}>
                  <ProductThumb product={item.product} size={64} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontFamily: fonts.sansMedium }} numberOfLines={2}>
                      {item.product.name}
                    </Text>
                    <Text style={{ color: colors.muted, marginTop: 4, fontFamily: fonts.sans }}>
                      ${item.product.price.toFixed(2)}
                    </Text>
                    <View style={styles.qtyRow}>
                      <Tap
                        hitSlop={14}
                        style={[styles.qtyHit, { backgroundColor: colors.accentSoft }]}
                        onPress={() => updateQty(item.product.id, item.qty - 1)}
                      >
                        <Text style={{ fontSize: 20, color: colors.text, fontWeight: '600' }}>−</Text>
                      </Tap>
                      <Text
                        style={{
                          minWidth: 16,
                          textAlign: 'center',
                          fontFamily: fonts.sansSemi,
                          color: colors.text,
                        }}
                      >
                        {item.qty}
                      </Text>
                      <Tap
                        hitSlop={14}
                        style={[styles.qtyHit, { backgroundColor: colors.accentSoft }]}
                        onPress={() => updateQty(item.product.id, item.qty + 1)}
                      >
                        <Text style={{ fontSize: 20, color: colors.text, fontWeight: '600' }}>+</Text>
                      </Tap>
                    </View>
                  </View>
                  <Tap hitSlop={12} onPress={() => removeFromCart(item.product.id)}>
                    <Text style={{ fontSize: 24, color: colors.muted, padding: 6 }}>×</Text>
                  </Tap>
                </View>
              ))
            )}

            {cart.length > 0 && (
              <View style={{ marginTop: 28, marginBottom: 24 }}>
                <Text
                  style={{
                    fontFamily: fonts.sansBold,
                    fontSize: 16,
                    color: colors.text,
                    marginBottom: 12,
                  }}
                >
                  {t.orderSummary}
                </Text>
                <View style={styles.couponRow}>
                  <TextInput
                    value={couponInput}
                    onChangeText={setCouponInput}
                    placeholder={t.couponCode}
                    placeholderTextColor={colors.muted}
                    autoCapitalize="characters"
                    style={[
                      styles.couponInput,
                      { borderBottomColor: colors.text, color: colors.text, fontFamily: fonts.sans },
                    ]}
                  />
                  <Tap style={[styles.applyBtn, { backgroundColor: colors.accent }]} onPress={onApplyCoupon}>
                    <Text style={{ color: '#FFF', fontFamily: fonts.sansSemi, fontSize: 13 }}>{t.apply}</Text>
                  </Tap>
                </View>
                {!!couponMsg && (
                  <Text style={{ color: colors.muted, fontSize: 12, fontFamily: fonts.sans }}>{couponMsg}</Text>
                )}
                {!!couponCode && (
                  <Tap onPress={clearCoupon}>
                    <Text style={{ color: colors.softGreen, marginBottom: 8, fontFamily: fonts.sansMedium }}>
                      {t.appliedCoupon.replace('{code}', couponCode)}
                    </Text>
                  </Tap>
                )}
                <Line
                  label={t.subtotal}
                  value={`$${subtotal.toFixed(2)}`}
                  fonts={fonts}
                  muted={colors.muted}
                  ink={colors.text}
                />
                {discount > 0 && (
                  <Line
                    label={t.discountLabel}
                    value={`−$${discount.toFixed(2)}`}
                    fonts={fonts}
                    muted={colors.muted}
                    ink={colors.softGreen}
                  />
                )}
                <Line
                  label={t.shippingFee}
                  value={`$${shipping.toFixed(2)}`}
                  fonts={fonts}
                  muted={colors.muted}
                  ink={colors.text}
                />
                <View style={styles.totalRow}>
                  <Text style={{ fontFamily: fonts.sansSemi, color: colors.text }}>{t.totalLabel}</Text>
                  <Text style={{ fontSize: 28, fontFamily: fonts.display, color: colors.text }}>
                    ${total.toFixed(2)}
                  </Text>
                </View>
                <Text style={{ color: colors.muted, marginTop: 8, fontFamily: fonts.sans, fontSize: 13 }}>
                  {t.deliveryEstimate}
                </Text>
                <Button
                  label={t.checkout}
                  disabled={!cart.length}
                  onPress={() => router.push('/checkout')}
                  style={{ marginTop: 20 }}
                />
              </View>
            )}
          </View>

          {suggested.length > 0 && (
            <>
              <SectionHeader title={t.recommended} />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: 14 }}
              >
                {suggested.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    wished={wishlistIds.includes(p.id)}
                    onToggleWish={() => toggleWishlist(p.id)}
                  />
                ))}
              </ScrollView>
            </>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function Line({
  label,
  value,
  fonts,
  muted,
  ink,
}: {
  label: string;
  value: string;
  fonts: ReturnType<typeof useBrandFonts>;
  muted: string;
  ink: string;
}) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
      <Text style={{ color: muted, fontFamily: fonts.sans }}>{label}</Text>
      <Text style={{ color: ink, fontFamily: fonts.sansMedium }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  back: { marginBottom: 18, alignSelf: 'flex-start' },
  headRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 10, gap: 12 },
  syncRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  row: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 10 },
  qtyHit: {
    minWidth: 34,
    minHeight: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  couponRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  couponInput: {
    flex: 1,
    borderBottomWidth: 1,
    paddingVertical: 12,
    fontSize: 15,
  },
  applyBtn: { paddingHorizontal: 18, justifyContent: 'center' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 10,
  },
});
