/**
 * Send Expo push + enqueue per-user inbox rows.
 * Requires admin JWT. Uses service role for fan-out.
 *
 * POST { title, body, userId?, data?, campaignId?, type? }
 */

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

  try {
    const authHeader = req.headers.get('Authorization') || '';
    const sbUrl = Deno.env.get('SUPABASE_URL')!;
    const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const userClient = createClient(sbUrl, anon, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) {
      return json({ ok: false, message: 'Sign in required' }, 401);
    }
    const { data: isAdmin } = await userClient.rpc('is_admin');
    if (!isAdmin) {
      return json({ ok: false, message: 'Admin access required' }, 403);
    }

    const bodyJson = (await req.json()) as {
      title?: string;
      body?: string;
      userId?: string;
      data?: Record<string, unknown>;
      campaignId?: string;
      type?: string;
    };
    const { title, body, userId, data, campaignId } = bodyJson;
    const type = bodyJson.type || 'promotion';
    if (!title || !body) {
      return json({ ok: false, message: 'title and body required' }, 400);
    }

    const sb = createClient(sbUrl, serviceKey);

    // Resolve audience user ids for inbox (profiles for broadcast; tokens alone miss offline users)
    let userIds: string[] = [];
    if (userId) {
      userIds = [userId];
    } else {
      const { data: profiles } = await sb.from('profiles').select('id').limit(5000);
      userIds = (profiles || []).map((p: { id: string }) => p.id).filter(Boolean);
    }

    const deepData = {
      screen: (data?.screen as string) || 'notifications',
      ...(data || {}),
    };

    for (const uid of userIds) {
      await sb.rpc('enqueue_user_notification', {
        p_user_id: uid,
        p_title: title,
        p_body: body,
        p_type: type,
        p_data: deepData,
        p_order_id: (data?.orderId as string) || null,
        p_campaign_id: campaignId || null,
      });
    }

    let q = sb.from('push_tokens').select('token, user_id');
    if (userId) q = q.eq('user_id', userId);
    const { data: tokenRows, error } = await q.limit(500);
    if (error) return json({ ok: false, message: error.message }, 500);

    // Respect promotion prefs when possible
    const tokens: string[] = [];
    for (const row of tokenRows || []) {
      if (!row.token) continue;
      if (row.user_id && type === 'promotion') {
        const { data: prefs } = await sb
          .from('notification_prefs')
          .select('promotions, push_enabled')
          .eq('user_id', row.user_id)
          .maybeSingle();
        if (prefs && (prefs.push_enabled === false || prefs.promotions === false)) continue;
      }
      tokens.push(row.token);
    }

    if (!tokens.length) {
      return json({ ok: true, sent: 0, inbox: userIds.length });
    }

    const messages = tokens.map((to: string) => ({
      to,
      sound: 'default',
      title,
      body,
      data: deepData,
    }));

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const expoToken = Deno.env.get('EXPO_ACCESS_TOKEN');
    if (expoToken) headers.Authorization = `Bearer ${expoToken}`;

    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers,
      body: JSON.stringify(messages),
    });
    const result = await res.json();
    return json({ ok: res.ok, sent: tokens.length, inbox: userIds.length, result });
  } catch (e) {
    return json({
      ok: false,
      message: e instanceof Error ? e.message : 'notify failed',
    }, 500);
  }
});

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}
