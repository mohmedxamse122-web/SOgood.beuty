import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../data/products';
import type { Order } from '../store';
import type { VisitTicket } from '../data/clinic';
import { fetchProductsCloud as fetchProductsFromLib } from './products';
import {
  fetchAllOrdersAdminCloud,
  fetchMyOrdersCloud,
} from './orders';
import { getSupabase, isSupabaseConfigured } from './supabase';

const DESK_KEY = 'sogood-clinic-desk';
const ORDERS_CLOUD_KEY = 'sogood-orders-cloud';

export type DeskTicket = VisitTicket & {
  id: string;
  status: 'waiting' | 'called' | 'done' | 'cancelled';
  userEmail?: string;
};

export async function fetchProductsCloud(): Promise<Product[]> {
  return fetchProductsFromLib();
}

export async function saveOrderCloud(order: Order, _userEmail?: string, _userId?: string) {
  const sb = getSupabase();
  // Cloud creates via place_order RPC; client upsert would fight RLS. Demo only:
  if (sb) return;
  const raw = await AsyncStorage.getItem(ORDERS_CLOUD_KEY);
  const list: Order[] = raw ? JSON.parse(raw) : [];
  const next = [order, ...list.filter((o) => o.id !== order.id)];
  await AsyncStorage.setItem(ORDERS_CLOUD_KEY, JSON.stringify(next.slice(0, 200)));
}

export async function fetchOrdersCloud(_email?: string): Promise<Order[] | null> {
  const sb = getSupabase();
  if (sb) return fetchMyOrdersCloud();
  const raw = await AsyncStorage.getItem(ORDERS_CLOUD_KEY);
  return raw ? (JSON.parse(raw) as Order[]) : [];
}

export async function fetchAllOrdersAdmin(): Promise<Order[]> {
  const sb = getSupabase();
  if (sb) return fetchAllOrdersAdminCloud();
  const raw = await AsyncStorage.getItem(ORDERS_CLOUD_KEY);
  return raw ? (JSON.parse(raw) as Order[]) : [];
}

export async function updateOrderCloud(order: Order) {
  await saveOrderCloud(order);
}

export async function clinicWaitingCount(): Promise<number> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb.rpc('clinic_waiting_count');
    if (!error && typeof data === 'number') return data;
  }
  const desk = await listDeskTickets();
  return desk.filter((t) => t.status === 'waiting').length;
}

export async function saveVisitTicketCloud(
  ticket: VisitTicket,
  userEmail?: string,
  userId?: string
): Promise<DeskTicket> {
  const deskTicket: DeskTicket = {
    ...ticket,
    id: `local-${ticket.code}-${Date.now()}`,
    status: 'waiting',
    userEmail,
  };

  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from('visit_tickets')
      .insert({
        code: ticket.code,
        free: ticket.free,
        created_at: ticket.createdAt,
        user_id: userId || null,
        intake: ticket.intake,
        waiting_ahead: ticket.waitingAhead,
        position: ticket.position,
        status: 'waiting',
      })
      .select('id')
      .single();
    if (!error && data?.id) deskTicket.id = String(data.id);
    return deskTicket;
  }

  const list = await listDeskTickets();
  const next = [deskTicket, ...list];
  await AsyncStorage.setItem(DESK_KEY, JSON.stringify(next.slice(0, 300)));
  return deskTicket;
}

export async function listDeskTickets(): Promise<DeskTicket[]> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from('visit_tickets')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error || !data) return [];
    return data.map((row) => ({
      id: String(row.id),
      code: String(row.code),
      free: Boolean(row.free),
      createdAt: String(row.created_at),
      intake: row.intake as VisitTicket['intake'],
      waitingAhead: Number(row.waiting_ahead),
      position: Number(row.position),
      status: (row.status as DeskTicket['status']) || 'waiting',
    }));
  }
  const raw = await AsyncStorage.getItem(DESK_KEY);
  return raw ? (JSON.parse(raw) as DeskTicket[]) : [];
}

export async function updateDeskTicketStatus(
  id: string,
  status: DeskTicket['status']
): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    await sb.from('visit_tickets').update({ status }).eq('id', id);
    return;
  }
  const list = await listDeskTickets();
  await AsyncStorage.setItem(
    DESK_KEY,
    JSON.stringify(list.map((t) => (t.id === id ? { ...t, status } : t)))
  );
}

export { isSupabaseConfigured };
