import { useMemo, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { ClientLink, CrmDialog, Empty, OwnerTag, Panel, StatusFilter, StatusSelect, Toolbar } from './crm-ui';
import {
  LEAD_STATUSES, contactParts, formatDate, leadBelongsToClient, formatDateTime, isStepDue, statusOption,
  type CardField, type LeadRow, type LeadStatus,
} from './crm-model';
import { logActivity, useClients, useLeads, useOpenCard } from './use-crm';
import { createDealFromRecord, deleteRecord, type SectionProps } from './crm-actions';
import { RecordCard } from './RecordCard';

const SOURCE_LABELS: Record<LeadRow['source_kind'], string> = {
  site_form: 'Форма на сайте', site_brief: 'Квиз «Обсудить проект»', manual: 'Добавили вручную',
};

const LEAD_FIELDS: CardField[] = [
  { key: 'name', label: 'Имя', required: true },
  { key: 'contact', label: 'Контакт', required: true },
  { key: 'company', label: 'Компания' },
  { key: 'notes', label: 'Заметки', type: 'textarea' },
  { key: 'next_step', label: 'Что сделать', group: 'step' },
  { key: 'next_step_at', label: 'Когда', type: 'date', group: 'step' },
];

export function AdminLeads({ staff, search, notify, focus, onFocusDone, onOpen }: SectionProps) {
  const { data, reload } = useLeads();
  const leads = data ?? [];
  const [filter, setFilter] = useState<LeadStatus | 'all'>('all');
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useOpenCard('lead', focus, onFocusDone);
  const opened = leads.find(lead => lead.id === openId) ?? null;
  const { data: clientData } = useClients();
  const client = opened ? (clientData ?? []).find(item => leadBelongsToClient(item, opened)) ?? null : null;

  const counts = useMemo(
    () => Object.fromEntries(LEAD_STATUSES.map(status => [status.value, leads.filter(lead => lead.status === status.value).length])),
    [leads],
  );

  const visible = leads.filter(lead =>
    (filter === 'all' || lead.status === filter)
    && `${lead.name} ${lead.contact} ${lead.company ?? ''}`.toLowerCase().includes(search.toLowerCase()),
  );

  const update = async (lead: LeadRow, patch: Partial<LeadRow>, action: string, detail?: string) => {
    const { error } = await supabase.from('crm_leads').update(patch).eq('id', lead.id);
    if (error) { notify('Не удалось сохранить изменение.'); return false; }
    await logActivity(staff, 'lead', lead.id, action, detail ?? null);
    void reload();
    return true;
  };

  const setStatus = (lead: LeadRow, status: LeadStatus) => update(lead, { status }, 'Сменил статус', statusOption(LEAD_STATUSES, status).label);

  const remove = async (lead: LeadRow) => {
    if (!(await deleteRecord('crm_leads', lead.id))) { notify('Удалять записи может только главный админ.'); return; }
    setOpenId(null);
    notify('Заявка удалена.');
    void reload();
  };

  const claim = (lead: LeadRow) => update(
    lead,
    { owner_id: staff.id, owner_name: staff.name, status: lead.status === 'new' ? 'taken' : lead.status },
    'Взял в работу', lead.name,
  );

  const toDeal = async (lead: LeadRow) => {
    setBusy(true);
    const title = lead.company?.trim() || lead.name;
    const created = await createDealFromRecord(staff, {
      title,
      contact: lead.contact,
      source: 'lead',
      sourceId: lead.id,
      client: { name: title, contact_person: lead.company?.trim() ? lead.name : null, ...contactParts(lead.contact) },
      origin: `Из заявки: ${title}`,
    });
    setBusy(false);
    if (!created) { notify('Не удалось создать сделку.'); return; }
    await update(lead, { deal_id: created.dealId, client_id: created.clientId, status: 'deal' }, 'Стала сделкой', lead.name);
    notify('Сделка появилась в воронке, клиент в разделе «Клиенты».');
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
      <div><h1>Заявки</h1><p className="crm-subtle">Всё, что пришло с сайта и что добавили вручную. Нажмите на заявку, чтобы открыть её целиком.</p></div>
      <Button className="crm-button" onClick={() => setCreating(true)}><Plus />Добавить заявку</Button>
    </div>

    <Toolbar>
      <StatusFilter options={LEAD_STATUSES} value={filter} counts={counts} onChange={setFilter} />
    </Toolbar>

    <Panel title={`Заявки · ${visible.length}`}>
      <div className="crm-table-wrap">
        <table className="crm-list">
          <thead><tr><th>Заявка</th><th>Статус</th><th>Следующий шаг</th><th className="crm-col-wide">Кто ведёт</th><th className="crm-col-wide">Когда</th><th /></tr></thead>
          <tbody>{visible.map(lead => <tr key={lead.id} className="crm-row-open" onClick={() => setOpenId(lead.id)}>
            <td>
              <button type="button" className="crm-open crm-project-name" onClick={() => setOpenId(lead.id)}><span className="crm-avatar">{lead.name.slice(0, 1).toUpperCase()}</span>
                <span><strong>{lead.company?.trim() || lead.name}</strong><small>{lead.contact}{lead.message ? ` · ${lead.message.slice(0, 80)}` : ''}</small></span>
              </button>
            </td>
            <td data-label="Статус" onClick={event => event.stopPropagation()}><StatusSelect options={LEAD_STATUSES} value={lead.status} label={`Статус заявки ${lead.name}`} onChange={status => setStatus(lead, status)} /></td>
            <td data-label="Следующий шаг">{lead.next_step || lead.next_step_at
              ? <span className={`crm-step-note ${isStepDue(lead.next_step_at) ? 'is-due' : ''}`}>{lead.next_step ?? 'Связаться'}{lead.next_step_at ? ` · ${formatDate(lead.next_step_at)}` : ''}</span>
              : <span className="crm-subtle">Не назначен</span>}</td>
            <td data-label="Кто ведёт" className="crm-col-wide"><OwnerTag name={lead.owner_name} /></td>
            <td data-label="Когда" className="crm-col-wide"><small className="crm-subtle">{formatDateTime(lead.created_at)}</small></td>
            <td className="crm-row-actions" onClick={event => event.stopPropagation()}>
              <Button variant="outline" size="sm" onClick={() => setOpenId(lead.id)}>Открыть</Button>
              {!lead.owner_id && <Button variant="outline" size="sm" onClick={() => claim(lead)}>Взять в работу</Button>}
            </td>
          </tr>)}</tbody>
        </table>
        {visible.length === 0 && <Empty text="Заявок в этом списке нет" />}
      </div>
    </Panel>

    <RecordCard
      record={opened}
      onClose={() => setOpenId(null)}
      entity="lead"
      backLabel="Все заявки"
      title={opened ? opened.company?.trim() || opened.name : ''}
      subtitle={opened ? `${SOURCE_LABELS[opened.source_kind]} · ${formatDateTime(opened.created_at)}` : ''}
      statusOptions={LEAD_STATUSES}
      status={opened?.status ?? 'new'}
      onStatus={status => { if (opened) void setStatus(opened, status); }}
      onClaim={() => { if (opened) void claim(opened); }}
      fields={LEAD_FIELDS}
      onSave={(patch, labels) => opened ? update(opened, patch as Partial<LeadRow>, 'Изменил карточку', labels.join(', ')) : Promise.resolve(false)}
      {...(staff.isAdmin && opened ? { onDelete: () => { void remove(opened); } } : {})}
      intro={opened?.message ? <div className="crm-card-intro"><small>Что написал клиент</small><p>{opened.message.replace(/\n{2,}/g, '\n')}</p></div> : null}
      actions={<>
        {client && <ClientLink name={client.name} onOpen={() => onOpen('clients', 'client', client.id)} />}
        {opened && !opened.deal_id && opened.status !== 'deal'
          ? <Button className="crm-button" size="sm" disabled={busy} onClick={() => toDeal(opened)}>В сделку</Button>
          : opened?.deal_id ? <span className="crm-badge crm-badge-violet">Сделка в воронке</span> : null}
      </>}
      staff={staff}
    />

    <CrmDialog open={creating} onOpenChange={setCreating} title="Новая заявка">
      <form className="crm-create-form" onSubmit={create}>
        <label className="crm-field">Имя<input name="name" required minLength={2} maxLength={120} /></label>
        <label className="crm-field">Контакт<input name="contact" required minLength={3} maxLength={255} placeholder="Почта, телефон или ник" /></label>
        <label className="crm-field">Компания<input name="company" maxLength={160} /></label>
        <label className="crm-field">Что нужно<input name="message" maxLength={4000} /></label>
        <Button type="submit" className="crm-button"><Plus />Добавить</Button>
      </form>
    </CrmDialog>
  </div>;
}
