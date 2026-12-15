import { useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { ClientLink, CrmDialog, Empty, OwnerTag, Panel, StatusSelect } from './crm-ui';
import {
  DEAL_FUNNEL, DEAL_SERVICES, DEAL_STAGES, contactParts, formatDate, isStepDue, money, paymentStageAllowed,
  paymentsForDeal, serviceLabel, statusOption, type CardField, type DealRow, type DealStage,
} from './crm-model';
import { logActivity, useClients, useDeals, useOpenCard, usePayments } from './use-crm';
import { createProjectFromDeal, deleteRecord, ensureClient, type SectionProps } from './crm-actions';
import { createDealPaymentSchedule } from './payment-actions';
import { PaymentSchedule } from './PaymentSchedule';
import { RecordCard } from './RecordCard';

const DEAL_FIELDS: CardField[] = [
  { key: 'title', label: 'Название', required: true, wide: true },
  { key: 'company', label: 'Компания' },
  { key: 'contact', label: 'Контакт' },
  { key: 'service', label: 'Услуга', type: 'select', options: [{ value: '', label: 'Не указана' }, ...DEAL_SERVICES] },
  { key: 'amount', label: 'Сумма, ₽', type: 'number' },
  { key: 'refuse_reason', label: 'Причина отказа или паузы', wide: true },
  { key: 'notes', label: 'Заметки', type: 'textarea' },
  { key: 'next_step', label: 'Что сделать', group: 'step' },
  { key: 'next_step_at', label: 'Когда', type: 'date', group: 'step' },
];

const sourceLabel = (source: DealRow['source']) =>
  source === 'lead' ? 'Из заявки' : source === 'tender' ? 'Из тендера' : source === 'cold' ? 'Из холодной базы' : 'Вручную';

export function AdminDeals({ staff, search, notify, focus, onFocusDone, onOpen }: SectionProps) {
  const { data, reload } = useDeals();
  const deals = data ?? [];
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useOpenCard('deal', focus, onFocusDone);
  const opened = deals.find(deal => deal.id === openId) ?? null;
  const { data: clientData } = useClients();
  const { data: paymentData } = usePayments();
  const client = opened?.client_id ? (clientData ?? []).find(item => item.id === opened.client_id) ?? null : null;
  const payments = paymentData ?? [];
  const openedPayments = opened ? paymentsForDeal(payments, opened.id) : [];

  const visible = deals.filter(deal => `${deal.title} ${deal.company ?? ''}`.toLowerCase().includes(search.toLowerCase()));
  const closed = visible.filter(deal => !DEAL_FUNNEL.includes(deal.stage));

  const update = async (deal: DealRow, patch: Partial<DealRow>, action: string, detail?: string) => {
    const { error } = await supabase.from('crm_deals').update(patch).eq('id', deal.id);
    if (error) { notify('Не удалось сохранить изменение.'); return false; }
    await logActivity(staff, 'deal', deal.id, action, detail ?? null);
    void reload();
    return true;
  };

  const changeStage = async (deal: DealRow, stage: DealStage) => {
    const ownPayments = paymentsForDeal(payments, deal.id);
    if (!paymentStageAllowed(stage, ownPayments)) {
      notify(stage === 'paid' ? 'Сначала отметьте все платежи полученными.' : 'Сначала отметьте предоплату полученной в блоке «Оплата».');
      return;
    }
    if ((stage === 'contract' || stage === 'awaiting_deposit') && ownPayments.length === 0) {
      setBusy(true);
      const result = await createDealPaymentSchedule(staff, deal, ownPayments);
      setBusy(false);
      if (result === 'missing_amount') { notify('Перед договором укажите и сохраните сумму сделки.'); return; }
      if (result === 'error') { notify('Не удалось создать график оплаты.'); return; }
    }
    await update(deal, { stage }, 'Сменил этап', statusOption(DEAL_STAGES, stage).label);
  };

  const claim = (deal: DealRow) => update(deal, { owner_id: staff.id, owner_name: staff.name }, 'Взял в работу', deal.title);

  const makeProject = async (deal: DealRow) => {
    setBusy(true);
    const result = await createProjectFromDeal(staff, deal);
    setBusy(false);
    notify(result === 'created' ? 'Проект создан, он в разделе «Проекты».'
      : result === 'exists' ? 'Проект по этой сделке уже есть в разделе «Проекты».'
        : 'Не удалось создать проект.');
  };

  const remove = async (deal: DealRow) => {
    if (!(await deleteRecord('crm_deals', deal.id))) { notify('Удалять записи может только главный админ.'); return; }
    setOpenId(null);
    notify('Сделка удалена.');
    void reload();
  };

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get('title') ?? '').trim();
    if (!title) return;
    const amount = String(data.get('amount') ?? '').trim();
    const company = String(data.get('company') ?? '').trim();
    const contact = String(data.get('contact') ?? '').trim();
    const clientId = await ensureClient(staff, { name: company || title, ...contactParts(contact) }, `Из сделки: ${title}`);
    const { error } = await supabase.from('crm_deals').insert({
      client_id: clientId,
      title,
      company: String(data.get('company') ?? '').trim() || null,
      contact: String(data.get('contact') ?? '').trim() || null,
      amount: amount ? Number(amount) : null,
      service: String(data.get('service') ?? '') || null,
      owner_id: staff.id,
      owner_name: staff.name,
      source: 'manual',
    });
    if (error) { notify('Не удалось добавить сделку.'); return; }
    form.reset();
    setCreating(false);
    notify('Сделка добавлена.');
    void reload();
  };

  return <div className="crm-section crm-enter">
    <div className="crm-page-heading">
      <div><h1>Сделки</h1><p className="crm-subtle">Общая воронка: сюда попадают заявки, выигранные тендеры и компании из холодной базы.</p></div>
      <Button className="crm-button" onClick={() => setCreating(true)}><Plus />Добавить сделку</Button>
    </div>

    <div className="crm-kanban">
      {DEAL_FUNNEL.map(stage => {
        const option = statusOption(DEAL_STAGES, stage);
        const items = visible.filter(deal => deal.stage === stage);
        return <section className="crm-kanban-column" key={stage}>
          <div className="crm-column-heading"><span className={`crm-badge crm-badge-${option.tone}`}>{option.label}</span><b>{items.length}</b></div>
          {items.map(deal => <article className="crm-deal" key={deal.id}>
            <button type="button" className="crm-open crm-deal-heading" onClick={() => setOpenId(deal.id)}><strong>{deal.title}</strong><span>{money(deal.amount)}</span></button>
            <small className="crm-subtle">{deal.service ? `${serviceLabel(deal.service)} · ` : ''}{sourceLabel(deal.source)}{deal.company ? ` · ${deal.company}` : ''}</small>
            {(deal.next_step || deal.next_step_at) && <span className={`crm-step-note ${isStepDue(deal.next_step_at) ? 'is-due' : ''}`}>{deal.next_step ?? 'Связаться'}{deal.next_step_at ? ` · ${formatDate(deal.next_step_at)}` : ''}</span>}
            <div className="crm-deal-line"><OwnerTag name={deal.owner_name} /></div>
            <StatusSelectInline deal={deal} onStage={changeStage} />
          </article>)}
          {items.length === 0 && <Empty text="Пусто" />}
        </section>;
      })}
    </div>

    {closed.length > 0 && <Panel title={`Отложено и отказы · ${closed.length}`}>
      <div className="crm-table-wrap"><table className="crm-list">
        <thead><tr><th>Сделка</th><th>Сумма</th><th>Статус</th><th>Причина</th><th>Кто ведёт</th></tr></thead>
        <tbody>{closed.map(deal => <tr key={deal.id}>
          <td><button type="button" className="crm-open" onClick={() => setOpenId(deal.id)}><strong>{deal.title}</strong></button></td>
          <td data-label="Сумма">{money(deal.amount)}</td>
          <td data-label="Статус"><StatusSelectInline deal={deal} onStage={changeStage} /></td>
          <td data-label="Причина" className="is-wide"><input className="crm-inline-input" defaultValue={deal.refuse_reason ?? ''} placeholder="Причина" onBlur={event => {
            const value = event.target.value.trim();
            if (value !== (deal.refuse_reason ?? '')) void update(deal, { refuse_reason: value || null }, 'Записал причину', deal.title);
          }} /></td>
          <td data-label="Кто ведёт"><OwnerTag name={deal.owner_name} /></td>
        </tr>)}</tbody>
      </table></div>
    </Panel>}

    <RecordCard
      record={opened}
      onClose={() => setOpenId(null)}
      entity="deal"
      title={opened?.title ?? ''}
      subtitle={opened ? `${sourceLabel(opened.source)} · ${serviceLabel(opened.service)} · ${money(opened.amount)}` : ''}
      statusOptions={DEAL_STAGES}
      status={opened?.stage ?? 'negotiations'}
      onStatus={stage => { if (opened) void changeStage(opened, stage); }}
      onClaim={() => { if (opened) void claim(opened); }}
      fields={DEAL_FIELDS}
      onSave={(patch, labels) => opened ? update(opened, patch as Partial<DealRow>, 'Изменил карточку', labels.join(', ')) : Promise.resolve(false)}
      {...(staff.isAdmin && opened ? { onDelete: () => { void remove(opened); } } : {})}
      actions={<>
        {client && <ClientLink name={client.name} onOpen={() => onOpen('clients', 'client', client.id)} />}
        {opened && ['deposit_received', 'awaiting_balance', 'paid'].includes(opened.stage) && <Button className="crm-button" size="sm" disabled={busy} onClick={() => makeProject(opened)}>Создать проект</Button>}
      </>}
      children={opened ? <PaymentSchedule deal={opened} payments={openedPayments} staff={staff} notify={notify} /> : null}
      staff={staff}
    />

    <CrmDialog open={creating} onOpenChange={setCreating} title="Новая сделка">
      <form className="crm-create-form" onSubmit={create}>
        <label className="crm-field">Название<input name="title" required minLength={2} maxLength={200} /></label>
        <label className="crm-field">Компания<input name="company" maxLength={200} /></label>
        <label className="crm-field">Контакт<input name="contact" maxLength={255} /></label>
        <label className="crm-field">Услуга<select name="service" defaultValue=""><option value="">Не указана</option>{DEAL_SERVICES.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label className="crm-field">Сумма, ₽<input name="amount" type="number" min="0" step="1000" /></label>
        <Button type="submit" className="crm-button"><Plus />Добавить</Button>
      </form>
    </CrmDialog>
  </div>;
}

function StatusSelectInline({ deal, onStage }: { deal: DealRow; onStage: (deal: DealRow, stage: DealStage) => unknown }) {
  return <StatusSelect
    options={DEAL_STAGES}
    value={deal.stage}
    label={`Этап сделки ${deal.title}`}
    onChange={stage => onStage(deal, stage)}
  />;
}
