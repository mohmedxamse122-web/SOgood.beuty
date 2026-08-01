import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (!isAdmin) {
    await supabase.auth.signOut();
    redirect('/login?error=not_admin');
  }

  return (
    <div className="min-h-screen bg-[var(--panel)] lg:flex">
      <Sidebar email={user.email} />
      <main className="flex-1 px-5 py-8 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
