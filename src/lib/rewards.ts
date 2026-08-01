/**
 * Milestone 8 — rewards balance + ledger (Cloud + Demo).
 * Earning on Delivered is server-side (award_order_delivered_rewards).
 * Redemption deferred — see docs/MILESTONE8_REWARDS.md
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isCloudMode, isDemoMode } from './backendMode';
import { getSupabase } from './supabase';

const DEMO_POINTS_KEY = 'sogood-demo-points';
const DEMO_LEDGER_KEY = 'sogood-demo-rewards-ledger';

export type RewardsEntry = {
  id: string;
  points: number;
  reason: string;
  orderId?: string;
  createdAt: string;
};

export async function fetchRewardsBalance(userId?: string): Promise<number> {
  if (isDemoMode() || !isCloudMode()) {
    const raw = await AsyncStorage.getItem(DEMO_POINTS_KEY);
    return raw ? Number(raw) : 0;
  }
  const sb = getSupabase();
  if (!sb || !userId) return 0;
  const { data } = await sb.from('profiles').select('points').eq('id', userId).maybeSingle();
  return Number(data?.points ?? 0);
}

export async function fetchRewardsLedger(): Promise<RewardsEntry[]> {
  if (isDemoMode() || !isCloudMode()) {
    const raw = await AsyncStorage.getItem(DEMO_LEDGER_KEY);
    return raw ? (JSON.parse(raw) as RewardsEntry[]) : [];
  }
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('rewards_ledger')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error || !data) return [];
  return data.map((r) => ({
    id: String(r.id),
    points: Number(r.points),
    reason: String(r.reason),
    orderId: r.order_id ? String(r.order_id) : undefined,
    createdAt: String(r.created_at),
  }));
}

/** Demo-only: award points when local order becomes Delivered */
export async function awardDemoDeliveredPoints(orderId: string, total: number) {
  const ledger = await fetchRewardsLedger();
  if (ledger.some((e) => e.orderId === orderId && e.reason === 'order_delivered')) {
    return { ok: true as const, points: 0, idempotent: true };
  }
  const points = Math.max(0, Math.floor(total));
  if (points <= 0) return { ok: true as const, points: 0 };
  const balance = (await fetchRewardsBalance()) + points;
  await AsyncStorage.setItem(DEMO_POINTS_KEY, String(balance));
  const entry: RewardsEntry = {
    id: `demo-rw-${Date.now()}`,
    points,
    reason: 'order_delivered',
    orderId,
    createdAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(DEMO_LEDGER_KEY, JSON.stringify([entry, ...ledger].slice(0, 200)));
  return { ok: true as const, points, balance };
}

export function describeRewardReason(reason: string): string {
  switch (reason) {
    case 'order_delivered':
      return 'Earned for delivered order';
    case 'order_redeem':
      return 'Redeemed at checkout';
    default:
      if (reason.toLowerCase().includes('refund')) return 'Adjustment (refund)';
      if (reason.toLowerCase().includes('goodwill') || reason.toLowerCase().includes('manual')) {
        return `Admin: ${reason}`;
      }
      return reason;
  }
}
