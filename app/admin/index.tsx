import { useCallback, useState } from 'react';
import {
  Alert,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton, Tap } from '../../src/components/ui';
import { AdminProductsPanel } from '../../src/components/AdminProductsPanel';
import { ADMIN_PIN } from '../../src/lib/config';
import { fetchMyRole } from '../../src/lib/auth';
import {
  DeskTicket,
  fetchAllOrdersAdmin,
  listDeskTickets,
  updateDeskTicketStatus,
} from '../../src/lib/cloud';
import { trackingUrlFor } from '../../src/lib/shipping';
import { adminRefundPayment } from '../../src/lib/payments';
import { isSupabaseConfigured } from '../../src/lib/supabase';
import { Order, useAppStore } from '../../src/store';
import { FULFILLMENT_STEPS, normalizeStatus } from '../../src/lib/orders';
import { useBrandFonts } from '../../src/theme/FontProvider';
import { spacing } from '../../src/theme';
import { useT } from '../../src/i18n';
import { translateOrderStep } from '../../src/i18n/orderSteps';

export default function AdminScreen() {
  const fonts = useBrandFonts();
  const t = useT();
  const insets = useSafeAreaInsets();
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [tickets, setTickets] = useState<DeskTicket[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tab, setTab] = useState<'clinic' | 'orders' | 'products'>('orders');
  const [trackingDraft, setTrackingDraft] = useState<Record<string, string>>({});
  const [orderQuery, setOrderQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const advance = useAppStore((s) => s.advanceOrderStatus);
  const setTracking = useAppStore((s) => s.setOrderTracking);
  const setOrderStatus = useAppStore((s) => s.setOrderStatus);
  const localOrders = useAppStore((s) => s.orders);
  const user = useAppStore((s) => s.user);
  const updateUser = useAppStore((s) => s.updateUser);

  const refresh = useCallback(async () => {
    const desk = await listDeskTickets();
    setTickets(desk);
    const cloud = await fetchAllOrdersAdmin();
    const map = new Map<string, Order>();
    [...cloud, ...localOrders].forEach((o) => map.set(o.id, o));
    setOrders(Array.from(map.values()).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)));
  }, [localOrders]);

  async function unlock() {
    if (pin.trim() !== ADMIN_PIN) {
      Alert.alert(t.adminTitle, t.adminBadPin);
      return;
    }
    // Cloud mode: PIN + profiles.role = admin (RLS requires it)
    if (isSupabaseConfigured) {
      if (!user?.id) {
        Alert.alert(t.adminTitle, 'Log in with a staff account first, then unlock with PIN.');
        return;
      }
      const role = await fetchMyRole();
      updateUser({ role });
      if (role !== 'admin') {
        Alert.alert(
          t.adminTitle,
          "Account is not admin. In Supabase SQL run:\nupdate profiles set role = 'admin' where email = 'you@…'"
        );
        return;
      }
    }
    setUnlocked(true);
    await refresh();
  }

  async function setTicketStatus(id: string, status: DeskTicket['status']) {
    await updateDeskTicketStatus(id, status);
    await refresh();
  }

  if (!unlocked) {
    return (
      <View
        style={[
          styles.screen,
          {
            paddingTop: insets.top + 24,
            paddingHorizontal: spacing.lg,
            paddingBottom: insets.bottom + 40,
          },
        ]}
      >
        <Text style={[styles.eyebrow, { fontFamily: fonts.sansMedium }]}>SO GOOD</Text>
        <Text style={[styles.title, { fontFamily: fonts.display }]}>{t.adminTitle}</Text>
        <Text style={[styles.hint, { fontFamily: fonts.sans }]}>{t.adminPinHint}</Text>
        <TextInput
          value={pin}
          onChangeText={setPin}
          secureTextEntry
          placeholder="••••"
          placeholderTextColor="#9A9A9A"
          style={[styles.pinInput, { fontFamily: fonts.sans }]}
        />
        <PrimaryButton label={t.adminUnlock} onPress={unlock} />
        <Text style={[styles.backend, { fontFamily: fonts.sans }]}>
          {isSupabaseConfigured ? t.backendCloud : t.backendLocal}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 18 }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: spacing.lg,
          paddingBottom: insets.bottom + 48,
        }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} />}
      >
        <Text style={[styles.eyebrow, { fontFamily: fonts.sansMedium }]}>SO GOOD</Text>
        <Text style={[styles.title, { fontFamily: fonts.display }]}>{t.adminTitle}</Text>

        <View style={styles.tabs}>
          <Tap
            onPress={() => setTab('products')}
            style={[styles.tab, tab === 'products' && styles.tabOn]}
          >
            <Text
              style={{
                fontFamily: fonts.sansSemi,
                color: tab === 'products' ? '#FFFFFF' : '#111111',
                fontSize: 13,
              }}
            >
              Products
            </Text>
          </Tap>
          <Tap
            onPress={() => setTab('clinic')}
            style={[styles.tab, tab === 'clinic' && styles.tabOn]}
          >
            <Text
              style={{
                fontFamily: fonts.sansSemi,
                color: tab === 'clinic' ? '#FFFFFF' : '#111111',
                fontSize: 13,
              }}
            >
              {t.adminClinic}
            </Text>
          </Tap>
          <Tap
            onPress={() => setTab('orders')}
            style={[styles.tab, tab === 'orders' && styles.tabOn]}
          >
            <Text
              style={{
                fontFamily: fonts.sansSemi,
                color: tab === 'orders' ? '#FFFFFF' : '#111111',
                fontSize: 13,
              }}
            >
              {t.adminOrders}
            </Text>
          </Tap>
        </View>

        {tab === 'products' && <AdminProductsPanel />}

        {tab === 'clinic' &&
          (tickets.length === 0 ? (
            <Text style={[styles.empty, { fontFamily: fonts.sans }]}>
              {t.adminEmptyTickets}
            </Text>
          ) : (
            tickets.map((ticket) => (
              <View key={ticket.id} style={styles.card}>
                <Text style={[styles.code, { fontFamily: fonts.display }]}>{ticket.code}</Text>
                <Text style={[styles.meta, { fontFamily: fonts.sans }]}>
                  {ticket.intake.name} · #{ticket.position} · {ticket.status}
                </Text>
                {!!ticket.intake.phone && (
                  <Tap
                    onPress={() => void Linking.openURL(`tel:${ticket.intake.phone}`)}
                    style={{ marginTop: 8 }}
                  >
                    <Text style={[styles.phoneLink, { fontFamily: fonts.sansSemi }]}>
                      {ticket.intake.phone} · {t.phoneCall} →
                    </Text>
                  </Tap>
                )}
                <Text
                  style={[styles.problem, { fontFamily: fonts.sans }]}
                  numberOfLines={3}
                >
                  {ticket.intake.problem}
                </Text>
                <View style={styles.row}>
                  <Tap
                    style={styles.action}
                    onPress={() => {
                      if (ticket.intake.phone) {
                        void Linking.openURL(`tel:${ticket.intake.phone}`);
                      }
                      void setTicketStatus(ticket.id, 'called');
                    }}
                  >
                    <Text style={[styles.actionText, { fontFamily: fonts.sansSemi }]}>
                      {t.adminCall}
                    </Text>
                  </Tap>
                  <Tap
                    style={[styles.action, styles.actionSolid]}
                    onPress={() => setTicketStatus(ticket.id, 'done')}
                  >
                    <Text
                      style={[
                        styles.actionText,
                        { fontFamily: fonts.sansSemi, color: '#FFFFFF' },
                      ]}
                    >
                      {t.adminDone}
                    </Text>
                  </Tap>
                </View>
              </View>
            ))
          ))}

        {tab === 'orders' &&
          (() => {
            const filtered = orders.filter((order) => {
              const q = orderQuery.trim().toLowerCase();
              const status = normalizeStatus(order.status);
              if (statusFilter !== 'all' && status !== statusFilter) return false;
              if (!q) return true;
              return (
                order.id.toLowerCase().includes(q) ||
                order.address.toLowerCase().includes(q) ||
                order.phone.toLowerCase().includes(q) ||
                (order.customerName || '').toLowerCase().includes(q)
              );
            });
            const filters = ['all', ...FULFILLMENT_STEPS, 'Cancelled', 'Refunded'];
            return (
              <View>
                <TextInput
                  value={orderQuery}
                  onChangeText={setOrderQuery}
                  placeholder="Search id, name, phone, address"
                  placeholderTextColor="#9A9A9A"
                  style={[styles.trackInput, { fontFamily: fonts.sans, marginBottom: 12 }]}
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                  {filters.map((f) => (
                    <Tap
                      key={f}
                      onPress={() => setStatusFilter(f)}
                      style={[
                        styles.filterChip,
                        statusFilter === f && styles.filterChipOn,
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontFamily: fonts.sansMedium,
                          color: statusFilter === f ? '#FFF' : '#111',
                        }}
                      >
                        {f === 'all' ? 'All' : translateOrderStep(f, t)}
                      </Text>
                    </Tap>
                  ))}
                </ScrollView>
                {filtered.length === 0 ? (
                  <Text style={[styles.empty, { fontFamily: fonts.sans }]}>
                    {t.adminEmptyOrders}
                  </Text>
                ) : (
                  filtered.map((order) => (
                    <View key={order.id} style={styles.card}>
                      <Text style={[styles.code, { fontFamily: fonts.sansSemi }]}>{order.id}</Text>
                      <Text style={[styles.meta, { fontFamily: fonts.sans }]}>
                        {translateOrderStep(order.status, t)} · {order.paymentStatus} · $
                        {order.total.toFixed(2)}
                      </Text>
                      <Text style={[styles.problem, { fontFamily: fonts.sans }]} numberOfLines={2}>
                        {(order.customerName ? `${order.customerName} · ` : '') + order.address}
                      </Text>
                      {order.items.slice(0, 3).map((line) => (
                        <Text
                          key={`${order.id}-${line.product.id}`}
                          style={{ color: '#6B6B6B', fontSize: 12, fontFamily: fonts.sans, marginTop: 4 }}
                        >
                          {line.qty}× {line.product.name} @ ${line.product.price.toFixed(2)}
                        </Text>
                      ))}
                      <Text style={[styles.fieldLabel, { fontFamily: fonts.sans }]}>
                        {t.adminTracking}
                      </Text>
                      <TextInput
                        value={trackingDraft[order.id] ?? order.trackingNumber ?? ''}
                        onChangeText={(v) =>
                          setTrackingDraft((d) => ({ ...d, [order.id]: v }))
                        }
                        placeholder="TRACK123"
                        placeholderTextColor="#9A9A9A"
                        style={[styles.trackInput, { fontFamily: fonts.sans }]}
                      />
                      <View style={styles.row}>
                        <Tap
                          style={styles.action}
                          onPress={() => {
                            const num = (trackingDraft[order.id] || '').trim();
                            if (!num) return;
                            const carrier = order.carrier || 'Local courier';
                            setTracking(order.id, {
                              carrier,
                              trackingNumber: num,
                              trackingUrl: trackingUrlFor(carrier, num),
                            });
                            void refresh();
                          }}
                        >
                          <Text style={[styles.actionText, { fontFamily: fonts.sansSemi }]}>
                            {t.adminSaveTracking}
                          </Text>
                        </Tap>
                        <Tap
                          style={[styles.action, styles.actionSolid]}
                          onPress={() => {
                            advance(order.id);
                            void refresh();
                          }}
                        >
                          <Text
                            style={[
                              styles.actionText,
                              { fontFamily: fonts.sansSemi, color: '#FFFFFF' },
                            ]}
                          >
                            {t.advanceStatus}
                          </Text>
                        </Tap>
                      </View>
                      <View style={styles.row}>
                        <Tap
                          style={styles.action}
                          onPress={() => {
                            void setOrderStatus(order.id, 'Cancelled', 'Cancelled by admin');
                            void refresh();
                          }}
                        >
                          <Text style={[styles.actionText, { fontFamily: fonts.sansSemi }]}>
                            {t.cancelOrder}
                          </Text>
                        </Tap>
                        <Tap
                          style={styles.action}
                          onPress={() => {
                            void (async () => {
                              if (isSupabaseConfigured) {
                                const res = await adminRefundPayment({
                                  orderId: order.id,
                                  note: 'Refunded by admin',
                                });
                                if (!res.ok) {
                                  Alert.alert(t.adminTitle, res.message);
                                  return;
                                }
                              } else {
                                await setOrderStatus(order.id, 'Refunded', 'Refunded by admin');
                              }
                              await refresh();
                            })();
                          }}
                        >
                          <Text style={[styles.actionText, { fontFamily: fonts.sansSemi }]}>
                            {t.markRefunded}
                          </Text>
                        </Tap>
                      </View>
                    </View>
                  ))
                )}
              </View>
            );
          })()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  eyebrow: { fontSize: 11, letterSpacing: 2.4, color: '#6B6B6B' },
  title: {
    fontSize: 34,
    lineHeight: 40,
    color: '#111111',
    marginTop: 8,
    marginBottom: 12,
  },
  hint: { color: '#6B6B6B', fontSize: 14, lineHeight: 21, marginBottom: 20 },
  pinInput: {
    borderBottomWidth: 1,
    borderBottomColor: '#111111',
    paddingVertical: 14,
    fontSize: 20,
    letterSpacing: 6,
    color: '#111111',
    marginBottom: 24,
  },
  backend: { color: '#6B6B6B', marginTop: 20, fontSize: 12 },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 22, marginTop: 8 },
  tab: {
    flex: 1,
    paddingVertical: 13,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5E5',
    alignItems: 'center',
  },
  tabOn: { backgroundColor: '#111111', borderColor: '#111111' },
  empty: { color: '#6B6B6B', fontSize: 14, lineHeight: 21 },
  card: {
    paddingVertical: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
  },
  code: { fontSize: 26, color: '#111111' },
  meta: { color: '#6B6B6B', marginTop: 6, fontSize: 13 },
  phoneLink: { color: '#111111', fontSize: 14 },
  problem: { color: '#111111', marginTop: 10, fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', marginTop: 14, gap: 8 },
  action: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#111111',
    alignItems: 'center',
  },
  actionSolid: { backgroundColor: '#111111' },
  actionText: { color: '#111111', fontSize: 12 },
  fieldLabel: { color: '#6B6B6B', fontSize: 12, marginTop: 14, marginBottom: 6 },
  trackInput: {
    borderBottomWidth: 1,
    borderBottomColor: '#111111',
    paddingVertical: 10,
    fontSize: 15,
    color: '#111111',
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5E5',
    marginRight: 8,
  },
  filterChipOn: { backgroundColor: '#111111', borderColor: '#111111' },
});
