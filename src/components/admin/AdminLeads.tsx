import { useMemo, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { CrmDialog, Empty, OwnerTag, Panel, StatusFilter, StatusSelect, Toolbar } from './crm-ui';
import { LEAD_CHANNELS, LEAD_STATUSES, channelLabel, formatDateTime, type LeadChannel, type LeadRow, type LeadStatus } from './crm-model';
import { logActivity, useLeads } from './use-crm';
import { createDealFromRecord, type StaffUser } from './crm-actions';

export function AdminLeads({ staff, search, notify }: { staff: StaffUser; search: string; notify: (message: string) => void }) {
  const { data, reload } = useLeads();
  const leads = data ?? [];
  const [filter, setFilter] = useState<LeadStatus | 'all'>('all');
  const [channel, setChannel] = useState<LeadChannel | 'all'>('all');
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);

  const counts = useMemo(
    () => Object.fromEntries(LEAD_STATUSES.map(status => [status.value, leads.filter(lead => lead.status === status.value).length])),
    [leads],
  );

  const visible = leads.filter(lead =>
    (filter === 'all' || lead.status === filter)
    && (channel === 'all' || lead.channel === channel)
    && `${lead.name} ${lead.contact} ${lead.company ?? ''}`.toLowerCase().includes(search.toLowerCase()),
  );

  const update = async (lead: LeadRow, patch: Partial<LeadRow>, action: string, detail?: string) => {
    const { error } = await supabase.from('crm_leads').update(patch).eq('id', lead.id);
    if (error) { notify('Не удалось сохранить изменение.'); return; }
    await logActivity(staff, 'lead', lead.id, action, detail ?? null);
    void reload();
  };

  const claim = (lead: LeadRow) => update(
    lead,
    { owner_id: staff.id, owner_name: staff.name, status: lead.status === 'new' ? 'taken' : lead.status },
    'Взял в работу', lead.name,
  );

  const toDeal = async (lead: LeadRow) => {
    setBusy(true);
    const dealId = await createDealFromRecord(staff, {
      title: lead.company?.trim() || lead.name,
      contact: lead.contact,
      source: 'lead',
      sourceId: lead.id,
    });
    setBusy(false);
    if (!dealId) { notify('Не удалось создать сделку.'); return; }
    await update(lead, { deal_id: dealId, status: 'deal' }, 'Стала сделкой', lead.name);
    notify('Сделка появилась в воронке.');
  };

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const contact = String(data.get('contact') ?? '').trim();
    if (!name || !contact) return;
    const { error } = await supabase.from('crm_leads').insert({
      name,
      contact,
      company: String(data.get('company') ?? '').trim() || null,
      message: String(data.get('message') ?? '').trim() || null,
      channel: String(data.get('channel') ?? 'referral'),
      source_kind: 'manual',
    });
    if (error) { notify('Не удалось добавить заявку.'); return; }
    form.reset();
    setCreating(false);
    notify('Заявка добавлена.');
    void reload();
  };

  return <div className="crm-section crm-enter">
    <div className="crm-page-heading">
      <div><h1>Заявки</h1><p className="crm-subtle">Директ, ВК и сарафан: всё, что пришло на сайт и что добавили вручную.</p></div>
      <Button className="crm-button" onClick={() => setCreating(true)}><Plus />Добавить заявку</Button>
    </div>

    <Toolbar>
      <StatusFilter options={LEAD_STATUSES} value={filter} counts={counts} onChange={setFilter} />
      <div className="crm-tabs">
        <Button variant="ghost" size="sm" aria-pressed={channel === 'all'} onClick={() => setChannel('all')}>Все каналы</Button>
        {LEAD_CHANNELS.map(item => <Button key={item.value} variant="ghost" size="sm" aria-pressed={channel === item.value} onClick={() => setChannel(item.value)}>{item.label}</Button>)}
      </div>
    </Toolbar>

    <Panel title={`Заявки · ${visible.length}`}>
      <div className="crm-table-wrap">
        <table>
          <thead><tr><th>Заявка</th><th>Канал</th><th>Статус</th><th>Кто ведёт</th><th>Когда</th><th /></tr></thead>
          <tbody>{visible.map(lead => <tr key={lead.id}>
            <td>
              <div className="crm-project-name"><span className="crm-avatar">{lead.name.slice(0, 1).toUpperCase()}</span>
                <div><strong>{lead.company?.trim() || lead.name}</strong><small>{lead.contact}{lead.message ? ` · ${lead.message.slice(0, 80)}` : ''}</small></div>
              </div>
            </td>
            <td><span className="crm-badge crm-badge-neutral">{channelLabel(lead.channel)}</span></td>
            <td><StatusSelect options={LEAD_STATUSES} value={lead.status} label={`Статус заявки ${lead.name}`} onChange={status => update(lead, { status }, 'Сменил статус', status)} /></td>
            <td><OwnerTag name={lead.owner_name} /></td>
            <td><small className="crm-subtle">{formatDateTime(lead.created_at)}</small></td>
            <td className="crm-row-actions">
              {!lead.owner_id && <Button variant="outline" size="sm" onClick={() => claim(lead)}>Взять в работу</Button>}
              {!lead.deal_id && lead.status !== 'deal' && <Button className="crm-button" size="sm" disabled={busy} onClick={() => toDeal(lead)}>В сделку</Button>}
            </td>
          </tr>)}</tbody>
        </table>
        {visible.length === 0 && <Empty text="Заявок в этом списке нет" />}
      </div>
    </Panel>

    <CrmDialog open={creating} onOpenChange={setCreating} title="Новая заявка">
      <form className="crm-create-form" onSubmit={create}>
        <label className="crm-field">Имя<input name="name" required minLength={2} maxLength={120} /></label>
        <label className="crm-field">Контакт<input name="contact" required minLength={3} maxLength={255} placeholder="Почта, телефон или ник" /></label>
        <label className="crm-field">Компания<input name="company" maxLength={160} /></label>
        <label className="crm-field">Что нужно<input name="message" maxLength={4000} /></label>
        <label className="crm-field">Канал<select name="channel" defaultValue="referral">{LEAD_CHANNELS.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <Button type="submit" className="crm-button"><Plus />Добавить</Button>
      </form>
    </CrmDialog>
  </div>;
}
