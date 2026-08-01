import * as Linking from 'expo-linking';
import { getSupabase, isSupabaseConfigured } from './supabase';
import type { User } from '../store';

export type AuthResult =
  | { ok: true; user: User; needsEmailVerification?: boolean }
  | { ok: false; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

export function validatePassword(password: string): string | null {
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return null;
}

export function validateSignIn(email: string, password: string): string | null {
  if (!email.trim()) return 'Enter your email.';
  if (!isValidEmail(email)) return 'Enter a valid email address.';
  if (!password) return 'Enter your password.';
  return null;
}

export function validateSignUp(input: {
  name: string;
  email: string;
  password: string;
}): string | null {
  if (!input.name.trim()) return 'Enter your name.';
  if (!input.email.trim()) return 'Enter your email.';
  if (!isValidEmail(input.email)) return 'Enter a valid email address.';
  return validatePassword(input.password);
}

/** Map Supabase / network errors to short, friendly copy */
export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login') || m.includes('invalid credentials')) {
    return 'Email or password is incorrect.';
  }
  if (m.includes('email not confirmed')) {
    return 'Please confirm your email before signing in. Check your inbox.';
  }
  if (m.includes('user already registered') || m.includes('already been registered')) {
    return 'An account with this email already exists. Try logging in.';
  }
  if (m.includes('password')) {
    return message;
  }
  if (m.includes('rate limit') || m.includes('too many')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (m.includes('network') || m.includes('fetch')) {
    return 'Network error. Check your connection and try again.';
  }
  return message || 'Something went wrong. Please try again.';
}

function mapUser(u: {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown>;
}): User {
  const meta = u.user_metadata ?? {};
  return {
    id: u.id,
    name: String(meta.name || (u.email ? u.email.split('@')[0] : 'SO GOOD')),
    email: u.email || '',
    phone: meta.phone ? String(meta.phone) : undefined,
  };
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  const validation = validateSignIn(email, password);
  if (validation) return { ok: false, message: validation };

  const sb = getSupabase();
  if (!sb) {
    // Demo mode — never store or check a real password; local session only.
    return {
      ok: true,
      user: {
        name: email.split('@')[0] || 'SO GOOD',
        email: email.trim().toLowerCase(),
      },
    };
  }

  const { data, error } = await sb.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error || !data.user) {
    return { ok: false, message: friendlyAuthError(error?.message || 'Login failed') };
  }
  const user = mapUser(data.user);
  user.role = await fetchMyRole();
  return { ok: true, user };
}

export async function signUpWithEmail(input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
}): Promise<AuthResult> {
  const validation = validateSignUp(input);
  if (validation) return { ok: false, message: validation };

  const sb = getSupabase();
  if (!sb) {
    return {
      ok: true,
      user: {
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        phone: input.phone?.trim() || undefined,
      },
    };
  }

  const redirectTo = Linking.createURL('auth/callback');
  const { data, error } = await sb.auth.signUp({
    email: input.email.trim().toLowerCase(),
    password: input.password,
    options: {
      emailRedirectTo: redirectTo,
      data: {
        name: input.name.trim(),
        phone: input.phone?.trim() || '',
      },
    },
  });
  if (error || !data.user) {
    return { ok: false, message: friendlyAuthError(error?.message || 'Sign up failed') };
  }

  const user = mapUser(data.user);
  user.role = 'customer';

  // Email confirmation enabled → no session until user verifies
  if (!data.session) {
    return { ok: true, user, needsEmailVerification: true };
  }

  return { ok: true, user };
}

export async function resetPassword(
  email: string
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!email.trim()) return { ok: false, message: 'Enter your email.' };
  if (!isValidEmail(email)) return { ok: false, message: 'Enter a valid email address.' };

  const sb = getSupabase();
  if (!sb) {
    // Demo: pretend success (no email sent)
    return { ok: true };
  }

  const redirectTo = Linking.createURL('/login');
  const { error } = await sb.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo,
  });
  if (error) return { ok: false, message: friendlyAuthError(error.message) };
  return { ok: true };
}

