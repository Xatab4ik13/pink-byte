import { useCallback, useDeferredValue, useState } from 'react';
import { Link, useNavigate, useRouteContext, useSearch } from '@tanstack/react-router';
import { crmLogout } from '@/lib/crm/crm.functions';
import { forgetStaff } from './staff-session';
import { canOpenSection, roleLabels } from './staff-access';
import { Bell, CalendarDays, ChartNoAxesColumnIncreasing, FileText, Folder, Gavel, Inbox, MoreHorizontal, PhoneCall, Search, Settings, Users, Wallet, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Logo } from '@/components/pinkbyte/primitives';
import { AdminToday } from './AdminToday';
import { AdminLeads } from './AdminLeads';
import { AdminTenders } from './AdminTenders';
import { AdminCold } from './AdminCold';
import { AdminDeals } from './AdminDeals';
import { AdminClients } from './AdminClients';
import { AdminProjects } from './AdminProjects';
import { AdminFinance } from './AdminFinance';
import { AdminDocuments } from './AdminDocuments';
import { AdminSettings } from './AdminSettings';
import { Notice } from './crm-ui';
import { useLeads } from './use-crm';
import { sectionLabels, type ActivityEntity, type AdminSection } from './crm-model';
import type { CardFocus } from './crm-actions';

const navigation: { label: string; icon: typeof Folder; section: AdminSection }[] = [
  { label: 'Дашборд', icon: CalendarDays, section: 'today' },
  { label: 'Заявки', icon: Inbox, section: 'leads' },
  { label: 'Тендеры', icon: Gavel, section: 'tenders' },
  { label: 'Холодная база', icon: PhoneCall, section: 'cold' },
  { label: 'Сделки', icon: ChartNoAxesColumnIncreasing, section: 'deals' },
  { label: 'Клиенты', icon: Users, section: 'clients' },
  { label: 'Проекты', icon: Folder, section: 'projects' },
  { label: 'Финансы', icon: Wallet, section: 'finance' },
  { label: 'Документы', icon: FileText, section: 'documents' },
  { label: 'Настройки', icon: Settings, section: 'settings' },
];

