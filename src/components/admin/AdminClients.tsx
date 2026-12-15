import { useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { CrmDialog, Empty, OwnerTag, Panel, StatusFilter, StatusPill, StatusSelect, Toolbar } from './crm-ui';
import {
  CLIENT_STATUSES, COLD_STATUSES, DEAL_STAGES, LEAD_STATUSES, PROJECT_STAGES, formatDateTime, leadBelongsToClient,
  money, paidTotal, statusOption,
  type ActivityEntity, type AdminSection, type CardField, type ClientRow, type ClientStatus, type ColdRow,
  type DealPaymentRow, type DealRow, type LeadRow, type ProjectWithDetails,
} from './crm-model';
import { logActivity, useClients, useCold, useDeals, useLeads, useOpenCard, usePayments, useProjects } from './use-crm';
import { deleteRecord, type SectionProps } from './crm-actions';
import { RecordCard } from './RecordCard';

const CLIENT_FIELDS: CardField[] = [
  { key: 'name', label: 'Название', required: true, wide: true },
  { key: 'contact_person', label: 'Контактное лицо' },
  { key: 'position', label: 'Должность' },
  { key: 'phone', label: 'Телефон' },
  { key: 'email', label: 'Почта' },
  { key: 'messenger', label: 'Мессенджер' },
  { key: 'site', label: 'Сайт', type: 'url' },
  { key: 'niche', label: 'Чем занимается' },
  { key: 'address', label: 'Адрес' },
  { key: 'legal_name', label: 'Юрлицо' },
  { key: 'inn', label: 'ИНН' },
  { key: 'notes', label: 'Заметки', type: 'textarea' },
];

type Related = { leads: LeadRow[]; deals: DealRow[]; projects: ProjectWithDetails[]; cold: ColdRow[] };

const paid = (deals: DealRow[], payments: DealPaymentRow[]) => {
  const ids = new Set(deals.map(deal => deal.id));
  return paidTotal(payments.filter(payment => payment.deal_id !== null && ids.has(payment.deal_id)));
};

export function AdminClients({ staff, search, notify, focus, onFocusDone, onOpen }: SectionProps) {
  const { data, reload } = useClients();
  const { data: leadData } = useLeads();
  const { data: dealData } = useDeals();
  const { data: projectData } = useProjects();
  const { data: paymentData } = usePayments();
  const { data: coldData } = useCold();
  const payments = paymentData ?? [];
  const clients = data ?? [];
  const [filter, setFilter] = useState<ClientStatus | 'all'>('all');
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useOpenCard('client', focus, onFocusDone);
  const opened = clients.find(client => client.id === openId) ?? null;

  const relatedOf = (client: ClientRow): Related => {
    const deals = (dealData ?? []).filter(deal => deal.client_id === client.id);
    const dealIds = new Set(deals.map(deal => deal.id));
    return {
      deals,
      leads: (leadData ?? []).filter(lead => leadBelongsToClient(client, lead)),
      projects: (projectData ?? []).filter(project => project.deal_id !== null && dealIds.has(project.deal_id)),
      cold: (coldData ?? []).filter(item => item.client_id === client.id),
    };
  };

  const counts = Object.fromEntries(CLIENT_STATUSES.map(status => [status.value, clients.filter(client => client.status === status.value).length]));
  const visible = clients.filter(client =>
    (filter === 'all' || client.status === filter)
    && `${client.name} ${client.contact_person ?? ''} ${client.phone ?? ''} ${client.email ?? ''} ${client.niche ?? ''}`.toLowerCase().includes(search.toLowerCase()));

  const update = async (client: ClientRow, patch: Partial<ClientRow>, action: string, detail?: string) => {
    const { error } = await supabase.from('crm_clients').update(patch).eq('id', client.id);
    if (error) { notify('Не удалось сохранить изменение.'); return false; }
    await logActivity(staff, 'client', client.id, action, detail ?? null);
    void reload();
    return true;
  };

  const setStatus = (client: ClientRow, status: ClientStatus) => update(client, { status }, 'Сменил статус', statusOption(CLIENT_STATUSES, status).label);
  const claim = (client: ClientRow) => update(client, { owner_id: staff.id, owner_name: staff.name }, 'Взял клиента', client.name);

  const remove = async (client: ClientRow) => {
    if (!(await deleteRecord('crm_clients', client.id))) { notify('Удалять записи может только главный админ.'); return; }
    setOpenId(null);
    notify('Клиент удалён. Его заявки и сделки остались в своих разделах.');
    void reload();
  };

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? '').trim() || null;
    const name = value('name');
    if (!name) return;
    const { data: row, error } = await supabase.from('crm_clients').insert({
      name, contact_person: value('contact_person'), phone: value('phone'), email: value('email'), niche: value('niche'),
      owner_id: staff.id, owner_name: staff.name,
    }).select('id').single();
    if (error || !row) { notify('Не удалось добавить клиента.'); return; }
    await logActivity(staff, 'client', row.id as string, 'Клиент заведён', 'Добавили вручную');
    form.reset();
    setCreating(false);
    notify('Клиент добавлен.');
    void reload();
  };

  const related = opened ? relatedOf(opened) : null;
  const relatedIds = related
    ? [...related.leads, ...related.deals, ...related.projects, ...related.cold].map(item => item.id)
    : [];

  return <div className="crm-section crm-enter">
    <div className="crm-page-heading">
      <div><h1>Клиенты</h1><p className="crm-subtle">Те, с кем начали работу: появляются сами при интересе или сделке. Холодная база сюда не попадает.</p></div>
      <Button className="crm-button" onClick={() => setCreating(true)}><Plus />Добавить клиента</Button>
    </div>

    <Toolbar><StatusFilter options={CLIENT_STATUSES} value={filter} counts={counts} onChange={setFilter} /></Toolbar>

    <Panel title={`Клиенты · ${visible.length}`}>
      <div className="crm-table-wrap">
        <table className="crm-list">
          <thead><tr><th>Клиент</th><th>Контакт</th><th>Статус</th><th className="crm-col-wide">Сделки</th><th>Получено</th><th>Кто ведёт</th><th /></tr></thead>
          <tbody>{visible.map(client => {
            const deals = (dealData ?? []).filter(deal => deal.client_id === client.id);
            return <tr key={client.id} className="crm-row-open" onClick={() => setOpenId(client.id)}>
              <td><button type="button" className="crm-open crm-project-name" onClick={() => setOpenId(client.id)}><span className="crm-avatar">{client.name.slice(0, 1).toUpperCase()}</span>
                <span><strong>{client.name}</strong><small>{client.niche ?? 'Ниша не указана'}</small></span></button></td>
              <td data-label="Контакт">{[client.contact_person, client.phone ?? client.email ?? client.messenger].filter(Boolean).join(' · ') || <span className="crm-subtle">Не указан</span>}</td>
              <td data-label="Статус" onClick={event => event.stopPropagation()}><StatusSelect options={CLIENT_STATUSES} value={client.status} label={`Статус клиента ${client.name}`} onChange={status => { void setStatus(client, status); }} /></td>
              <td data-label="Сделки" className="crm-col-wide">{deals.length}</td>
              <td data-label="Получено">{money(paid(deals, payments))}</td>
              <td data-label="Кто ведёт"><OwnerTag name={client.owner_name} /></td>
              <td className="crm-row-actions" onClick={event => event.stopPropagation()}><Button variant="outline" size="sm" onClick={() => setOpenId(client.id)}>Открыть</Button></td>
            </tr>;
          })}</tbody>
        </table>
        {visible.length === 0 && <Empty text="Клиентов пока нет. Они появятся, когда заявка или компания из базы станет сделкой." />}
      </div>
    </Panel>

    <RecordCard
      record={opened}
      onClose={() => setOpenId(null)}
      entity="client"
      backLabel="Все клиенты"
      title={opened?.name ?? ''}
      subtitle={opened && related ? `${opened.niche ? `${opened.niche} · ` : ''}сделок: ${related.deals.length} · получено ${money(paid(related.deals, payments))}` : ''}
      statusOptions={CLIENT_STATUSES}
      status={opened?.status ?? 'active'}
      onStatus={status => { if (opened) void setStatus(opened, status); }}
      onClaim={() => { if (opened) void claim(opened); }}
      claimLabel="Вести клиента"
      fields={CLIENT_FIELDS}
      onSave={(patch, labels) => opened ? update(opened, patch as Partial<ClientRow>, 'Изменил карточку', labels.join(', ')) : Promise.resolve(false)}
      {...(staff.isAdmin && opened ? { onDelete: () => { void remove(opened); } } : {})}
      intro={related ? <ClientWork related={related} onOpen={onOpen} /> : null}
      relatedIds={relatedIds}
      staff={staff}
    />

    <CrmDialog open={creating} onOpenChange={setCreating} title="Новый клиент">
      <form className="crm-create-form" onSubmit={create}>
        <label className="crm-field">Название<input name="name" required minLength={2} maxLength={200} /></label>
        <label className="crm-field">Контактное лицо<input name="contact_person" maxLength={160} /></label>
        <label className="crm-field">Телефон<input name="phone" type="tel" maxLength={40} /></label>
        <label className="crm-field">Почта<input name="email" type="email" maxLength={255} /></label>
        <label className="crm-field">Чем занимается<input name="niche" maxLength={160} /></label>
        <Button type="submit" className="crm-button"><Plus />Добавить</Button>
      </form>
    </CrmDialog>
  </div>;
}

