import { crmMe } from '@/lib/crm/crm.functions';
import type { StaffRole } from './staff-access';

export type Staff = { id: string; email: string; name: string; role: StaffRole };

// Проверка сессии идёт на сервер, а её зовут на каждый переход между разделами и на наведение
// на пункт меню, поэтому ответ держим несколько минут. Сами данные сервер проверяет при каждом запросе.
const STAFF_TTL_MS = 5 * 60 * 1000;
let cached: { staff: Staff; at: number } | null = null;

export const forgetStaff = () => { cached = null; };

/** Вошедший сотрудник или null. Сбой связи не выкидывает из CRM, пока есть недавний ответ. */
export async function loadStaff(): Promise<Staff | null> {
  if (cached && Date.now() - cached.at < STAFF_TTL_MS) return cached.staff;
  const answer = await crmMe().catch(() => ({ staff: null, failed: true }));
  if (answer.failed && cached) return cached.staff;
  cached = answer.staff ? { staff: answer.staff, at: Date.now() } : null;
  return answer.staff;
}
