// Движение денег студии: поступления берём из отмеченных платежей, расходы вносят вручную.
import type { DealPaymentRow, DealRow, ProjectRow } from './crm-model';

export type ExpenseRow = {
  id: string;
  created_at: string;
  spent_on: string;
  name: string;
  category: string;
  amount: number;
  note: string | null;
  created_name: string | null;
};

export const EXPENSE_CATEGORIES = [
  { value: 'team', label: 'Зарплата и подрядчики' },
  { value: 'ads', label: 'Реклама' },
  { value: 'services', label: 'Сервисы и хостинг' },
  { value: 'taxes', label: 'Налоги и банк' },
  { value: 'office', label: 'Офис' },
  { value: 'other', label: 'Другое' },
] as const;

export const expenseCategoryLabel = (value: string) =>
  EXPENSE_CATEGORIES.find(item => item.value === value)?.label ?? 'Другое';

const MONTH_NAMES = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

/** «2026-12» для даты или отметки времени; отметку времени считаем по местному календарю. */
export function monthOf(value: string | null | undefined) {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value.slice(0, 7);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function monthLabel(month: string) {
  const [year, index] = month.split('-');
  const name = MONTH_NAMES[Number(index) - 1];
  return name && year ? `${name} ${year}` : month;
}

const nextMonth = (month: string) => {
  const [year, index] = month.split('-').map(Number);
  const date = new Date(year ?? 0, index ?? 1, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

export type CashflowMonth = { month: string; income: number; expense: number; net: number; balance: number };

/** Поступления и расходы по месяцам без пропусков, с накопленным остатком. Старые месяцы первыми. */
export function cashflowByMonth(payments: DealPaymentRow[], expenses: ExpenseRow[]): CashflowMonth[] {
  const income = new Map<string, number>();
  const expense = new Map<string, number>();
  for (const payment of payments) {
    if (!payment.paid) continue;
    const month = monthOf(payment.paid_at ?? payment.created_at);
    if (month) income.set(month, (income.get(month) ?? 0) + payment.amount);
  }
  for (const item of expenses) {
    const month = monthOf(item.spent_on);
    if (month) expense.set(month, (expense.get(month) ?? 0) + item.amount);
  }
  const months = [...income.keys(), ...expense.keys()].sort();
  const first = months[0];
  const last = months[months.length - 1];
  if (!first || !last) return [];
  const rows: CashflowMonth[] = [];
  let balance = 0;
  for (let month = first; month <= last; month = nextMonth(month)) {
    const got = income.get(month) ?? 0;
    const spent = expense.get(month) ?? 0;
    balance += got - spent;
    rows.push({ month, income: got, expense: spent, net: got - spent, balance });
  }
  return rows;
}

export type FinancePeriod = 'month' | 'year' | 'all';

/** Итоги за текущий месяц, текущий год или всё время. */
export function periodTotals(rows: CashflowMonth[], period: FinancePeriod, today = new Date()) {
  const year = String(today.getFullYear());
  const month = `${year}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const scoped = rows.filter(row => period === 'all' || (period === 'year' ? row.month.startsWith(`${year}-`) : row.month === month));
  const income = scoped.reduce((sum, row) => sum + row.income, 0);
  const expense = scoped.reduce((sum, row) => sum + row.expense, 0);
  return { income, expense, net: income - expense };
}

export type ExpectedIncome = { id: string; title: string; name: string; amount: number; date: string | null; onDelivery: boolean };

/** Неоплаченные платежи: остаток «при сдаче» ждём к сроку проекта. Отказные сделки не считаем. */
export function expectedIncome(payments: DealPaymentRow[], deals: DealRow[], projects: ProjectRow[]): ExpectedIncome[] {
  const list: ExpectedIncome[] = [];
  for (const payment of payments) {
    if (payment.paid) continue;
    const deal = payment.deal_id ? deals.find(item => item.id === payment.deal_id) : undefined;
    if (deal?.stage === 'refused') continue;
    const project = projects.find(item => item.id === payment.project_id)
      ?? (payment.deal_id ? projects.find(item => item.deal_id === payment.deal_id) : undefined);
    list.push({
      id: payment.id,
      title: deal?.title ?? project?.name ?? payment.name,
      name: payment.name,
      amount: payment.amount,
      date: payment.due_on_delivery ? project?.deadline ?? null : payment.due,
      onDelivery: payment.due_on_delivery,
    });
  }
  return list.sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999'));
}
