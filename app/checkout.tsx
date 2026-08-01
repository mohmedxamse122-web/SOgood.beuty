import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Tap } from '../src/components/ui';
import {
  isLiveStripeCheckout,
  runCheckoutPayment,
  type PaymentMethodKind,
} from '../src/lib/payments';
import { quoteShipping } from '../src/lib/shipping';
import { notifyLocal } from '../src/lib/notifications';
import { requiresAuthToCheckout, isDemoMode, isCloudMode } from '../src/lib/backendMode';
import { defaultAddress } from '../src/lib/profile';
import { cartToLineItems, linesToCartSnapshot, validateDemoStock } from '../src/lib/orders';
import { useAppStore, type Order } from '../src/store';
import { useBrandFonts } from '../src/theme/FontProvider';
import { useThemeColors } from '../src/theme/ThemeContext';
import { spacing } from '../src/theme';
import { useT } from '../src/i18n';

export default function CheckoutScreen() {
  const t = useT();
  const fonts = useBrandFonts();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const cart = useAppStore((s) => s.cart);
  const couponCode = useAppStore((s) => s.couponCode);
  const placeOrder = useAppStore((s) => s.placeOrder);
  const commitCloudOrder = useAppStore((s) => s.commitCloudOrder);
  const addresses = useAppStore((s) => s.addresses);
  const user = useAppStore((s) => s.user);
  const notificationsOn = useAppStore((s) => s.settings.notifications);
  const mustSignIn = requiresAuthToCheckout() && !user;
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const methods: { kind: PaymentMethodKind; label: string; disabled?: boolean }[] = [
    {
      kind: 'mobile_money',
      label: t.payMobileMoney,
      disabled: isCloudMode(), // architecture ready; live Waafi later
    },
    { kind: 'card', label: t.payCard },
    { kind: 'cod', label: t.payCOD },
  ];
  const [method, setMethod] = useState<PaymentMethodKind>('cod');
  const [busy, setBusy] = useState(false);
  const [shippingFee, setShippingFee] = useState(5);
  const [carrier, setCarrier] = useState('Local courier');
  const [notes, setNotes] = useState('');
  const [submitKey] = useState(() => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  const subtotal = useMemo(
    () => cart.reduce((sum, c) => sum + c.product.price * c.qty, 0),
    [cart]
  );
  const discount = useMemo(
    () => (couponCode === 'SOGOOD10' ? +(subtotal * 0.1).toFixed(2) : 0),
    [couponCode, subtotal]
  );
  const cartTotal = +(subtotal - discount + shippingFee).toFixed(2);

  useEffect(() => {
    const preferred = defaultAddress(addresses);
    if (preferred) {
      setAddress(preferred.line);
      setPhone(preferred.phone);
    }
  }, [addresses]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const quote = await quoteShipping({
        address: address || 'default',
        freeShippingCoupon: couponCode === 'FREESHIP',
      });
      if (!alive) return;
      setShippingFee(quote.fee);
      setCarrier(quote.carrier);
    })();
    return () => {
      alive = false;
    };
  }, [address, couponCode]);

  useEffect(() => {
    if (!mustSignIn) return;
    Alert.alert(t.signInToCheckoutTitle, t.signInToCheckoutBody, [
      { text: t.visitBack, style: 'cancel', onPress: () => router.back() },
      {
        text: t.logIn,
        onPress: () =>
          router.replace({ pathname: '/login', params: { redirect: '/checkout' } }),
      },
    ]);
  }, [mustSignIn, t.signInToCheckoutTitle, t.signInToCheckoutBody, t.visitBack, t.logIn]);

  async function submit() {
    if (requiresAuthToCheckout() && !user) {
      Alert.alert(t.signInToCheckoutTitle, t.signInToCheckoutBody, [
        {
          text: t.logIn,
          onPress: () =>
            router.replace({ pathname: '/login', params: { redirect: '/checkout' } }),
        },
      ]);
      return;
    }
    if (!cart.length) {
      Alert.alert(t.cart, t.emptyCartAlert);
      return;
    }
    if (!address.trim() || !phone.trim()) {
      Alert.alert(t.missingInfo, `${t.shippingAddress} / ${t.phoneNumber}`);
      return;
    }
    if (method === 'mobile_money' && isCloudMode()) {
      Alert.alert(t.paymentMethod, 'Mobile money is coming soon. Use card or cash on delivery.');
      return;
    }
    if (method === 'card' && isCloudMode() && !isLiveStripeCheckout()) {
      Alert.alert(
        t.paymentMethod,
        'Card payments need Stripe publishable key + Edge Functions. Use Cash on Delivery, or finish Stripe setup.'
      );
      return;
    }
    const stockErr = validateDemoStock(cart);
    if (stockErr) {
      Alert.alert(t.checkout, stockErr);
      return;
    }

    setBusy(true);
    const draftId = `SG-${1000 + Math.floor(Math.random() * 9000)}`;
    const methodLabel = methods.find((m) => m.kind === method)?.label || method;

    try {
      const pay = await runCheckoutPayment({
        amount: cartTotal,
        method,
        methodLabel,
        idempotencyKey: submitKey,
        orderId: draftId,
        address: address.trim(),
        phone: phone.trim(),
        notes: notes.trim(),
        customerName: user?.name,
        customerEmail: user?.email,
        couponCode,
        shipping: shippingFee,
        discount,
        carrier,
        cart,
      });

      if (!pay.ok) {
        setBusy(false);
        Alert.alert(t.paymentMethod, pay.message || t.paymentFailed);
        return;
      }

      // Demo / simulated: create local order after simulated payment
      if (pay.simulated || isDemoMode() || !isCloudMode()) {
        if (pay.message) {
          // Transparent demo banner — not a real charge
        }
        const result = await placeOrder({
          orderId: pay.orderId,
          idempotencyKey: submitKey,
          address: address.trim(),
          phone: phone.trim(),
          paymentMethod: methodLabel,
          paymentStatus: pay.paymentStatus,
          paymentRef: pay.paymentRef,
          carrier,
          shippingFee,
          notes: notes.trim(),
        });
        if (!result.ok) {
          setBusy(false);
          Alert.alert(t.checkout, result.message);
          return;
        }
        if (notificationsOn) {
          void notifyLocal(t.orderConfirmed, t.notifyOrderOn, {
            screen: 'track',
            orderId: result.id,
          });
        }
        setBusy(false);
        router.replace({ pathname: '/confirmation', params: { id: result.id } });
        return;
      }

      // Cloud: order already created server-side — commit local cart clear
      const lines = cartToLineItems(cart);
      const order: Order = {
        id: pay.orderId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        items: linesToCartSnapshot(lines),
        subtotal,
        shipping: shippingFee,
        discount,
        total: cartTotal,
        address: address.trim(),
        phone: phone.trim(),
        paymentMethod: methodLabel,
        paymentStatus: pay.paymentStatus,
        paymentRef: pay.paymentRef,
        status: 'Pending',
        statusIndex: 0,
        carrier,
        customerName: user?.name,
        couponCode: couponCode || undefined,
        notes: notes.trim(),
      };
      commitCloudOrder(order);

      if (notificationsOn) {
        void notifyLocal(t.orderConfirmed, t.notifyOrderOn, {
          screen: 'track',
          orderId: pay.orderId,
        });
      }
      setBusy(false);
      router.replace({ pathname: '/confirmation', params: { id: pay.orderId } });
    } catch (e) {
      setBusy(false);
      Alert.alert(t.checkout, e instanceof Error ? e.message : t.paymentFailed);
    }
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: spacing.lg,
          paddingBottom: insets.bottom + 48,
        }}
      >
        <Tap onPress={() => router.back()} hitSlop={12} style={{ marginBottom: 12 }}>
          <Text style={{ color: colors.muted, fontFamily: fonts.sansMedium }}>{t.visitBack}</Text>
        </Tap>

        <Text style={[styles.eyebrow, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
          SO GOOD
        </Text>
        <Text style={[styles.title, { color: colors.text, fontFamily: fonts.display }]}>
          {t.checkout}
        </Text>

        {isDemoMode() && (
          <View style={[styles.banner, { backgroundColor: colors.goldSoft }]}>
            <Text style={{ color: colors.text, fontFamily: fonts.sansMedium, fontSize: 13 }}>
              Demo Mode — payments are simulated. No real charge occurs.
            </Text>
          </View>
        )}

        {isCloudMode() && method === 'card' && (
          <View style={[styles.banner, { backgroundColor: colors.goldSoft }]}>
            <Text style={{ color: colors.text, fontFamily: fonts.sans, fontSize: 13 }}>
              Card payments use Stripe. Your card is never stored on SO GOOD servers.
            </Text>
          </View>
        )}

        <Text style={[styles.label, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
          {t.shippingAddress}
        </Text>
        <TextInput
          value={address}
          onChangeText={setAddress}
          placeholder={t.shippingAddress}
          placeholderTextColor="#9A9A9A"
          multiline
          style={[styles.input, { color: colors.text, fontFamily: fonts.sans, borderColor: colors.border }]}
        />

        <Text style={[styles.label, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
          {t.phoneNumber}
        </Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="+252…"
          placeholderTextColor="#9A9A9A"
          style={[styles.input, { color: colors.text, fontFamily: fonts.sans, borderColor: colors.border }]}
        />

        <Text style={[styles.label, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
          {t.orderNotes}
        </Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Gate code, landmark…"
          placeholderTextColor="#9A9A9A"
          style={[styles.input, { color: colors.text, fontFamily: fonts.sans, borderColor: colors.border }]}
        />

        <Text style={[styles.label, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
          {t.paymentMethod}
        </Text>
        <View style={styles.methods}>
          {methods.map((m) => (
            <Tap
              key={m.kind}
              onPress={() => {
                if (m.disabled) {
                  Alert.alert(t.paymentMethod, 'Mobile money is coming soon.');
                  return;
                }
                setMethod(m.kind);
              }}
              style={[
                styles.method,
                {
                  borderColor: method === m.kind ? colors.text : colors.border,
                  opacity: m.disabled ? 0.45 : 1,
                },
              ]}
            >
              <Text style={{ fontFamily: fonts.sansSemi, color: colors.text, fontSize: 13 }}>
                {m.label}
                {m.disabled ? ' (soon)' : ''}
              </Text>
            </Tap>
          ))}
        </View>

        <View style={{ marginTop: 24 }}>
          <Text style={{ color: colors.muted, fontFamily: fonts.sans }}>
            {t.subtotal}: ${subtotal.toFixed(2)}
            {discount > 0 ? ` · ${t.discountLabel}: −$${discount.toFixed(2)}` : ''}
            {` · ${t.shippingFee}: $${shippingFee.toFixed(2)}`}
          </Text>
          <Text
            style={{
              color: colors.text,
              fontFamily: fonts.sansSemi,
              fontSize: 22,
              marginTop: 8,
              marginBottom: 20,
            }}
          >
            {t.totalLabel}: ${cartTotal.toFixed(2)}
          </Text>
          <Button
            label={mustSignIn ? t.logIn : t.placeOrder}
            loading={busy}
            disabled={busy}
            onPress={() => void submit()}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  eyebrow: { fontSize: 11, letterSpacing: 2.4 },
  title: { fontSize: 34, lineHeight: 40, marginTop: 8, marginBottom: 16 },
  banner: { padding: 12, marginBottom: 16 },
  label: {
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 14,
  },
  input: {
    borderBottomWidth: 1,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 4,
  },
  methods: { gap: 8 },
  method: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
