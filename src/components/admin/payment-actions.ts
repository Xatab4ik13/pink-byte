import { supabase } from '@/integrations/supabase/client';
import { logActivity } from './use-crm';
import {
  money, paymentsForDeal, stageAfterPayment,
  type DealPaymentRow, type DealRow,
} from './crm-model';
import type { StaffUser } from './crm-actions';

const todayInput = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
};

/** Стандартный график: половина сейчас, вторая половина при сдаче проекта. */
export async function createDealPaymentSchedule(user: StaffUser, deal: DealRow, existing: DealPaymentRow[]) {
  if (existing.length > 0) return 'exists' as const;
  if (!deal.amount || !Number.isFinite(deal.amount) || deal.amount <= 0) return 'missing_amount' as const;
  const project = await supabase.from('crm_projects').select('id').eq('deal_id', deal.id).order('created_at').limit(1);
  if (project.error) return 'error' as const;
  const projectId = project.data?.[0]?.id as string | undefined;
  const deposit = deal.amount / 2;
  const { error } = await supabase.from('crm_deal_payments').insert([
    {
      deal_id: deal.id, project_id: projectId ?? null, name: 'Предоплата', kind: 'deposit',
      amount: deposit, due: todayInput(), due_on_delivery: false, position: 0,
    },
    {
      deal_id: deal.id, project_id: projectId ?? null, name: 'Остаток', kind: 'balance',
      amount: deal.amount - deposit, due_on_delivery: true, position: 1,
    },
  ]);
  if (error) return 'error' as const;
  await logActivity(user, 'deal', deal.id, 'Создал график оплаты', `50 на 50: ${money(deal.amount)}`);
  return 'created' as const;
}

/** Пересчитывает этап после любой отметки оплаты: полная оплата только при всех полученных платежах. */
async function syncDealStage(deal: DealRow) {
  const { data, error } = await supabase.from('crm_deal_payments').select('*').eq('deal_id', deal.id);
  if (error) return false;
  const payments = paymentsForDeal((data ?? []) as DealPaymentRow[], deal.id);
  const stage = stageAfterPayment(deal.stage, payments);
  if (stage !== deal.stage) {
    const updated = await supabase.from('crm_deals').update({ stage }).eq('id', deal.id);
    if (updated.error) return false;
  }
  return true;
}

export async function setPaymentPaid(user: StaffUser, payment: DealPaymentRow, paid: boolean, deal: DealRow | null) {
  const { error } = await supabase.from('crm_deal_payments').update({
    paid, paid_at: paid ? new Date().toISOString() : null,
  }).eq('id', payment.id);
  if (error) return false;
  if (deal && !(await syncDealStage(deal))) return false;
  const entity = deal ? 'deal' : 'project';
  const entityId = deal?.id ?? payment.project_id;
  if (entityId) {
    await logActivity(user, entity, entityId, paid ? 'Оплата получена' : 'Отметка оплаты снята', `${payment.name}: ${money(payment.amount)}`);
  }
  return true;
}

export async function updatePayment(
  user: StaffUser,
  payment: DealPaymentRow,
  patch: Partial<Pick<DealPaymentRow, 'name' | 'amount' | 'due'>>,
) {
  const { error } = await supabase.from('crm_deal_payments').update(patch).eq('id', payment.id);
  if (error) return false;
  const entity = payment.deal_id ? 'deal' : 'project';
  const entityId = payment.deal_id ?? payment.project_id;
  if (entityId) await logActivity(user, entity, entityId, 'Изменил платёж', payment.name);
  return true;
}

export async function addPayment(
  user: StaffUser,
  input: {
    deal_id: string | null;
    project_id: string | null;
    name: string;
    amount: number;
    due: string | null;
    position: number;
  },
  deal: DealRow | null,
) {
  const { error } = await supabase.from('crm_deal_payments').insert({ ...input, kind: 'other' });
  if (error) return false;
  if (deal && !(await syncDealStage(deal))) return false;
  const entity = input.deal_id ? 'deal' : 'project';
  const entityId = input.deal_id ?? input.project_id;
  if (entityId) await logActivity(user, entity, entityId, 'Добавил платёж', `${input.name}: ${money(input.amount)}`);
  return true;
}
