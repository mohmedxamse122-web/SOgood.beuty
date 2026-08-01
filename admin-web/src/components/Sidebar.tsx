import Link from 'next/link';
import { logoutAction } from '@/app/actions';

const NAV = [
  { href: '/', label: 'Overview' },
  { href: '/products', label: 'Products' },
  { href: '/categories', label: 'Categories' },
  { href: '/inventory', label: 'Inventory' },
  { href: '/orders', label: 'Orders' },
  { href: '/payments', label: 'Payments' },
  { href: '/customers', label: 'Customers' },
  { href: '/coupons', label: 'Coupons' },
  { href: '/reviews', label: 'Reviews' },
  { href: '/support', label: 'Support' },
  { href: '/notifications', label: 'Notifications' },
  { href: '/rewards', label: 'Rewards' },
  { href: '/activity', label: 'Activity' },
];

export function Sidebar({ email }: { email?: string | null }) {
  return (
    <aside className="flex w-full flex-col border-b border-[var(--border)] bg-[var(--panel)] lg:min-h-screen lg:w-60 lg:border-b-0 lg:border-r">
      <div className="px-5 py-6">
        <p className="text-[11px] font-medium tracking-[0.22em] text-[var(--muted)]">SO GOOD</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl text-[var(--ink)]">
          Admin
        </h1>
        {email ? <p className="mt-2 truncate text-xs text-[var(--muted)]">{email}</p> : null}
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col lg:overflow-visible">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="whitespace-nowrap rounded-md px-3 py-2 text-sm text-[var(--ink)] hover:bg-[var(--soft)]"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <form action={logoutAction} className="mt-auto border-t border-[var(--border)] p-4">
        <button
          type="submit"
          className="w-full rounded-md border border-[var(--ink)] px-3 py-2 text-sm font-medium"
        >
          Sign out
        </button>
      </form>
    </aside>
  );
}
