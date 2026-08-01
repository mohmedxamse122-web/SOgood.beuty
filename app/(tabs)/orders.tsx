import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState, Tap } from '../../src/components/ui';
import { isCloudMode } from '../../src/lib/backendMode';
import { fetchOrdersCloud } from '../../src/lib/cloud';
import { normalizeStatus } from '../../src/lib/orders';
import { useAppStore, type Order } from '../../src/store';
import { useBrandFonts } from '../../src/theme/FontProvider';
import { useThemeColors } from '../../src/theme/ThemeContext';
import { spacing } from '../../src/theme';
import { useT } from '../../src/i18n';
import { translateOrderStep } from '../../src/i18n/orderSteps';

function isActive(o: Order) {
  const s = normalizeStatus(o.status);
  return !['Delivered', 'Cancelled', 'Refunded'].includes(s);
}

export default function OrdersScreen() {
  const t = useT();
  const fonts = useBrandFonts();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const orders = useAppStore((s) => s.orders);
  const mergeOrders = useAppStore((s) => s.mergeOrders);
  const user = useAppStore((s) => s.user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isCloudMode() || !user?.id) return;
    setLoading(true);
    setError(null);
    const remote = await fetchOrdersCloud(user.email);
    setLoading(false);
    if (remote === null) {
      setError(t.ordersLoadError);
      return;
    }
    mergeOrders(remote);
  }, [mergeOrders, t.ordersLoadError, user?.email, user?.id]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const current = useMemo(() => orders.filter(isActive), [orders]);
  const past = useMemo(() => orders.filter((o) => !isActive(o)), [orders]);

  function OrderRow({ order }: { order: Order }) {
    return (
      <Tap
        style={[styles.row, { borderBottomColor: colors.border }]}
        onPress={() => router.push({ pathname: '/track', params: { id: order.id } })}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, color: colors.text, fontFamily: fonts.sansSemi }}>
            {t.orderHash.replace('{id}', order.id)}
          </Text>
          <Text style={{ color: colors.muted, marginTop: 4, fontSize: 13, fontFamily: fonts.sans }}>
            {translateOrderStep(order.status, t)} · ${order.total.toFixed(2)}
          </Text>
          <Text style={{ color: colors.gold, marginTop: 4, fontSize: 12, fontFamily: fonts.sansMedium }}>
            {new Date(order.createdAt).toLocaleDateString()} ·{' '}
            {t.itemsCount.replace('{n}', String(order.items.length))} · {order.paymentStatus}
          </Text>
        </View>
        <Text style={{ fontSize: 22, color: colors.muted }}>›</Text>
      </Tap>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg, paddingTop: insets.top + 18 }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 48 }}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={() => void refresh()} />
        }
      >
        <Text style={{ fontSize: 11, letterSpacing: 2.4, color: colors.muted, fontFamily: fonts.sansMedium }}>
          {t.tabOrders}
        </Text>
        <Text style={{ fontSize: 36, color: colors.text, fontFamily: fonts.display, marginTop: 8, marginBottom: 16 }}>
          {t.orders}
        </Text>

        {loading && orders.length === 0 ? (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <ActivityIndicator color={colors.gold} />
            <Text style={{ marginTop: 12, color: colors.muted, fontFamily: fonts.sans }}>
              {t.loadingOrders}
            </Text>
          </View>
        ) : null}

        {!!error && (
          <Text style={{ color: colors.danger, marginBottom: 16, fontFamily: fonts.sans }}>{error}</Text>
        )}

        {orders.length === 0 && !loading ? (
          <EmptyState
            title={t.ordersEmpty}
            actionLabel={t.browseProducts}
            onAction={() => router.push('/(tabs)/home')}
          />
        ) : (
          <>
            {current.length > 0 && (
              <>
                <Text style={[styles.section, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
                  {t.currentOrders}
                </Text>
                {current.map((order) => (
                  <OrderRow key={order.id} order={order} />
                ))}
              </>
            )}
            {past.length > 0 && (
              <>
                <Text
                  style={[
                    styles.section,
                    { color: colors.muted, fontFamily: fonts.sansMedium, marginTop: 24 },
                  ]}
                >
                  {t.pastOrders}
                </Text>
                {past.map((order) => (
                  <OrderRow key={order.id} order={order} />
                ))}
              </>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  section: {
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
});
