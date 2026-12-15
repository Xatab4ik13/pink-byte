import { useState, type FormEvent } from 'react';
import { Check, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Empty } from './crm-ui';
import { formatDate, isCompleteDateInput, money, paidTotal, waitingTotal, type DealPaymentRow, type DealRow, type ProjectWithDetails } from './crm-model';
import { addPayment, createDealPaymentSchedule, setPaymentPaid, updatePayment } from './payment-actions';
import type { StaffUser } from './crm-actions';

type Props = {
  deal: DealRow | null;
  project?: ProjectWithDetails | null;
  payments: DealPaymentRow[];
  staff: StaffUser;
  notify: (message: string) => void;
};

/** Один график в сделке и проекте: суммы можно менять под нестандартные условия клиента. */
export function PaymentSchedule({ deal, project = null, payments, staff, notify }: Props) {
  const [busy, setBusy] = useState(false);
  const received = paidTotal(payments);
  const waiting = waitingTotal(payments);
  const total = deal?.amount ?? project?.amount ?? null;

  const run = async (work: () => Promise<boolean>, success: string) => {
    setBusy(true);
    const ok = await work();
    setBusy(false);
    notify(ok ? success : 'Не удалось сохранить платёж.');
  };

  const createSchedule = async () => {
    if (!deal) return;
    setBusy(true);
    const result = await createDealPaymentSchedule(staff, deal, payments);
    setBusy(false);
    notify(result === 'created' ? 'График 50 на 50 создан.'
      : result === 'exists' ? 'График оплаты уже есть.'
        : result === 'missing_amount' ? 'Сначала укажите и сохраните сумму сделки.'
          : 'Не удалось создать график оплаты.');
  };

  const changeAmount = (payment: DealPaymentRow, raw: string) => {
    const amount = Number(raw.replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(amount) || amount <= 0) { notify('Сумма платежа должна быть больше нуля.'); return; }
    if (amount !== payment.amount) void run(() => updatePayment(staff, payment, { amount }), 'Сумма платежа сохранена.');
  };

  const add = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const amount = Number(String(data.get('amount') ?? '').replace(/\s/g, '').replace(',', '.'));
    if (!name || !Number.isFinite(amount) || amount <= 0) { notify('Укажите название и сумму платежа.'); return; }
    const position = payments.reduce((max, payment) => Math.max(max, payment.position), -1) + 1;
    const ok = await addPayment(staff, {
      deal_id: deal?.id ?? null,
      project_id: project?.id ?? null,
      name, amount,
      due: String(data.get('due') ?? '') || null,
      position,
    }, deal);
    if (ok) form.reset();
    notify(ok ? 'Платёж добавлен.' : 'Не удалось добавить платёж.');
  };

  return <section className="crm-payment-schedule" aria-label="График оплаты">
    <div className="crm-payment-schedule-head">
      <div><h3>Оплата</h3><p>После предоплаты можно создать проект, остаток привязан к его сдаче.</p></div>
      {deal && payments.length === 0 && <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => { void createSchedule(); }}>
        <Plus />График 50 на 50
      </Button>}
    </div>

    <div className="crm-payment-summary">
      <span>Сумма договора <strong>{money(total)}</strong></span>
      <span>Получено <strong>{money(received)}</strong></span>
      <span>Ждём <strong>{money(waiting)}</strong></span>
    </div>

    {payments.length === 0 && <Empty text={deal && !deal.amount ? 'Укажите сумму сделки, затем создайте график 50 на 50.' : 'Платежей пока нет.'} />}
    <ul className="crm-schedule-list">{payments.map(payment => <li key={payment.id} className={payment.paid ? 'is-paid' : ''}>
      <Button type="button" variant="ghost" className="crm-toggle" role="checkbox" aria-checked={payment.paid}
        aria-label={`${payment.name}: ${payment.paid ? 'оплата получена' : 'отметить оплату полученной'}`}
        disabled={busy} onClick={() => { void run(() => setPaymentPaid(staff, payment, !payment.paid, deal), payment.paid ? 'Отметка оплаты снята.' : 'Оплата отмечена полученной.'); }}>
        <span className={`crm-stage-dot ${payment.paid ? 'is-done' : ''}`} />
      </Button>
      <div className="crm-schedule-name"><strong>{payment.name}</strong><small>{payment.paid ? 'Получено' : payment.due_on_delivery ? 'При сдаче проекта' : payment.due ? `Срок: ${formatDate(payment.due)}` : 'Срок не указан'}</small></div>
      <label>Сумма, ₽<input className="crm-inline-input" inputMode="decimal" aria-label={`Сумма платежа ${payment.name}`}
        defaultValue={payment.amount} disabled={busy} onBlur={event => changeAmount(payment, event.target.value)} /></label>
      {payment.due_on_delivery
        ? <span className="crm-payment-delivery"><Check />При сдаче</span>
        : <label>Срок<input type="date" className="crm-inline-input" aria-label={`Срок платежа ${payment.name}`}
          defaultValue={payment.due ?? ''} disabled={busy} onChange={event => {
            if (!isCompleteDateInput(event.target.value)) return;
            void run(() => updatePayment(staff, payment, { due: event.target.value || null }), 'Срок платежа сохранён.');
          }} /></label>}
    </li>)}</ul>

    <form className="crm-payment-add" onSubmit={add}>
      <input className="crm-inline-input" name="name" aria-label="Название дополнительного платежа" placeholder="Дополнительный платёж" maxLength={120} required />
      <input className="crm-inline-input" name="amount" aria-label="Сумма дополнительного платежа" placeholder="Сумма, ₽" inputMode="decimal" required />
      <input className="crm-inline-input" name="due" aria-label="Срок дополнительного платежа" type="date" />
      <Button type="submit" variant="outline" size="sm" disabled={busy}><Plus />Добавить</Button>
    </form>
  </section>;
}