/** Вся работа с клиентом в одном месте: его заявки, сделки, проекты с оплатами и запись в холодной базе. */
function ClientWork({ related, onOpen }: { related: Related; onOpen: (section: AdminSection, entity: ActivityEntity, id: string) => void }) {
  const { leads, deals, projects, cold } = related;
  if (leads.length + deals.length + projects.length + cold.length === 0) {
    return <div className="crm-card-intro"><small>Работа с клиентом</small><p>Заявок, сделок и проектов пока нет.</p></div>;
  }
  return <div className="crm-client-work">
    {deals.length > 0 && <section><h3>Сделки</h3>{deals.map(deal => <button type="button" key={deal.id} onClick={() => onOpen('deals', 'deal', deal.id)}>
      <span><strong>{deal.title}</strong><small>{money(deal.amount)}</small></span><StatusPill options={DEAL_STAGES} value={deal.stage} />
    </button>)}</section>}
    {projects.length > 0 && <section><h3>Проекты</h3>{projects.map(project => {
      const got = project.payments.filter(payment => payment.paid).reduce((sum, payment) => sum + payment.amount, 0);
      const total = project.payments.reduce((sum, payment) => sum + payment.amount, 0);
      return <button type="button" key={project.id} onClick={() => onOpen('projects', 'project', project.id)}>
        <span><strong>{project.name}</strong><small>{total > 0 ? `Оплачено ${money(got)} из ${money(total)}` : 'Платежи не заведены'}</small></span><StatusPill options={PROJECT_STAGES} value={project.stage} />
      </button>;
    })}</section>}
    {leads.length > 0 && <section><h3>Заявки</h3>{leads.map(lead => <button type="button" key={lead.id} onClick={() => onOpen('leads', 'lead', lead.id)}>
      <span><strong>{lead.message?.slice(0, 90) || lead.name}</strong><small>{formatDateTime(lead.created_at)}</small></span><StatusPill options={LEAD_STATUSES} value={lead.status} />
    </button>)}</section>}
    {cold.length > 0 && <section><h3>Холодная база</h3>{cold.map(item => <button type="button" key={item.id} onClick={() => onOpen('cold', 'cold', item.id)}>
      <span><strong>{item.name}</strong><small>{item.batch ?? 'Добавили вручную'}</small></span><StatusPill options={COLD_STATUSES} value={item.status} />
    </button>)}</section>}
  </div>;
}
