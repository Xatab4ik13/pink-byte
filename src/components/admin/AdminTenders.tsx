import { useMemo, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { CrmDialog, Empty, OwnerTag, Panel, StatusFilter, StatusSelect, Toolbar } from './crm-ui';
import {
  TENDER_PLATFORMS, TENDER_STATUSES, formatDate, isStepDue, money, platformLabel, statusOption,
  type CardField, type TenderRow, type TenderStatus,
} from './crm-model';
import { logActivity, useOpenCard, useTenders } from './use-crm';
import { createDealFromRecord, deleteRecord, type SectionProps } from './crm-actions';
import { RecordCard } from './RecordCard';

const TENDER_FIELDS: CardField[] = [
  { key: 'title', label: 'Название', required: true, wide: true },
  { key: 'customer', label: 'Заказчик' },
  { key: 'platform', label: 'Площадка', type: 'select', options: TENDER_PLATFORMS },
  { key: 'amount', label: 'Сумма, ₽', type: 'number' },
  { key: 'deadline', label: 'Срок подачи', type: 'date' },
  { key: 'link', label: 'Ссылка на тендер', type: 'url', wide: true },
  { key: 'notes', label: 'Заметки', type: 'textarea' },
  { key: 'next_step', label: 'Что сделать', group: 'step' },
  { key: 'next_step_at', label: 'Когда', type: 'date', group: 'step' },
];

export function AdminTenders({ staff, search, notify, focus, onFocusDone }: SectionProps) {
  const { data, reload } = useTenders();
  const tenders = data ?? [];
  const [filter, setFilter] = useState<TenderStatus | 'all'>('all');
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useOpenCard('tender', focus, onFocusDone);
  const opened = tenders.find(item => item.id === openId) ?? null;

  const counts = useMemo(
    () => Object.fromEntries(TENDER_STATUSES.map(status => [status.value, tenders.filter(item => item.status === status.value).length])),
    [tenders],
  );

  const visible = tenders.filter(item =>
    (filter === 'all' || item.status === filter)
    && `${item.title} ${item.customer ?? ''}`.toLowerCase().includes(search.toLowerCase()),
  );

  const update = async (item: TenderRow, patch: Partial<TenderRow>, action: string, detail?: string) => {
    const { error } = await supabase.from('crm_tenders').update(patch).eq('id', item.id);
    if (error) { notify('Не удалось сохранить изменение.'); return false; }
    await logActivity(staff, 'tender', item.id, action, detail ?? null);
    void reload();
    return true;
  };

  const setStatus = (item: TenderRow, status: TenderStatus) => update(item, { status }, 'Сменил статус', statusOption(TENDER_STATUSES, status).label);

  const remove = async (item: TenderRow) => {
    if (!(await deleteRecord('crm_tenders', item.id))) { notify('Удалять записи может только главный админ.'); return; }
    setOpenId(null);
    notify('Тендер удалён.');
    void reload();
  };

  const claim = (item: TenderRow) => update(item, { owner_id: staff.id, owner_name: staff.name }, 'Взял в работу', item.title);

  const toDeal = async (item: TenderRow) => {
    setBusy(true);
    const created = await createDealFromRecord(staff, {
      title: item.title,
      contact: item.customer,
      source: 'tender',
      sourceId: item.id,
      client: { name: item.customer?.trim() || item.title },
      origin: `Из тендера: ${item.title}`,
    });
    setBusy(false);
    if (!created) { notify('Не удалось создать сделку.'); return; }
    const { dealId } = created;
    await supabase.from('crm_deals').update({ amount: item.amount }).eq('id', dealId);
    await update(item, { deal_id: dealId, status: 'won' }, 'Стала сделкой', item.title);
    notify('Сделка появилась в воронке.');
  };

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get('title') ?? '').trim();
    if (!title) return;
    const amount = String(data.get('amount') ?? '').trim();
    const { error } = await supabase.from('crm_tenders').insert({
      title,
      customer: String(data.get('customer') ?? '').trim() || null,
      platform: String(data.get('platform') ?? 'b2b-center'),
      amount: amount ? Number(amount) : null,
      deadline: String(data.get('deadline') ?? '') || null,
      notes: String(data.get('notes') ?? '').trim() || null,
      link: String(data.get('link') ?? '').trim() || null,
    });
    if (error) { notify('Не удалось добавить тендер.'); return; }
    form.reset();
    setCreating(false);
    notify('Тендер добавлен.');
    void reload();
  };

  return <div className="crm-section crm-enter">
    <div className="crm-page-heading">
      <div><h1>Тендеры</h1><p className="crm-subtle">B2B-Center, Workspace и другие площадки: срок подачи важнее всего.</p></div>
      <Button className="crm-button" onClick={() => setCreating(true)}><Plus />Добавить тендер</Button>
    </div>

    <Toolbar><StatusFilter options={TENDER_STATUSES} value={filter} counts={counts} onChange={setFilter} /></Toolbar>

    <Panel title={`Тендеры · ${visible.length}`}>
      <div className="crm-table-wrap">
        <table className="crm-list crm-list-wide">
          <thead><tr><th>Тендер</th><th className="crm-col-wide">Площадка</th><th>Сумма</th><th>Срок подачи</th><th>Статус</th><th>Следующий шаг</th><th className="crm-col-wide">Кто ведёт</th><th /></tr></thead>
          <tbody>{visible.map(item => <tr key={item.id}>
            <td><button type="button" className="crm-open crm-project-name" onClick={() => setOpenId(item.id)}><span className="crm-avatar">{item.title.slice(0, 1).toUpperCase()}</span>
              <span><strong>{item.title}</strong><small>{item.customer ?? 'Заказчик не указан'}</small></span></button></td>
            <td data-label="Площадка" className="crm-col-wide"><span className="crm-badge crm-badge-neutral">{platformLabel(item.platform)}</span></td>
            <td data-label="Сумма">{money(item.amount)}</td>
            <td data-label="Срок подачи"><span className={`crm-badge ${item.deadline ? 'crm-badge-yellow' : 'crm-badge-neutral'}`}>{formatDate(item.deadline) || 'Нет срока'}</span></td>
            <td data-label="Статус" className="is-wide"><StatusSelect options={TENDER_STATUSES} value={item.status} label={`Статус тендера ${item.title}`} onChange={status => setStatus(item, status)} /></td>
            <td data-label="Следующий шаг">{item.next_step || item.next_step_at
              ? <span className={`crm-step-note ${isStepDue(item.next_step_at) ? 'is-due' : ''}`}>{item.next_step ?? 'Связаться'}{item.next_step_at ? ` · ${formatDate(item.next_step_at)}` : ''}</span>
              : <span className="crm-subtle">Не назначен</span>}</td>
            <td data-label="Кто ведёт" className="crm-col-wide"><OwnerTag name={item.owner_name} /></td>
            <td className="crm-row-actions">
              <Button variant="outline" size="sm" onClick={() => setOpenId(item.id)}>Открыть</Button>
              {!item.owner_id && <Button variant="outline" size="sm" onClick={() => claim(item)}>Взять в работу</Button>}
              {!item.deal_id && item.status === 'won' && <Button className="crm-button" size="sm" disabled={busy} onClick={() => toDeal(item)}>В сделку</Button>}
            </td>
          </tr>)}</tbody>
        </table>
        {visible.length === 0 && <Empty text="Тендеров в этом списке нет" />}
      </div>
    </Panel>

    <RecordCard
      record={opened}
      onClose={() => setOpenId(null)}
      entity="tender"
      title={opened?.title ?? ''}
      subtitle={opened ? `${platformLabel(opened.platform)} · ${money(opened.amount)} · срок подачи ${formatDate(opened.deadline) || 'не указан'}` : ''}
      statusOptions={TENDER_STATUSES}
      status={opened?.status ?? 'found'}
      onStatus={status => { if (opened) void setStatus(opened, status); }}
      onClaim={() => { if (opened) void claim(opened); }}
      fields={TENDER_FIELDS}
      onSave={(patch, labels) => opened ? update(opened, patch as Partial<TenderRow>, 'Изменил карточку', labels.join(', ')) : Promise.resolve(false)}
      {...(staff.isAdmin && opened ? { onDelete: () => { void remove(opened); } } : {})}
      intro={opened?.link ? <a className="crm-text-link" href={opened.link} target="_blank" rel="noreferrer">Открыть тендер на площадке</a> : null}
      actions={opened && !opened.deal_id && opened.status === 'won'
        ? <Button className="crm-button" size="sm" disabled={busy} onClick={() => toDeal(opened)}>В сделку</Button>
        : opened?.deal_id ? <span className="crm-badge crm-badge-violet">Сделка в воронке</span> : null}
      staff={staff}
    />

    <CrmDialog open={creating} onOpenChange={setCreating} title="Новый тендер">
      <form className="crm-create-form" onSubmit={create}>
        <label className="crm-field">Название<input name="title" required minLength={3} maxLength={200} /></label>
        <label className="crm-field">Заказчик<input name="customer" maxLength={200} /></label>
        <label className="crm-field">Площадка<select name="platform" defaultValue="b2b-center">{TENDER_PLATFORMS.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label className="crm-field">Сумма, ₽<input name="amount" type="number" min="0" step="1000" /></label>
        <label className="crm-field">Срок подачи<input name="deadline" type="date" /></label>
        <label className="crm-field">Ссылка на тендер<input name="link" type="url" maxLength={500} /></label>
        <label className="crm-field">Заметки<textarea name="notes" maxLength={4000} /></label>
        <Button type="submit" className="crm-button"><Plus />Добавить</Button>
      </form>
    </CrmDialog>
  </div>;
}
