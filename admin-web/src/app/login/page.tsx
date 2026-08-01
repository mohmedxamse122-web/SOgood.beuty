import { loginAction } from '@/app/actions';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const error =
    params.error === 'not_admin'
      ? 'This account is not an admin. Ask a superuser to set profiles.role = admin.'
      : params.error
        ? decodeURIComponent(params.error)
        : null;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <p className="text-[11px] font-medium tracking-[0.22em] text-[var(--muted)]">SO GOOD</p>
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl text-[var(--ink)]">
        Admin sign in
      </h1>
      <p className="mt-3 text-sm text-[var(--muted)]">
        Use a staff Supabase account with <code>profiles.role = &apos;admin&apos;</code>. Access is
        enforced by RLS, not only this page.
      </p>

      {error ? (
        <div className="mt-6 rounded-lg border border-[#E5C0C0] bg-[#FBF1F1] px-4 py-3 text-sm text-[#8B3A3A]">
          {error}
        </div>
      ) : null}

      <form action={loginAction} className="mt-8 space-y-5">
        <input type="hidden" name="next" value={params.next || '/'} />
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Email
          </label>
          <input className="input" name="email" type="email" required autoComplete="username" />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Password
          </label>
          <input
            className="input"
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />
        </div>
        <button type="submit" className="btn btn-primary w-full">
          Sign in
        </button>
      </form>
    </main>
  );
}
