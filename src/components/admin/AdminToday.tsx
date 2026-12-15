import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { IconArrow as ArrowRight } from './crm-icons';
import { Empty, Panel } from './crm-ui';
import {
  channelStats, daysLeft, formatDate, formatDateTime, money, overdueContacts,
  paidTotal, unownedLeads, upcomingTenders, waitingTotal,
} from './crm-model';
import { useActivities, useCold, useDeals, useLeads, useTenders } from './use-crm';

type Todo = { key: string; title: string; note: string; section: 'leads' | 'tenders' | 'cold'; tone: 'red' | 'yellow' | 'lime' };

export function AdminToday({ search }: { search: string }) {
  const { data: leadData } = useLeads();
  const { data: tenderData } = useTenders();
  const { data: coldData } = useCold();
  const { data: dealData } = useDeals();
  const { data: activityData } = useActivities();

  const leads = leadData ?? [];
  const tenders = tenderData ?? [];
  const cold = coldData ?? [];
  const deals = dealData ?? [];
  const activities = activityData ?? [];

  const homeless = unownedLeads(leads);
  const late = overdueContacts(cold);
  const deadlines = upcomingTenders(tenders).filter(item => (daysLeft(item.deadline) ?? 99) <= 7);
  const stats = channelStats(leads, deals);

  const todos: Todo[] = [
    ...homeless.map(lead => ({ key: `lead-${lead.id}`, title: `Новая заявка: ${lead.company?.trim() || lead.name}`, note: lead.contact, section: 'leads' as const, tone: 'lime' as const })),
    ...deadlines.map(item => ({ key: `tender-${item.id}`, title: `Тендер: ${item.title}`, note: `Срок подачи ${formatDate(item.deadline)}`, section: 'tenders' as const, tone: 'red' as const })),
    ...late.map(item => ({ key: `cold-${item.id}`, title: `Касание: ${item.name}`, note: `Назначено на ${formatDate(item.next_contact_at)}`, section: 'cold' as const, tone: 'yellow' as const })),
  ];

  const visibleTodos = todos.filter(item => `${item.title} ${item.note}`.toLowerCase().includes(search.toLowerCase()));

  const metrics = [
    { label: 'Заявки без хозяина', value: String(homeless.length), note: `всего заявок ${leads.length}` },
    { label: 'Касания просрочены', value: String(late.length), note: `в холодной базе ${cold.length}` },
    { label: 'Тендеры со сроком', value: String(deadlines.length), note: 'ближайшая неделя' },
    { label: 'Получено', value: money(paidTotal(deals)), note: `ждём ${money(waitingTotal(deals))}` },
  ];

  return <div className="crm-today crm-enter">
    <div className="crm-page-heading">
      <div><h1>Дашборд</h1><p className="crm-subtle">Что сделать сегодня и сколько приносит каждый канал.</p></div>
    </div>

    <div className="crm-kpi-strip">{metrics.map((metric, index) => <div className={`crm-kpi crm-kpi-${index} crm-reveal`} style={{ animationDelay: `${index * 60}ms` }} key={metric.label}>
      <div><span>{metric.label}</span><strong>{metric.value}</strong><small>{metric.note}</small></div>
    </div>)}</div>

    <div className="crm-dashboard-main">
      <Panel title={`Нужно сделать сегодня · ${visibleTodos.length}`} className="crm-tasks crm-reveal">
        {visibleTodos.length === 0 && <Empty text="Срочных дел нет" />}
        <div className="crm-todo-list">{visibleTodos.map(item => <div className={`crm-todo crm-todo-${item.tone}`} key={item.key}>
          <div><strong>{item.title}</strong><small>{item.note}</small></div>
          <Button variant="outline" size="sm" asChild><Link to="/admin" search={{ section: item.section }}>Открыть<ArrowRight /></Link></Button>
        </div>)}</div>
      </Panel>

      <Panel title="Каналы" className="crm-reveal">
        <div className="crm-table-wrap"><table>
          <thead><tr><th>Канал</th><th>Заявки</th><th>Сделки</th><th>Деньги</th></tr></thead>
          <tbody>{stats.map(item => <tr key={item.channel}>
            <td><strong>{item.label}</strong></td>
            <td>{item.leads}</td>
            <td>{item.deals}</td>
            <td>{money(item.money)}</td>
          </tr>)}</tbody>
        </table></div>
      </Panel>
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