export async function signInWithOAuth(provider: 'google' | 'apple'): Promise<AuthResult> {
  const sb = getSupabase();
  if (!sb) {
    return {
      ok: false,
      message:
        'Add Supabase keys, then enable Google/Apple under Authentication → Providers. Until then use email.',
    };
  }
  const redirectTo = Linking.createURL('auth/callback');
  const { data, error } = await sb.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });
  if (error) return { ok: false, message: friendlyAuthError(error.message) };
  if (data.url) {
    const can = await Linking.canOpenURL(data.url);
    if (can) await Linking.openURL(data.url);
    else return { ok: false, message: 'Could not open browser for OAuth.' };
  }
  return {
    ok: false,
    message: 'Complete sign-in in the browser, then return to the app.',
  };
}

/** Finish OAuth / magic-link / email-confirm after deep link returns */
export async function completeAuthFromUrl(url: string): Promise<AuthResult> {
  const sb = getSupabase();
  if (!sb) return { ok: false, message: 'Supabase not configured' };

  try {
    if (url.includes('access_token') || url.includes('refresh_token')) {
      const hash = url.split('#')[1] || url.split('?')[1] || '';
      const params = new URLSearchParams(hash);
      const access_token = params.get('access_token');
      const refresh_token = params.get('refresh_token');
      if (access_token && refresh_token) {
        const { data, error } = await sb.auth.setSession({ access_token, refresh_token });
        if (error || !data.user) {
          return { ok: false, message: friendlyAuthError(error?.message || 'Session failed') };
        }
        const user = mapUser(data.user);
        user.role = await fetchMyRole();
        return { ok: true, user };
      }
    }

    const parsed = Linking.parse(url);
    const code =
      (typeof parsed.queryParams?.code === 'string' && parsed.queryParams.code) || undefined;

    if (code) {
      const { data, error } = await sb.auth.exchangeCodeForSession(code);
      if (error || !data.user) {
        return {
          ok: false,
          message: friendlyAuthError(error?.message || 'Could not complete sign-in'),
        };
      }
      const user = mapUser(data.user);
      user.role = await fetchMyRole();
      return { ok: true, user };
    }

    const { data } = await sb.auth.getSession();
    if (data.session?.user) {
      const user = mapUser(data.session.user);
      user.role = await fetchMyRole();
      return { ok: true, user };
    }
    return { ok: false, message: 'No auth session in callback URL' };
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? friendlyAuthError(e.message) : 'Auth callback failed',
    };
  }
}

export async function signOutCloud() {
  const sb = getSupabase();
  if (!sb) return;
  await sb.auth.signOut();
}

export async function restoreSession(): Promise<User | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.auth.getSession();
  if (error || !data.session?.user) return null;
  const user = mapUser(data.session.user);
  user.role = await fetchMyRole();
  return user;
}

/** profiles.role — used for admin desk under RLS */
export async function fetchMyRole(): Promise<'customer' | 'admin'> {
  const sb = getSupabase();
  if (!sb) return 'customer';
  const { data: session } = await sb.auth.getSession();
  const uid = session.session?.user?.id;
  if (!uid) return 'customer';
  const { data } = await sb.from('profiles').select('role').eq('id', uid).maybeSingle();
  return data?.role === 'admin' ? 'admin' : 'customer';
}

export function subscribeAuth(onUser: (user: User | null) => void) {
  const sb = getSupabase();
  if (!sb) return () => undefined;
  const { data } = sb.auth.onAuthStateChange(async (event, session) => {
    if (event === 'SIGNED_OUT' || !session?.user) {
      onUser(null);
      return;
    }
    const user = mapUser(session.user);
    user.role = await fetchMyRole();
    onUser(user);
  });
  return () => data.subscription.unsubscribe();
}

export function authModeLabel() {
  return isSupabaseConfigured ? 'cloud' : 'local';
}
