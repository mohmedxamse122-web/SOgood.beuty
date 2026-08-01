/**
 * Milestone 8 — customer inbox (Cloud + Demo AsyncStorage).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isCloudMode, isDemoMode } from './backendMode';
import { getSupabase } from './supabase';

const DEMO_KEY = 'sogood-demo-notifications';
const DEMO_PREFS_KEY = 'sogood-demo-notification-prefs';

export type InboxNotification = {
  id: string;
  title: string;
  body: string;
  type: string;
  data: Record<string, unknown>;
  orderId?: string;
  readAt?: string | null;
  createdAt: string;
};

async function loadDemo(): Promise<InboxNotification[]> {
  const raw = await AsyncStorage.getItem(DEMO_KEY);
  return raw ? (JSON.parse(raw) as InboxNotification[]) : [];
}

async function saveDemo(list: InboxNotification[]) {
  await AsyncStorage.setItem(DEMO_KEY, JSON.stringify(list.slice(0, 200)));
}

export async function fetchInbox(): Promise<InboxNotification[]> {
  if (isDemoMode() || !isCloudMode()) {
    return loadDemo();
  }
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('user_notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error || !data) return [];
  return data.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    body: String(r.body),
    type: String(r.type),
    data: (r.data as Record<string, unknown>) || {},
    orderId: r.order_id ? String(r.order_id) : undefined,
    readAt: r.read_at ? String(r.read_at) : null,
    createdAt: String(r.created_at),
  }));
}

export async function markNotificationRead(id: string) {
  if (isDemoMode() || !isCloudMode()) {
    const list = await loadDemo();
    const next = list.map((n) =>
      n.id === id ? { ...n, readAt: n.readAt || new Date().toISOString() } : n
    );
    await saveDemo(next);
    return;
  }
  const sb = getSupabase();
  if (!sb) return;
  await sb.rpc('mark_notification_read', { p_id: id });
}

export async function markAllNotificationsRead() {
  if (isDemoMode() || !isCloudMode()) {
    const list = await loadDemo();
    const now = new Date().toISOString();
    await saveDemo(list.map((n) => ({ ...n, readAt: n.readAt || now })));
    return;
  }
  const sb = getSupabase();
  if (!sb) return;
  await sb.rpc('mark_all_notifications_read');
}

export async function pushDemoNotification(input: {
  title: string;
  body: string;
  type?: string;
  orderId?: string;
  data?: Record<string, unknown>;
}) {
  const list = await loadDemo();
  const row: InboxNotification = {
    id: `demo-${Date.now()}`,
    title: input.title,
    body: input.body,
    type: input.type || 'general',
    data: input.data || {},
    orderId: input.orderId,
    readAt: null,
    createdAt: new Date().toISOString(),
  };
  await saveDemo([row, ...list]);
  return row;
}

export type NotificationPrefs = {
  pushEnabled: boolean;
  orderUpdates: boolean;
  payments: boolean;
  promotions: boolean;
};

export const DEFAULT_PREFS: NotificationPrefs = {
  pushEnabled: true,
  orderUpdates: true,
  payments: true,
  promotions: true,
};

export async function fetchNotificationPrefs(): Promise<NotificationPrefs> {
  if (isDemoMode() || !isCloudMode()) {
    const raw = await AsyncStorage.getItem(DEMO_PREFS_KEY);
    return raw ? { ...DEFAULT_PREFS, ...(JSON.parse(raw) as NotificationPrefs) } : DEFAULT_PREFS;
  }
  const sb = getSupabase();
  if (!sb) return DEFAULT_PREFS;
  const { data } = await sb.from('notification_prefs').select('*').maybeSingle();
  if (!data) return DEFAULT_PREFS;
  return {
    pushEnabled: Boolean(data.push_enabled),
    orderUpdates: Boolean(data.order_updates),
    payments: Boolean(data.payments),
    promotions: Boolean(data.promotions),
  };
}

export async function saveNotificationPrefs(prefs: NotificationPrefs) {
  if (isDemoMode() || !isCloudMode()) {
    await AsyncStorage.setItem(DEMO_PREFS_KEY, JSON.stringify(prefs));
    return;
  }
  const sb = getSupabase();
  if (!sb) return;
  await sb.rpc('upsert_notification_prefs', {
    p_push_enabled: prefs.pushEnabled,
    p_order_updates: prefs.orderUpdates,
    p_payments: prefs.payments,
    p_promotions: prefs.promotions,
  });
}
