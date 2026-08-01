/**
 * Profile & addresses — demo (local) + cloud (Supabase + RLS).
 * Passwords are never stored here; email identity comes from Auth.
 */
import * as ImagePicker from 'expo-image-picker';
import { getSupabase } from './supabase';
import { isCloudMode } from './backendMode';
import { isValidEmail } from './auth';
import type { Address, User } from '../store';

export type ProfileResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; message: string };

export function validateProfile(input: {
  name: string;
  phone?: string;
}): string | null {
  if (!input.name.trim()) return 'Enter your full name.';
  if (input.name.trim().length < 2) return 'Name must be at least 2 characters.';
  const phone = input.phone?.trim() ?? '';
  if (phone && phone.replace(/\D/g, '').length < 7) {
    return 'Enter a valid phone number.';
  }
  return null;
}

export function validateAddress(input: {
  label: string;
  line: string;
  phone: string;
}): string | null {
  if (!input.label.trim()) return 'Enter an address label (e.g. Home).';
  if (!input.line.trim()) return 'Enter the full street address.';
  if (input.line.trim().length < 5) return 'Address looks too short.';
  if (!input.phone.trim()) return 'Enter a delivery phone number.';
  if (input.phone.replace(/\D/g, '').length < 7) {
    return 'Enter a valid delivery phone number.';
  }
  return null;
}

function mapAddress(row: Record<string, unknown>): Address {
  return {
    id: String(row.id),
    label: String(row.label ?? 'Home'),
    line: String(row.line ?? ''),
    phone: String(row.phone ?? ''),
    isDefault: Boolean(row.is_default),
  };
}

function mapProfile(row: Record<string, unknown>, fallback?: User | null): User {
  return {
    id: String(row.id),
    name: String(row.name || fallback?.name || 'SO GOOD'),
    email: String(row.email || fallback?.email || ''),
    phone: row.phone ? String(row.phone) : fallback?.phone,
    avatarUrl: row.avatar_url ? String(row.avatar_url) : fallback?.avatarUrl,
    role: row.role === 'admin' ? 'admin' : 'customer',
    points: row.points != null ? Number(row.points) : fallback?.points ?? 0,
  };
}

export async function fetchProfileCloud(userId: string): Promise<User | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error || !data) return null;
  return mapProfile(data as Record<string, unknown>);
}

export async function updateProfileCloud(input: {
  name: string;
  phone?: string;
  avatarUrl?: string | null;
}): Promise<ProfileResult<User>> {
  const validation = validateProfile(input);
  if (validation) return { ok: false, message: validation };

  const sb = getSupabase();
  if (!sb) {
    return {
      ok: true,
      data: {
        name: input.name.trim(),
        email: '',
        phone: input.phone?.trim() || undefined,
        avatarUrl: input.avatarUrl ?? undefined,
      },
    };
  }

  const { data: session } = await sb.auth.getSession();
  const uid = session.session?.user?.id;
  const email = session.session?.user?.email || '';
  if (!uid) return { ok: false, message: 'Sign in to update your profile.' };

  const patch: Record<string, unknown> = {
    name: input.name.trim(),
    phone: input.phone?.trim() || null,
    updated_at: new Date().toISOString(),
  };
  if (input.avatarUrl !== undefined) {
    patch.avatar_url = input.avatarUrl;
  }

  const { data, error } = await sb
    .from('profiles')
    .update(patch)
    .eq('id', uid)
    .select('*')
    .maybeSingle();

  if (error) return { ok: false, message: error.message };

  await sb.auth.updateUser({
    data: {
      name: input.name.trim(),
      phone: input.phone?.trim() || '',
    },
  });

  const user = data
    ? mapProfile(data as Record<string, unknown>)
    : {
        id: uid,
        name: input.name.trim(),
        email,
        phone: input.phone?.trim() || undefined,
        avatarUrl: input.avatarUrl ?? undefined,
      };

  return { ok: true, data: user };
}

export async function fetchAddressesCloud(): Promise<Address[] | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb
    .from('addresses')
    .select('*')
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) return null;
  return (data || []).map((r) => mapAddress(r as Record<string, unknown>));
}

export async function createAddressCloud(
  input: Omit<Address, 'id'>
): Promise<ProfileResult<Address>> {
  const validation = validateAddress(input);
  if (validation) return { ok: false, message: validation };

  const sb = getSupabase();
  if (!sb) {
    return {
      ok: true,
      data: {
        id: `addr-${Date.now()}`,
        label: input.label.trim(),
        line: input.line.trim(),
        phone: input.phone.trim(),
        isDefault: Boolean(input.isDefault),
      },
    };
  }

  const { data: session } = await sb.auth.getSession();
  const uid = session.session?.user?.id;
  if (!uid) return { ok: false, message: 'Sign in to save addresses.' };

  if (input.isDefault) {
    await sb.from('addresses').update({ is_default: false }).eq('user_id', uid);
  }

  const { data, error } = await sb
    .from('addresses')
    .insert({
      user_id: uid,
      label: input.label.trim(),
      line: input.line.trim(),
      phone: input.phone.trim(),
      is_default: Boolean(input.isDefault),
    })
    .select('*')
    .single();

  if (error || !data) return { ok: false, message: error?.message || 'Could not save address.' };
  return { ok: true, data: mapAddress(data as Record<string, unknown>) };
}

