import { useMemo, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { CrmDialog, Empty, OwnerTag, Panel, StatusFilter, StatusSelect, Toolbar } from './crm-ui';
import { TENDER_PLATFORMS, TENDER_STATUSES, formatDateTime, formatDate, money, platformLabel, type TenderPlatform, type TenderRow, type TenderStatus } from './crm-model';
import { logActivity, useTenders } from './use-crm';
import { createDealFromRecord, type StaffUser } from './crm-actions';

export function AdminTenders({ staff, search, notify }: { staff: StaffUser; search: string; notify: (message: string) => void }) {
  const { data, reload } = useTenders();
  const tenders = data ?? [];
  const [filter, setFilter] = useState<TenderStatus | 'all'>('all');
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);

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
    if (error) { notify('Не удалось сохранить изменение.'); return; }
    await logActivity(staff, 'tender', item.id, action, detail ?? null);
    void reload();
  };

  const claim = (item: TenderRow) => update(item, { owner_id: staff.id, owner_name: staff.name }, 'Взял в работу', item.title);

  const toDeal = async (item: TenderRow) => {
    setBusy(true);
    const dealId = await createDealFromRecord(staff, {
      title: item.title,
      contact: item.customer,
      source: 'tender',
      sourceId: item.id,
    });
    setBusy(false);
    if (!dealId) { notify('Не удалось создать сделку.'); return; }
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
        <table>
          <thead><tr><th>Тендер</th><th>Площадка</th><th>Сумма</th><th>Срок подачи</th><th>Статус</th><th>Кто ведёт</th><th /></tr></thead>
          <tbody>{visible.map(item => <tr key={item.id}>
            <td><div className="crm-project-name"><span className="crm-avatar">{item.title.slice(0, 1).toUpperCase()}</span>
              <div><strong>{item.title}</strong><small>{item.customer ?? 'Заказчик не указан'}</small></div></div></td>
            <td><span className="crm-badge crm-badge-neutral">{platformLabel(item.platform)}</span></td>
            <td>{money(item.amount)}</td>
            <td><span className={`crm-badge ${item.deadline ? 'crm-badge-yellow' : 'crm-badge-neutral'}`}>{formatDate(item.deadline) || 'Нет срока'}</span></td>
            <td><StatusSelect options={TENDER_STATUSES} value={item.status} label={`Статус тендера ${item.title}`} onChange={status => update(item, { status }, 'Сменил статус', status)} /></td>
            <td><OwnerTag name={item.owner_name} /></td>
            <td className="crm-row-actions">
              {!item.owner_id && <Button variant="outline" size="sm" onClick={() => claim(item)}>Взять в работу</Button>}
              {!item.deal_id && item.status === 'won' && <Button className="crm-button" size="sm" disabled={busy} onClick={() => toDeal(item)}>В сделку</Button>}
            </td>
          </tr>)}</tbody>
        </table>
        {visible.length === 0 && <Empty text="Тендеров в этом списке нет" />}
      </div>
    </Panel>

    <CrmDialog open={creating} onOpenChange={setCreating} title="Новый тендер">
      <form className="crm-create-form" onSubmit={create}>
        <label className="crm-field">Название<input name="title" required minLength={3} maxLength={200} /></label>
        <label className="crm-field">Заказчик<input name="customer" maxLength={200} /></label>
        <label className="crm-field">Площадка<select name="platform" defaultValue="b2b-center">{TENDER_PLATFORMS.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label className="crm-field">Сумма, ₽<input name="amount" type="number" min="0" step="1000" /></label>
        <label className="crm-field">Срок подачи<input name="deadline" type="date" /></label>
        <label className="crm-field">Заметки<textarea name="notes" maxLength={4000} /></label>
        <Button type="submit" className="crm-button"><Plus />Добавить</Button>
      </form>
    </CrmDialog>
  </div>;
}