export function AdminApp() {
  const { section: requested } = useSearch({ from: '/_authenticated/admin' });
  const { staff } = useRouteContext({ from: '/_authenticated' });
  const navigate = useNavigate();
  const section = canOpenSection(staff.role, requested) ? requested : 'today';
  const initial = (staff.name || staff.email).slice(0, 1).toUpperCase();
  const { requests, unread } = useSiteRequests();
  const signOut = async () => { await crmLogout().catch(() => null); forgetStaff(); navigate({ to: '/auth', replace: true }); };

  const [search, setSearch] = useState('');
  // Поле поиска отвечает сразу, а списки всех разделов пересчитываются следом.
  const query = useDeferredValue(search);
  const [notifications, setNotifications] = useState(false);
  const [more, setMore] = useState(false);
  const [notice, setNotice] = useState('');
  const notify = (message: string) => setNotice(message);
  const activeLabel = sectionLabels[section];
  const user = { id: staff.id, name: staff.name, isAdmin: staff.role === 'admin' };
  const [focus, setFocus] = useState<CardFocus | null>(null);
  const clearFocus = useCallback(() => setFocus(null), []);
  const openRecord = (target: AdminSection, entity: ActivityEntity, id: string) => {
    setFocus({ entity, id });
    void navigate({ to: '/admin', search: { section: target } });
  };
  const shared = { staff: user, search: query, notify, focus, onFocusDone: clearFocus, onOpen: openRecord };

  return <div className="crm-app">
    <aside className="crm-sidebar">
      <Link to="/admin" search={{ section: 'today' }} className="crm-logo"><Logo tone="dark" /></Link>
      <span className="crm-sidebar-caption">Рабочее пространство</span>
      <nav aria-label="Разделы CRM">{navigation.filter(item => canOpenSection(staff.role, item.section)).map(({ label, icon: Icon, section: target }) => <Button key={label} variant="ghost" asChild className={`crm-nav-item ${label === activeLabel ? 'is-active' : ''}`}>
        <Link to="/admin" search={{ section: target }}><Icon /><span>{label}</span>{target === 'leads' && unread > 0 && <b>{unread}</b>}</Link>
      </Button>)}</nav>
      <Button variant="ghost" className="crm-profile" onClick={signOut} title="Выйти"><span className="crm-avatar">{initial}</span><span><strong>{staff.name}</strong><small>{roleLabels[staff.role]} · Выйти</small></span></Button>
    </aside>

    <div className="crm-workspace">
      <header className="crm-topbar">
        <span className="crm-breadcrumb">Рабочее пространство <span>/</span><strong>{activeLabel}</strong></span>
        <Link to="/admin" search={{ section: 'today' }} className="crm-mobile-logo"><Logo tone="dark" /></Link>
        <label className="crm-search"><Search /><input aria-label="Поиск по CRM" placeholder="Поиск по CRM" value={search} onChange={event => setSearch(event.target.value)} /></label>
        <div className="crm-top-actions">
          <Button variant="ghost" size="icon" aria-label="Уведомления" onClick={() => setNotifications(value => !value)} className="crm-bell"><Bell />{unread > 0 && <b className="crm-bell-count">{unread}</b>}</Button>
          <Button variant="ghost" className="crm-desktop-avatar crm-avatar" onClick={signOut} title="Выйти">{initial}</Button>
        </div>
        {notifications && <div className="crm-notifications">
          <strong>Новые заявки без хозяина</strong>
          <div className="crm-requests">{requests.length === 0 && <p>Новых заявок нет.</p>}
            {requests.slice(0, 6).map(item => <button type="button" key={item.id} className="crm-request" onClick={() => { setNotifications(false); openRecord('leads', 'lead', item.id); }}>
              <span><strong>{item.company?.trim() || item.name}</strong><em>{item.contact}</em></span>
            </button>)}
          </div>
        </div>}
      </header>

      <main className="crm-main">
        <div hidden={section !== 'today'}><AdminToday search={query} staff={user} onOpen={openRecord} /></div>
        <div hidden={section !== 'leads'}><AdminLeads {...shared} /></div>
        <div hidden={section !== 'tenders'}><AdminTenders {...shared} /></div>
        <div hidden={section !== 'cold'}><AdminCold {...shared} /></div>
        <div hidden={section !== 'deals'}><AdminDeals {...shared} /></div>
        <div hidden={section !== 'clients'}><AdminClients {...shared} /></div>
        <div hidden={section !== 'projects'}><AdminProjects {...shared} /></div>
        <div hidden={section !== 'finance'}><AdminFinance {...shared} /></div>
        <div hidden={section !== 'documents'}><AdminDocuments {...shared} /></div>
        <div hidden={section !== 'settings'}><AdminSettings /></div>
      </main>
    </div>

    <nav className="crm-bottom-nav" aria-label="Мобильная навигация">
      {navigation.filter(item => ['today', 'leads', 'tenders', 'cold', 'deals'].includes(item.section)).map(item => <Button key={item.label} variant="ghost" asChild className={item.label === activeLabel ? 'is-active' : ''}>
        <Link to="/admin" search={{ section: item.section }}><item.icon /><span>{item.section === 'cold' ? 'База' : item.label}</span></Link>
      </Button>)}
      <Button variant="ghost" className={more ? 'is-active' : ''} onClick={() => setMore(true)}><MoreHorizontal /><span>Ещё</span></Button>
    </nav>

    <Notice message={notice} onClose={() => setNotice('')} />

    <Dialog open={more} onOpenChange={setMore}>
      <DialogContent className="crm-app crm-dialog">
        <DialogTitle>Рабочее пространство</DialogTitle>
        <DialogDescription className="sr-only">Разделы CRM</DialogDescription>
        <nav>{navigation.filter(item => canOpenSection(staff.role, item.section)).map(({ label, icon: Icon, section: target }) => <Button key={label} variant="ghost" asChild className={`crm-nav-item ${label === activeLabel ? 'is-active' : ''}`}>
          <Link to="/admin" search={{ section: target }} onClick={() => setMore(false)}><Icon />{label}</Link>
        </Button>)}</nav>
      </DialogContent>
    </Dialog>
  </div>;
}

/** Заявки с сайта, которые ещё никто не взял: они и звонят в колокольчик. */
function useSiteRequests() {
  const { data } = useLeads();
  const requests = (data ?? []).filter(lead => !lead.owner_id && lead.status === 'new');
  return { requests, unread: requests.length };
}
