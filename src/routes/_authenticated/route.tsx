import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import type { StaffRole } from '@/components/admin/staff-access';

type Staff = { id: string; email: string; name: string; role: StaffRole };

// Проверка доступа идёт в сеть, а beforeLoad срабатывает на каждый переход между разделами
// и на наведение на пункт меню, поэтому результат держим несколько минут. Данные защищает база.
const STAFF_TTL_MS = 5 * 60 * 1000;
let cached: { staff: Staff; at: number } | null = null;

export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: async () => {
    const { data: local } = await supabase.auth.getSession();
    if (cached && local.session?.user.id === cached.staff.id && Date.now() - cached.at < STAFF_TTL_MS) {
      return { staff: cached.staff };
    }
    cached = null;
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: '/auth' });
    const [{ data: roles }, { data: profile }] = await Promise.all([
      supabase.from('user_roles').select('role').eq('user_id', data.user.id),
      supabase.from('profiles').select('full_name').eq('id', data.user.id).maybeSingle(),
    ]);
    const role: StaffRole | null = roles?.some(r => r.role === 'admin') ? 'admin' : roles?.some(r => r.role === 'manager') ? 'manager' : null;
    if (!role) {
      await supabase.auth.signOut();
      throw redirect({ to: '/auth', search: { denied: 1 } });
    }
    const staff: Staff = { id: data.user.id, email: data.user.email ?? '', name: profile?.full_name || data.user.email || '', role };
    cached = { staff, at: Date.now() };
    return { staff };
  },
  component: () => <Outlet />,
});
