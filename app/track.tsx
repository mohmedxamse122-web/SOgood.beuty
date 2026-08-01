import { useEffect, useState } from 'react';
import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tap } from '../src/components/ui';
import { fetchOrderEventsCloud, normalizeStatus, type OrderEvent } from '../src/lib/orders';
import { useAppStore } from '../src/store';
import { ORDER_STEPS, spacing } from '../src/theme';
import { useBrandFonts } from '../src/theme/FontProvider';
import { useThemeColors } from '../src/theme/ThemeContext';
import { useT } from '../src/i18n';
import { translateOrderStep } from '../src/i18n/orderSteps';

export default function TrackScreen() {
  const fonts = useBrandFonts();
  const colors = useThemeColors();
  const t = useT();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const orders = useAppStore((s) => s.orders);
  const order = orders.find((o) => o.id === id) ?? orders[0];
  const status = order ? normalizeStatus(order.status) : 'Pending';
  const current = order?.statusIndex ?? 0;
  const terminal = status === 'Cancelled' || status === 'Refunded';
  const [events, setEvents] = useState<OrderEvent[]>([]);

  useEffect(() => {
    if (!order?.id) return;
    void fetchOrderEventsCloud(order.id).then(setEvents);
  }, [order?.id]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12, backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.lg,
          paddingBottom: insets.bottom + 40,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Tap onPress={() => router.back()} hitSlop={12} style={styles.back}>
          <Text style={[styles.backText, { fontFamily: fonts.sansMedium, color: colors.muted }]}>
            {t.visitBack}
          </Text>
        </Tap>

        <Text style={[styles.title, { fontFamily: fonts.display, color: colors.text }]}>
          {t.trackOrder}
        </Text>
        <Text style={[styles.meta, { fontFamily: fonts.sansMedium, color: colors.muted }]}>
          {t.orderHash.replace('{id}', order?.id || id || '—')}
        </Text>
        {order && (
          <Text style={[styles.meta, { fontFamily: fonts.sans, color: colors.muted }]}>
            {translateOrderStep(order.status, t)} · {t.paymentStatusLabel}: {order.paymentStatus} · $
            {order.total.toFixed(2)}
          </Text>
        )}
        {order?.paymentRef ? (
          <Text style={[styles.ref, { fontFamily: fonts.sans, color: colors.muted }]}>
            {t.paymentRef}: {order.paymentRef}
          </Text>
        ) : null}

        {terminal ? (
          <View style={[styles.terminal, { backgroundColor: colors.goldSoft }]}>
            <Text style={{ fontFamily: fonts.sansSemi, color: colors.text, fontSize: 16 }}>
              {translateOrderStep(status, t)}
            </Text>
          </View>
        ) : (
          <View style={styles.steps}>
            {ORDER_STEPS.map((step, i) => {
              const done = i <= current;
              const active = i === current;
              return (
                <View key={step} style={[styles.step, { borderBottomColor: colors.border }]}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: done ? colors.accent : colors.border },
                      active && { backgroundColor: colors.gold, transform: [{ scale: 1.25 }] },
                    ]}
                  />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: done ? colors.text : colors.muted,
                        fontFamily: active ? fonts.sansSemi : fonts.sans,
                        fontSize: 15,
                      }}
                    >
                      {translateOrderStep(step, t)}
                    </Text>
                    {active && (
                      <Text style={{ color: colors.gold, fontSize: 11, marginTop: 4, fontFamily: fonts.sansMedium }}>
                        ●
                      </Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {events.length > 0 && (
          <View style={{ marginTop: 20 }}>
            <Text style={[styles.label, { fontFamily: fonts.sansMedium, color: colors.muted }]}>
              Timeline
            </Text>
            {events.map((e) => (
              <Text
                key={e.id}
                style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: 12, marginTop: 6 }}
              >
                {new Date(e.createdAt).toLocaleString()} · {translateOrderStep(e.status, t)}
                {e.note ? ` — ${e.note}` : ''}
              </Text>
            ))}
          </View>
        )}

        {order && (
          <View style={[styles.ship, { borderTopColor: colors.border }]}>
            <Text style={[styles.label, { fontFamily: fonts.sansMedium, color: colors.muted }]}>
              {t.orderDetails}
            </Text>
            {order.items.map((line) => (
              <View key={`${line.product.id}-${line.qty}`} style={styles.line}>
                {!!line.product.image && (
                  <Image source={{ uri: line.product.image }} style={styles.thumb} />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontFamily: fonts.sansMedium }} numberOfLines={2}>
                    {line.product.name}
                  </Text>
                  <Text style={{ color: colors.muted, fontFamily: fonts.sans, marginTop: 4, fontSize: 12 }}>
                    {line.qty} × ${line.product.price.toFixed(2)}
                  </Text>
                </View>
                <Text style={{ color: colors.text, fontFamily: fonts.sansSemi }}>
                  ${(line.product.price * line.qty).toFixed(2)}
                </Text>
              </View>
            ))}
            <Text style={{ color: colors.muted, fontFamily: fonts.sans, marginTop: 12 }}>
              {t.subtotal}: ${order.subtotal.toFixed(2)}
              {order.discount > 0 ? ` · ${t.discountLabel}: −$${order.discount.toFixed(2)}` : ''}
              {` · ${t.shippingFee}: $${order.shipping.toFixed(2)}`}
            </Text>
            <Text style={{ color: colors.text, fontFamily: fonts.sansSemi, marginTop: 6, fontSize: 18 }}>
              {t.totalLabel}: ${order.total.toFixed(2)}
            </Text>
            {!!order.couponCode && (
              <Text style={{ color: colors.softGreen, fontFamily: fonts.sans, marginTop: 6 }}>
                {order.couponCode}
              </Text>
            )}
            {!!order.notes && (
              <Text style={{ color: colors.muted, fontFamily: fonts.sans, marginTop: 8 }}>
                {t.orderNotes}: {order.notes}
              </Text>
            )}
            <Text style={[styles.label, { fontFamily: fonts.sansMedium, color: colors.muted, marginTop: 18 }]}>
              {t.shipTo}
            </Text>
            <Text style={[styles.addr, { fontFamily: fonts.sans, color: colors.text }]}>{order.address}</Text>
            <Text style={[styles.meta, { fontFamily: fonts.sans, color: colors.muted }]}>{order.phone}</Text>
            {order.trackingNumber ? (
              <Tap
                onPress={() => {
                  if (order.trackingUrl) void Linking.openURL(order.trackingUrl);
                }}
                style={{ marginTop: 14 }}
              >
                <Text style={[styles.link, { fontFamily: fonts.sansSemi, color: colors.gold }]}>
                  {order.carrier || t.adminTracking}: {order.trackingNumber} →
                </Text>
              </Tap>
            ) : (
              <Text style={[styles.ref, { fontFamily: fonts.sans, marginTop: 12, color: colors.muted }]}>
                {t.trackingPending}
              </Text>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  back: { marginBottom: 18, alignSelf: 'flex-start' },
  backText: { fontSize: 14 },
  title: { fontSize: 34, lineHeight: 40 },
  meta: { marginTop: 6, fontSize: 13, lineHeight: 18 },
  ref: { marginTop: 4, fontSize: 12 },
  terminal: { marginTop: 24, padding: 16 },
  steps: { marginTop: 28 },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  ship: {
    marginTop: 28,
    paddingTop: 18,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  label: {
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  addr: { fontSize: 15, lineHeight: 22 },
  link: { fontSize: 14 },
  line: { flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 12 },
  thumb: { width: 48, height: 48 },
});
