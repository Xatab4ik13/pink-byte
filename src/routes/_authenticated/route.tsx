import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { loadStaff } from '@/components/admin/staff-session';

export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: async () => {
    const staff = await loadStaff();
    if (!staff) throw redirect({ to: '/auth' });
    return { staff };
  },
  component: () => <Outlet />,
});
