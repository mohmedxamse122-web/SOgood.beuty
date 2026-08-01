'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { functionsBase } from '@/lib/auth';

async function adminClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Not signed in');
  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (!isAdmin) throw new Error('Admin access required');
  return { supabase, user };
}

/** Fire Expo push + inbox via notify Edge Function (admin JWT). Best-effort. */
async function dispatchNotifyEdge(input: {
  supabase: Awaited<ReturnType<typeof createClient>>;
  title: string;
  body: string;
  userId?: string;
  data?: Record<string, unknown>;
  type?: string;
  campaignId?: string;
}) {
  const base = functionsBase();
  if (!base) return;
  const {
    data: { session },
  } = await input.supabase.auth.getSession();
  if (!session?.access_token) return;
  try {
    await fetch(`${base}/notify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
      },
      body: JSON.stringify({
        title: input.title,
        body: input.body,
        userId: input.userId,
        data: input.data,
        type: input.type || 'order_status',
        campaignId: input.campaignId,
      }),
    });
  } catch {
    // Inbox already written by RPC; push is best-effort
  }
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');
  const next = String(formData.get('next') || '/');
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }
  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (!isAdmin) {
    await supabase.auth.signOut();
    redirect('/login?error=not_admin');
  }
  redirect(next.startsWith('/') ? next : '/');
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}

export async function upsertProductAction(formData: FormData) {
  const { supabase } = await adminClient();
  const id = String(formData.get('id') || '').trim();
  const name = String(formData.get('name') || '').trim();
  const category = String(formData.get('category') || '').trim();
  const price = Number(formData.get('price'));
  const stockQty = Number(formData.get('stock_qty') || 0);
  const image = String(formData.get('image') || '').trim();
  const description = String(formData.get('description') || '').trim();
  const archived = formData.get('archived') === 'on';
  const sku = String(formData.get('sku') || '').trim() || null;

  if (!id || !name || !category || !Number.isFinite(price)) {
    throw new Error('id, name, category, and price are required');
  }

  const row = {
    id,
    name,
    category,
    price,
    stock_qty: stockQty,
    in_stock: stockQty > 0,
    image: image || '',
    description: description || name,
    short_description: description || name,
    archived,
    sku,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from('products').upsert(row);
  if (error) throw new Error(error.message);
  await supabase.rpc('admin_log_activity', {
    p_action: 'product_upsert',
    p_entity: 'product',
    p_entity_id: id,
    p_meta: {},
  });
  revalidatePath('/products');
  revalidatePath('/inventory');
  revalidatePath('/');
  redirect('/products');
}

export async function setProductArchivedAction(formData: FormData) {
  const { supabase } = await adminClient();
  const id = String(formData.get('id') || '');
  const archived = String(formData.get('archived')) === 'true';
  const { error } = await supabase
    .from('products')
    .update({ archived, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/products');
  revalidatePath('/');
}

export async function updateStockAction(formData: FormData) {
  const { supabase } = await adminClient();
  const id = String(formData.get('id') || '');
  const stockQty = Math.max(0, Number(formData.get('stock_qty') || 0));
  const { error } = await supabase
    .from('products')
    .update({
      stock_qty: stockQty,
      in_stock: stockQty > 0,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/inventory');
  revalidatePath('/products');
  revalidatePath('/');
}

export async function upsertCategoryAction(formData: FormData) {
  const { supabase } = await adminClient();
  const id = String(formData.get('id') || '').trim();
  const name = String(formData.get('name') || '').trim();
  const sortOrder = Number(formData.get('sort_order') || 0);
  const active = formData.get('active') === 'on';
  const image = String(formData.get('image') || '');
  if (!id || !name) throw new Error('id and name required');
  const { error } = await supabase.from('categories').upsert({
    id,
    name,
    sort_order: sortOrder,
    active,
    image,
  });
  if (error) throw new Error(error.message);
  revalidatePath('/categories');
}

export async function updateOrderStatusAction(formData: FormData) {
  const { supabase } = await adminClient();
  const orderId = String(formData.get('order_id') || '');
  const status = String(formData.get('status') || '');
  const note = String(formData.get('note') || '') || null;
  const { data, error } = await supabase.rpc('admin_update_order', {
    p_order_id: orderId,
    p_status: status,
    p_tracking_number: null,
    p_tracking_url: null,
    p_carrier: null,
    p_note: note,
  });
  if (error) throw new Error(error.message);
  const result = data as {
    ok?: boolean;
    message?: string;
    notify?: {
      userId?: string;
      title?: string;
      body?: string;
      data?: Record<string, unknown>;
    } | null;
  };
  if (!result?.ok) throw new Error(result?.message || 'Update failed');
  if (result.notify?.userId && result.notify.title && result.notify.body) {
    await dispatchNotifyEdge({
      supabase,
      title: result.notify.title,
      body: result.notify.body,
      userId: result.notify.userId,
      data: result.notify.data,
      type: 'order_status',
    });
  }
  revalidatePath('/orders');
  revalidatePath(`/orders/${orderId}`);
  revalidatePath('/');
}

export async function updateOrderTrackingAction(formData: FormData) {
  const { supabase } = await adminClient();
  const orderId = String(formData.get('order_id') || '');
  const tracking = String(formData.get('tracking_number') || '').trim() || null;
  const carrier = String(formData.get('carrier') || '').trim() || null;
  const trackingUrl = String(formData.get('tracking_url') || '').trim() || null;
  const { data, error } = await supabase.rpc('admin_update_order', {
    p_order_id: orderId,
    p_status: null,
    p_tracking_number: tracking,
    p_tracking_url: trackingUrl,
    p_carrier: carrier,
    p_note: null,
  });
  if (error) throw new Error(error.message);
  const result = data as { ok?: boolean; message?: string };
  if (!result?.ok) throw new Error(result?.message || 'Update failed');
  revalidatePath('/orders');
  revalidatePath(`/orders/${orderId}`);
}

export async function refundPaymentAction(formData: FormData) {
  const { supabase, user } = await adminClient();
  const orderId = String(formData.get('order_id') || '');
  const note = String(formData.get('note') || 'Refunded from admin web');
  const base = functionsBase();
  if (!base) throw new Error('Functions URL not configured');

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) throw new Error('Missing session');

  const res = await fetch(`${base}/refund-payment`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    },
    body: JSON.stringify({ orderId, note }),
  });
  const json = (await res.json()) as { ok?: boolean; message?: string };
  if (!res.ok || !json.ok) {
    throw new Error(json.message || 'Refund failed');
  }
  await supabase.rpc('admin_log_activity', {
    p_action: 'payment_refund',
    p_entity: 'order',
    p_entity_id: orderId,
    p_meta: { by: user.id },
  });
  // Best-effort push (inbox already written by admin_mark_payment_refunded)
  const { data: orderRow } = await supabase
    .from('orders')
    .select('user_id')
    .eq('id', orderId)
    .maybeSingle();
  if (orderRow?.user_id) {
    await dispatchNotifyEdge({
      supabase,
      title: 'Payment refunded',
      body: `A refund was issued for order ${orderId}`,
      userId: orderRow.user_id,
      data: { screen: 'track', orderId },
      type: 'refund',
    });
  }
  revalidatePath('/payments');
  revalidatePath('/orders');
  revalidatePath(`/orders/${orderId}`);
  revalidatePath('/');
}

export async function upsertCouponAction(formData: FormData) {
  const { supabase } = await adminClient();
  const code = String(formData.get('code') || '')
    .trim()
    .toUpperCase();
  const kind = String(formData.get('kind') || 'percent') as 'percent' | 'fixed' | 'free_ship';
  const value = Number(formData.get('value') || 0);
  const active = formData.get('active') === 'on';
  const maxRaw = String(formData.get('max_redemptions') || '').trim();
  const max_redemptions = maxRaw ? Number(maxRaw) : null;
  if (!code) throw new Error('Code required');
  const { error } = await supabase.from('coupons').upsert({
    code,
    kind,
    value,
    active,
    max_redemptions,
  });
  if (error) throw new Error(error.message);
  await supabase.rpc('admin_log_activity', {
    p_action: 'coupon_upsert',
    p_entity: 'coupon',
    p_entity_id: code,
    p_meta: {},
  });
  revalidatePath('/coupons');
  revalidatePath('/');
}

export async function setReviewApprovedAction(formData: FormData) {
  const { supabase } = await adminClient();
  const id = String(formData.get('id') || '');
  const approved = String(formData.get('approved')) === 'true';
  const { error } = await supabase.from('reviews').update({ approved }).eq('id', id);
  if (error) throw new Error(error.message);
  await supabase.rpc('admin_log_activity', {
    p_action: approved ? 'review_approve' : 'review_reject',
    p_entity: 'review',
    p_entity_id: id,
    p_meta: {},
  });
  revalidatePath('/reviews');
  revalidatePath('/');
}

export async function updateSupportTicketAction(formData: FormData) {
  const { supabase } = await adminClient();
  const id = String(formData.get('id') || '');
  const status = String(formData.get('status') || 'open');
  const { error } = await supabase
    .from('support_tickets')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
  await supabase.rpc('admin_log_activity', {
    p_action: 'support_status',
    p_entity: 'support_ticket',
    p_entity_id: id,
    p_meta: { status },
  });
  revalidatePath('/support');
  revalidatePath('/');
}

export async function adjustRewardsAction(formData: FormData) {
  const { supabase } = await adminClient();
  const userId = String(formData.get('user_id') || '').trim();
  const points = Number(formData.get('points') || 0);
  const reason = String(formData.get('reason') || '').trim();
  const { data, error } = await supabase.rpc('admin_adjust_rewards', {
    p_user_id: userId,
    p_points: points,
    p_reason: reason,
  });
  if (error) throw new Error(error.message);
  const result = data as { ok?: boolean; message?: string };
  if (!result?.ok) throw new Error(result?.message || 'Adjust failed');
  revalidatePath('/rewards');
  revalidatePath('/customers');
  revalidatePath('/');
}

export async function sendNotificationAction(formData: FormData) {
  const { supabase, user } = await adminClient();
  const title = String(formData.get('title') || '').trim();
  const body = String(formData.get('body') || '').trim();
  const audience = String(formData.get('audience') || 'all') as 'all' | 'user';
  const targetUserId = String(formData.get('target_user_id') || '').trim() || null;
  if (!title || !body) throw new Error('Title and body required');
  if (audience === 'user' && !targetUserId) throw new Error('Select a user for single-user send');

  const { data: campaign, error: insertErr } = await supabase
    .from('notification_campaigns')
    .insert({
      created_by: user.id,
      title,
      body,
      audience,
      target_user_id: audience === 'user' ? targetUserId : null,
      status: 'queued',
    })
    .select('*')
    .single();
  if (insertErr || !campaign) throw new Error(insertErr?.message || 'Could not create campaign');

  const base = functionsBase();
  if (!base) {
    await supabase
      .from('notification_campaigns')
      .update({
        status: 'failed',
        error_message: 'Functions URL not configured',
      })
      .eq('id', campaign.id);
    throw new Error('Functions URL not configured — deploy notify Edge Function');
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) throw new Error('Missing session');

  try {
    const res = await fetch(`${base}/notify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
      },
      body: JSON.stringify({
        title,
        body,
        userId: audience === 'user' ? targetUserId : undefined,
        campaignId: campaign.id,
        type: 'promotion',
        data: { screen: 'notifications', campaignId: campaign.id },
      }),
    });
    const json = (await res.json()) as { ok?: boolean; sent?: number; message?: string };
    if (!res.ok || !json.ok) {
      await supabase
        .from('notification_campaigns')
        .update({
          status: 'failed',
          error_message: json.message || 'Notify failed',
        })
        .eq('id', campaign.id);
      throw new Error(json.message || 'Notify failed');
    }
    await supabase
      .from('notification_campaigns')
      .update({
        status: 'sent',
        sent_count: Number(json.sent || 0),
        sent_at: new Date().toISOString(),
        error_message: null,
      })
      .eq('id', campaign.id);
    await supabase.rpc('admin_log_activity', {
      p_action: 'notification_send',
      p_entity: 'notification_campaign',
      p_entity_id: campaign.id,
      p_meta: { sent: json.sent || 0 },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Notify failed';
    await supabase
      .from('notification_campaigns')
      .update({ status: 'failed', error_message: message })
      .eq('id', campaign.id);
    throw e;
  }

  revalidatePath('/notifications');
  revalidatePath('/');
}
