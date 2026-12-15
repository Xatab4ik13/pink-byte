import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { IconArrow as ArrowRight } from './crm-icons';
import { Empty, Panel } from './crm-ui';
import {
  daysLeft, dueDealPayments, dueDealSteps, dueLeadSteps, dueTenderSteps, formatDate, formatDateTime, money,
  overdueContacts, paidTotal, serviceStats, sourceStats, unownedLeads, upcomingTenders, waitingTotal,
  type ActivityEntity, type AdminSection,
} from './crm-model';
import { useActivities, useCold, useDeals, useLeads, usePayments, useProjects, useTenders } from './use-crm';
import type { StaffUser } from './crm-actions';

type Todo = {
  key: string; title: string; note: string; tone: 'red' | 'yellow' | 'lime';
  section: AdminSection; entity: ActivityEntity; id: string; ownerId: string | null;
};

const stepNote = (step: string | null, date: string | null) => `${step ?? 'Связаться'} · ${formatDate(date)}`;
const stepTone = (date: string | null) => ((daysLeft(date) ?? 0) < 0 ? 'red' as const : 'yellow' as const);

export function AdminToday({ search, staff, onOpen }: {
  search: string; staff: StaffUser; onOpen: (section: AdminSection, entity: ActivityEntity, id: string) => void;
}) {
  const { data: leadData } = useLeads();
  const { data: tenderData } = useTenders();
  const { data: coldData } = useCold();
  const { data: dealData } = useDeals();
  const { data: paymentData } = usePayments();
  const { data: projectData } = useProjects();
  const { data: activityData } = useActivities();
  const [onlyMine, setOnlyMine] = useState(false);

  const leads = leadData ?? [];
  const tenders = tenderData ?? [];
  const cold = coldData ?? [];
  const deals = dealData ?? [];
  const payments = paymentData ?? [];
  const projects = projectData ?? [];
  const activities = activityData ?? [];

  const homeless = unownedLeads(leads);
  const late = overdueContacts(cold);
  const deadlines = upcomingTenders(tenders).filter(item => (daysLeft(item.deadline) ?? 99) <= 7);
  const stats = sourceStats({ lead: leads.length, tender: tenders.length, cold: cold.length }, deals, payments);
  const services = serviceStats(deals, payments);
  const duePayments = dueDealPayments(payments, deals, projects);

  const todos: Todo[] = [
    ...homeless.map(lead => ({ key: `lead-${lead.id}`, title: `Новая заявка: ${lead.company?.trim() || lead.name}`, note: lead.contact, tone: 'lime' as const, section: 'leads' as const, entity: 'lead' as const, id: lead.id, ownerId: lead.owner_id })),
    ...dueLeadSteps(leads).map(lead => ({ key: `lead-step-${lead.id}`, title: `Заявка: ${lead.company?.trim() || lead.name}`, note: stepNote(lead.next_step, lead.next_step_at), tone: stepTone(lead.next_step_at), section: 'leads' as const, entity: 'lead' as const, id: lead.id, ownerId: lead.owner_id })),
    ...deadlines.map(item => ({ key: `tender-${item.id}`, title: `Тендер: ${item.title}`, note: `Срок подачи ${formatDate(item.deadline)}`, tone: 'red' as const, section: 'tenders' as const, entity: 'tender' as const, id: item.id, ownerId: item.owner_id })),
    ...dueTenderSteps(tenders).map(item => ({ key: `tender-step-${item.id}`, title: `Тендер: ${item.title}`, note: stepNote(item.next_step, item.next_step_at), tone: stepTone(item.next_step_at), section: 'tenders' as const, entity: 'tender' as const, id: item.id, ownerId: item.owner_id })),
    ...late.map(item => ({ key: `cold-${item.id}`, title: `Касание: ${item.name}`, note: stepNote(item.next_step, item.next_contact_at), tone: 'yellow' as const, section: 'cold' as const, entity: 'cold' as const, id: item.id, ownerId: item.owner_id })),
    ...dueDealSteps(deals).map(deal => ({ key: `deal-step-${deal.id}`, title: `Сделка: ${deal.title}`, note: stepNote(deal.next_step, deal.next_step_at), tone: stepTone(deal.next_step_at), section: 'deals' as const, entity: 'deal' as const, id: deal.id, ownerId: deal.owner_id })),
    ...duePayments.flatMap(payment => {
      const deal = deals.find(item => item.id === payment.deal_id);
      if (!deal) return [];
      return [{
        key: `payment-${payment.id}`, title: `Оплата: ${deal.title}`,
        note: `${payment.name} · ${money(payment.amount)} · ${payment.due_on_delivery ? 'проект сдан' : formatDate(payment.due)}`,
        tone: payment.due_on_delivery || (daysLeft(payment.due) ?? 0) < 0 ? 'red' as const : 'yellow' as const,
        section: 'deals' as const, entity: 'deal' as const, id: deal.id, ownerId: deal.owner_id,
      }];
    }),
  ];

  const visibleTodos = todos.filter(item =>
    (!onlyMine || !item.ownerId || item.ownerId === staff.id)
    && `${item.title} ${item.note}`.toLowerCase().includes(search.toLowerCase()));

  const metrics = [
    { label: 'Заявки без хозяина', value: String(homeless.length), note: `всего заявок ${leads.length}` },
    { label: 'Касания просрочены', value: String(late.length), note: `в холодной базе ${cold.length}` },
    { label: 'Тендеры со сроком', value: String(deadlines.length), note: 'ближайшая неделя' },
    { label: 'Получено', value: money(paidTotal(payments)), note: `ждём ${money(waitingTotal(payments))}` },
  ];

  return <div className="crm-today crm-enter">
    <div className="crm-page-heading">
      <div><h1>Дашборд</h1><p className="crm-subtle">Что сделать сегодня и откуда приходят сделки и деньги.</p></div>
    </div>

    <div className="crm-kpi-strip">{metrics.map((metric, index) => <div className={`crm-kpi crm-kpi-${index} crm-reveal`} style={{ animationDelay: `${index * 60}ms` }} key={metric.label}>
      <div><span>{metric.label}</span><strong>{metric.value}</strong><small>{metric.note}</small></div>
    </div>)}</div>

    <div className="crm-dashboard-main">
      <Panel title={`Нужно сделать сегодня · ${visibleTodos.length}`} className="crm-tasks crm-reveal" action={<div className="crm-tabs crm-todo-filter">
        <Button variant="ghost" size="sm" aria-pressed={!onlyMine} onClick={() => setOnlyMine(false)}>Все</Button>
        <Button variant="ghost" size="sm" aria-pressed={onlyMine} onClick={() => setOnlyMine(true)}>Мои и ничьи</Button>
      </div>}>
        {visibleTodos.length === 0 && <Empty text="Срочных дел нет" />}
        <div className="crm-todo-list">{visibleTodos.map(item => <div className={`crm-todo crm-todo-${item.tone}`} key={item.key}>
          <div><strong>{item.title}</strong><small>{item.note}</small></div>
          <Button variant="outline" size="sm" onClick={() => onOpen(item.section, item.entity, item.id)}>Открыть<ArrowRight /></Button>
        </div>)}</div>
      </Panel>

      <div className="crm-section">
        <Panel title="Откуда сделки" className="crm-reveal">
          <div className="crm-table-wrap"><table>
            <thead><tr><th>Вход</th><th>Записей</th><th>Сделки</th><th>Получено</th></tr></thead>
            <tbody>{stats.map(item => <tr key={item.source}>
              <td><strong>{item.label}</strong></td>
              <td>{item.records ?? ''}</td>
              <td>{item.deals}</td>
              <td>{money(item.money)}</td>
            </tr>)}</tbody>
          </table></div>
        </Panel>

        <Panel title="Услуги" className="crm-reveal">
          {services.length === 0 && <Empty text="Сделок пока нет" />}
          {services.length > 0 && <div className="crm-table-wrap"><table>
            <thead><tr><th>Услуга</th><th>Сделки</th><th>Получено</th></tr></thead>
            <tbody>{services.map(item => <tr key={item.label}>
              <td><strong>{item.label}</strong></td>
              <td>{item.deals}</td>
              <td>{money(item.money)}</td>
            </tr>)}</tbody>
          </table></div>}
        </Panel>
      </div>
    </div>

    <Panel title="Последние изменения" className="crm-reveal">
      {activities.length === 0 && <Empty text="Пока никто ничего не менял" />}
      <div className="crm-timeline">{activities.slice(0, 12).map(item => <div className="crm-event" key={item.id}>
        <div><strong>{item.action}</strong><small>{item.detail ?? ''}</small></div>
        <time>{item.user_name ?? ''} · {formatDateTime(item.created_at)}</time>
      </div>)}</div>
    </Panel>
  </div>;
}
