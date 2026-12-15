import { useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Empty, Panel } from './crm-ui';
import { formatDate, money, waitingTotal } from './crm-model';
import { announceCrmChange, useDeals, useExpenses, usePayments, useProjects } from './use-crm';
import {
  EXPENSE_CATEGORIES, cashflowByMonth, expectedIncome, expenseCategoryLabel, monthLabel, periodTotals,
  type ExpenseRow, type FinancePeriod,
} from './finance-model';
import type { SectionProps } from './crm-actions';

const PERIODS: { value: FinancePeriod; label: string }[] = [
  { value: 'month', label: 'Этот месяц' },
  { value: 'year', label: 'Этот год' },
  { value: 'all', label: 'Всё время' },
];

const signed = (value: number) => (value < 0 ? `−${money(-value)}` : money(value));

export function AdminFinance({ staff, search, notify }: SectionProps) {
  const { data: paymentData } = usePayments();
  const { data: expenseData } = useExpenses();
  const { data: dealData } = useDeals();
  const { data: projectData } = useProjects();
  const [period, setPeriod] = useState<FinancePeriod>('month');
  const [busy, setBusy] = useState(false);

  const payments = paymentData ?? [];
  const expenses = expenseData ?? [];
  const deals = dealData ?? [];
  const projects = projectData ?? [];
  const query = search.trim().toLowerCase();

  const months = cashflowByMonth(payments, expenses);
  const totals = periodTotals(months, period);
  const expected = expectedIncome(payments, deals, projects);
  const visibleExpenses = expenses.filter(item => `${item.name} ${expenseCategoryLabel(item.category)}`.toLowerCase().includes(query));

  const metrics = [
    { label: 'Поступило', value: money(totals.income) },
    { label: 'Расходы', value: money(totals.expense) },
    { label: 'Остаток', value: signed(totals.net) },
    { label: 'Ждём от клиентов', value: money(waitingTotal(payments.filter(payment => expected.some(item => item.id === payment.id)))) },
  ];

  const addExpense = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const amount = Number(String(data.get('amount') ?? '').replace(/\s/g, '').replace(',', '.'));
    const spentOn = String(data.get('spent_on') ?? '');
    if (!name || !spentOn || !Number.isFinite(amount) || amount <= 0) { notify('Укажите дату, название и сумму расхода.'); return; }
    setBusy(true);
    const { error } = await supabase.from('crm_expenses').insert({
      name: name.slice(0, 200), amount, spent_on: spentOn, category: String(data.get('category') ?? 'other'),
      created_by: staff.id, created_name: staff.name,
    });
    setBusy(false);
    if (error) { notify('Не удалось сохранить расход.'); return; }
    form.reset();
    announceCrmChange();
    notify('Расход добавлен.');
  };

  const removeExpense = async (item: ExpenseRow) => {
    if (!window.confirm(`Удалить расход «${item.name}»?`)) return;
    const { data, error } = await supabase.from('crm_expenses').delete().eq('id', item.id).select('id');
    if (error || (data ?? []).length === 0) { notify('Удалять расходы может только главный админ.'); return; }
    announceCrmChange();
    notify('Расход удалён.');
  };

  return <div className="crm-section crm-enter">
    <div className="crm-page-heading">
      <div><h1>Финансы</h1><p className="crm-subtle">Движение денег: оплаты клиентов из сделок и расходы студии по месяцам.</p></div>
    </div>

    <div className="crm-tabs" aria-label="Период">
      {PERIODS.map(item => <Button key={item.value} variant="ghost" size="sm" aria-pressed={period === item.value} onClick={() => setPeriod(item.value)}>{item.label}</Button>)}
    </div>

    <div className="crm-kpi-strip">{metrics.map(metric => <div className="crm-kpi" key={metric.label}>
      <div><span>{metric.label}</span><strong>{metric.value}</strong></div>
    </div>)}</div>

    <div className="crm-cash-grid">
      <Panel title="Движение денег по месяцам">
        {months.length === 0 && <Empty text="Пока нет ни оплат, ни расходов" />}
        {months.length > 0 && <div className="crm-table-wrap"><table className="crm-list">
          <thead><tr><th>Месяц</th><th>Поступления</th><th>Расходы</th><th>Итог месяца</th><th>Накоплено</th></tr></thead>
          <tbody>{[...months].reverse().map(row => <tr key={row.month}>
            <td><strong>{monthLabel(row.month)}</strong></td>
            <td data-label="Поступления">{money(row.income)}</td>
            <td data-label="Расходы">{money(row.expense)}</td>
            <td data-label="Итог месяца" className={row.net < 0 ? 'crm-cash-minus' : ''}>{signed(row.net)}</td>
            <td data-label="Накоплено" className={row.balance < 0 ? 'crm-cash-minus' : ''}><strong>{signed(row.balance)}</strong></td>
          </tr>)}</tbody>
        </table></div>}
      </Panel>

      <Panel title={`Ожидаем поступления · ${expected.length}`}>
        {expected.length === 0 && <Empty text="Неоплаченных платежей нет" />}
        {expected.length > 0 && <div className="crm-table-wrap"><table className="crm-list">
          <thead><tr><th>Сделка</th><th>Платёж</th><th>Когда</th><th>Сумма</th></tr></thead>
          <tbody>{expected.map(item => <tr key={item.id}>
            <td><strong>{item.title}</strong></td>
            <td data-label="Платёж">{item.name}</td>
            <td data-label="Когда">{item.onDelivery ? `При сдаче${item.date ? `, срок ${formatDate(item.date)}` : ''}` : formatDate(item.date) || 'Срок не указан'}</td>
            <td data-label="Сумма">{money(item.amount)}</td>
          </tr>)}</tbody>
        </table></div>}
      </Panel>
    </div>

    <Panel title="Расходы">
      <form className="crm-cash-form" onSubmit={addExpense}>
        <input className="crm-inline-input" name="spent_on" type="date" aria-label="Дата расхода" defaultValue={new Date().toLocaleDateString('sv-SE')} required />
        <input className="crm-inline-input" name="name" aria-label="На что потратили" placeholder="На что потратили" maxLength={200} required />
        <select className="crm-inline-input" name="category" aria-label="Категория расхода" defaultValue="other">
          {EXPENSE_CATEGORIES.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <input className="crm-inline-input" name="amount" aria-label="Сумма расхода" placeholder="Сумма, ₽" inputMode="decimal" required />
        <Button type="submit" className="crm-button" disabled={busy}><Plus />Добавить расход</Button>
      </form>
      {visibleExpenses.length === 0 && <Empty text="Расходов пока нет" />}
      {visibleExpenses.length > 0 && <div className="crm-table-wrap"><table className="crm-list">
        <thead><tr><th>Расход</th><th>Дата</th><th>Категория</th><th>Сумма</th><th>Внёс</th><th /></tr></thead>
        <tbody>{visibleExpenses.map(item => <tr key={item.id}>
          <td><strong>{item.name}</strong></td>
          <td data-label="Дата">{formatDate(item.spent_on)} {item.spent_on.slice(0, 4)}</td>
          <td data-label="Категория">{expenseCategoryLabel(item.category)}</td>
          <td data-label="Сумма">{money(item.amount)}</td>
          <td data-label="Внёс">{item.created_name ?? ''}</td>
          <td className="crm-row-end">{staff.isAdmin && <Button variant="ghost" size="icon-xs" aria-label={`Удалить расход ${item.name}`} onClick={() => { void removeExpense(item); }}><X /></Button>}</td>
        </tr>)}</tbody>
      </table></div>}
    </Panel>
  </div>;
}