export async function updateAddressCloud(
  id: string,
  input: Omit<Address, 'id'>
): Promise<ProfileResult<Address>> {
  const validation = validateAddress(input);
  if (validation) return { ok: false, message: validation };

  const sb = getSupabase();
  if (!sb) {
    return {
      ok: true,
      data: {
        id,
        label: input.label.trim(),
        line: input.line.trim(),
        phone: input.phone.trim(),
        isDefault: Boolean(input.isDefault),
      },
    };
  }

  const { data: session } = await sb.auth.getSession();
  const uid = session.session?.user?.id;
  if (!uid) return { ok: false, message: 'Sign in to update addresses.' };

  if (input.isDefault) {
    await sb.from('addresses').update({ is_default: false }).eq('user_id', uid);
  }

  const { data, error } = await sb
    .from('addresses')
    .update({
      label: input.label.trim(),
      line: input.line.trim(),
      phone: input.phone.trim(),
      is_default: Boolean(input.isDefault),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', uid)
    .select('*')
    .maybeSingle();

  if (error || !data) return { ok: false, message: error?.message || 'Could not update address.' };
  return { ok: true, data: mapAddress(data as Record<string, unknown>) };
}

export async function deleteAddressCloud(id: string): Promise<ProfileResult> {
  const sb = getSupabase();
  if (!sb) return { ok: true, data: undefined };

  const { data: session } = await sb.auth.getSession();
  const uid = session.session?.user?.id;
  if (!uid) return { ok: false, message: 'Sign in to delete addresses.' };

  const { error } = await sb.from('addresses').delete().eq('id', id).eq('user_id', uid);
  if (error) return { ok: false, message: error.message };
  return { ok: true, data: undefined };
}

export async function setDefaultAddressCloud(id: string): Promise<ProfileResult> {
  const sb = getSupabase();
  if (!sb) return { ok: true, data: undefined };

  const { data: session } = await sb.auth.getSession();
  const uid = session.session?.user?.id;
  if (!uid) return { ok: false, message: 'Sign in to set a default address.' };

  await sb.from('addresses').update({ is_default: false }).eq('user_id', uid);
  const { error } = await sb
    .from('addresses')
    .update({ is_default: true, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', uid);
  if (error) return { ok: false, message: error.message };
  return { ok: true, data: undefined };
}

/** Pick image → upload to Storage (cloud) or keep local URI (demo). */
export async function pickAndUploadAvatar(
  userId?: string
): Promise<ProfileResult<string>> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    return { ok: false, message: 'Photo library permission is required for your avatar.' };
  }

  const picked = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.75,
  });
  if (picked.canceled || !picked.assets?.[0]?.uri) {
    return { ok: false, message: 'No photo selected.' };
  }

  const uri = picked.assets[0].uri;
  const sb = getSupabase();
  if (!sb || !isCloudMode() || !userId) {
    return { ok: true, data: uri };
  }

  try {
    const res = await fetch(uri);
    const blob = await res.blob();
    const ext = (picked.assets[0].mimeType?.split('/')[1] || 'jpeg').replace('jpeg', 'jpg');
    const path = `${userId}/avatar.${ext}`;
    const { error: uploadError } = await sb.storage.from('avatars').upload(path, blob, {
      upsert: true,
      contentType: picked.assets[0].mimeType || 'image/jpeg',
    });
    if (uploadError) return { ok: false, message: uploadError.message };

    const { data } = sb.storage.from('avatars').getPublicUrl(path);
    const publicUrl = `${data.publicUrl}?t=${Date.now()}`;
    return { ok: true, data: publicUrl };
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : 'Could not upload photo.',
    };
  }
}

export function sortAddresses(list: Address[]): Address[] {
  return [...list].sort((a, b) => {
    if (a.isDefault === b.isDefault) return 0;
    return a.isDefault ? -1 : 1;
  });
}

export function defaultAddress(list: Address[]): Address | undefined {
  return list.find((a) => a.isDefault) || list[0];
}

/** Soft check used by edit profile email field in demo only */
export function validateEmailOptional(email: string): string | null {
  if (!email.trim()) return 'Enter your email.';
  if (!isValidEmail(email)) return 'Enter a valid email address.';
  return null;
}
