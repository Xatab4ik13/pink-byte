// Модель CRM Pink Byte: разделы, статусы и расчёты для дашборда.
// Модуль браузеробезопасный: никаких серверных переменных и импортов из базы.

export const adminSections = ['today', 'leads', 'tenders', 'cold', 'deals', 'projects', 'settings'] as const;
export type AdminSection = (typeof adminSections)[number];

export const sectionLabels: Record<AdminSection, string> = {
  today: 'Дашборд',
  leads: 'Заявки',
  tenders: 'Тендеры',
  cold: 'Холодная база',
  deals: 'Сделки',
  projects: 'Проекты',
  settings: 'Настройки',
};

export const parseAdminSection = (value: unknown): AdminSection =>
  adminSections.find(section => section === value) ?? 'today';

export type Tone = 'lime' | 'neutral' | 'red' | 'blue' | 'violet' | 'yellow';
export type StatusOption<T extends string> = { value: T; label: string; tone: Tone };

// ---------- Заявки ----------
export type LeadChannel = 'direct' | 'vk' | 'referral' | 'other';
export type LeadStatus = 'new' | 'taken' | 'contacted' | 'deal' | 'no_answer' | 'not_client';

export const LEAD_CHANNELS: { value: LeadChannel; label: string }[] = [
  { value: 'direct', label: 'Яндекс Директ' },
  { value: 'vk', label: 'ВК реклама' },
  { value: 'referral', label: 'Сарафан' },
  { value: 'other', label: 'Другое' },
];

export const LEAD_STATUSES: StatusOption<LeadStatus>[] = [
  { value: 'new', label: 'Новая', tone: 'lime' },
  { value: 'taken', label: 'Взята в работу', tone: 'blue' },
  { value: 'contacted', label: 'Связались', tone: 'blue' },
  { value: 'deal', label: 'Стала сделкой', tone: 'violet' },
  { value: 'no_answer', label: 'Не дозвонились', tone: 'yellow' },
  { value: 'not_client', label: 'Не наш клиент', tone: 'red' },
];

export type LeadRow = {
  id: string;
  created_at: string;
  name: string;
  contact: string;
  company: string | null;
  message: string | null;
  channel: LeadChannel;
  status: LeadStatus;
  owner_id: string | null;
  owner_name: string | null;
  deal_id: string | null;
  source_kind: 'site_form' | 'site_brief' | 'manual';
};

// ---------- Тендеры ----------
export type TenderPlatform = 'b2b-center' | 'workspace' | 'other';
export type TenderStatus =
  | 'found' | 'studying' | 'preparing' | 'submitted' | 'waiting' | 'won' | 'not_participating' | 'lost';

export const TENDER_PLATFORMS: { value: TenderPlatform; label: string }[] = [
  { value: 'b2b-center', label: 'B2B-Center' },
  { value: 'workspace', label: 'Workspace' },
  { value: 'other', label: 'Другая площадка' },
];

export const TENDER_STATUSES: StatusOption<TenderStatus>[] = [
  { value: 'found', label: 'Нашли', tone: 'lime' },
  { value: 'studying', label: 'Изучаем', tone: 'blue' },
  { value: 'preparing', label: 'Готовим заявку', tone: 'blue' },
  { value: 'submitted', label: 'Подали', tone: 'violet' },
  { value: 'waiting', label: 'Ждём итог', tone: 'yellow' },
  { value: 'won', label: 'Выиграли', tone: 'lime' },
  { value: 'not_participating', label: 'Не участвуем', tone: 'neutral' },
  { value: 'lost', label: 'Проиграли', tone: 'red' },
];

export type TenderRow = {
  id: string;
  created_at: string;
  title: string;
  customer: string | null;
  platform: TenderPlatform;
  amount: number | null;
  deadline: string | null;
  status: TenderStatus;
  notes: string | null;
  owner_id: string | null;
  owner_name: string | null;
  deal_id: string | null;
};

// ---------- Холодная база ----------
export type ColdStatus =
  | 'untouched' | 'no_answer' | 'talked' | 'kp_sent' | 'interested' | 'refused' | 'call_later';

export const COLD_STATUSES: StatusOption<ColdStatus>[] = [
  { value: 'untouched', label: 'Не трогали', tone: 'neutral' },
  { value: 'no_answer', label: 'Звонили, нет ответа', tone: 'yellow' },
  { value: 'talked', label: 'Поговорили', tone: 'blue' },
  { value: 'kp_sent', label: 'Отправили КП', tone: 'violet' },
  { value: 'interested', label: 'Есть интерес', tone: 'lime' },
  { value: 'refused', label: 'Отказ', tone: 'red' },
  { value: 'call_later', label: 'Перезвонить позже', tone: 'yellow' },
];

export type ColdRow = {
  id: string;
  created_at: string;
  name: string;
  contact: string | null;
  region: string | null;
  notes: string | null;
  status: ColdStatus;
  next_contact_at: string | null;
  owner_id: string | null;
  owner_name: string | null;
  deal_id: string | null;
};

// ---------- Сделки ----------
export type DealStage =
  | 'negotiations' | 'spec' | 'kp_sent' | 'contract' | 'awaiting_payment' | 'paid' | 'on_hold' | 'refused';

export const DEAL_STAGES: StatusOption<DealStage>[] = [
  { value: 'negotiations', label: 'Переговоры', tone: 'lime' },
  { value: 'spec', label: 'Согласуем ТЗ', tone: 'blue' },
  { value: 'kp_sent', label: 'КП отправлено', tone: 'blue' },
  { value: 'contract', label: 'Договор', tone: 'violet' },
  { value: 'awaiting_payment', label: 'Ждём оплату', tone: 'yellow' },
  { value: 'paid', label: 'Оплачено', tone: 'lime' },
  { value: 'on_hold', label: 'Отложено', tone: 'neutral' },
  { value: 'refused', label: 'Отказ', tone: 'red' },
];

/** Порядок воронки: только живые этапы, без «Отложено» и «Отказ». */
export const DEAL_FUNNEL: DealStage[] = ['negotiations', 'spec', 'kp_sent', 'contract', 'awaiting_payment', 'paid'];

export type DealSource = 'lead' | 'tender' | 'cold' | 'manual';

export type DealRow = {
  id: string;
  created_at: string;
  title: string;
  company: string | null;
  contact: string | null;
  amount: number | null;
  stage: DealStage;
  refuse_reason: string | null;
  owner_id: string | null;
  owner_name: string | null;
  source: DealSource;
  source_id: string | null;
};

// ---------- Проекты ----------
export type ProjectStage = 'start' | 'design' | 'development' | 'review' | 'delivered';

export const PROJECT_STAGES: StatusOption<ProjectStage>[] = [
  { value: 'start', label: 'Старт', tone: 'lime' },
  { value: 'design', label: 'Дизайн', tone: 'blue' },
  { value: 'development', label: 'Разработка', tone: 'blue' },
  { value: 'review', label: 'Проверка', tone: 'violet' },
  { value: 'delivered', label: 'Сдан', tone: 'lime' },
];

export type ProjectStageRow = { id: string; project_id: string; name: string; due: string | null; done: boolean; position: number };
export type ProjectPaymentRow = { id: string; project_id: string; name: string; amount: number; paid: boolean; paid_at: string | null };

export type ProjectRow = {
  id: string;
  created_at: string;
  name: string;
  deal_id: string | null;
  stage: ProjectStage;
  deadline: string | null;
  amount: number | null;
};

export type ProjectWithDetails = ProjectRow & { stages: ProjectStageRow[]; payments: ProjectPaymentRow[] };

// ---------- История ----------
export type ActivityEntity = 'lead' | 'tender' | 'cold' | 'deal' | 'project';
export type ActivityRow = {
  id: string;
  created_at: string;
  user_id: string | null;
  user_name: string | null;
  entity: ActivityEntity;
  entity_id: string;
  action: string;
  detail: string | null;
};

// ---------- Форматирование ----------
export const money = (value: number | null | undefined) =>
  value === null || value === undefined ? '—' : `${Math.round(value).toLocaleString('ru-RU')} ₽`;

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

/** «6 ноября» для даты вида 2026-11-06; пустая строка, если даты нет. */
export function formatDate(value: string | null | undefined) {
  if (!value) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${Number(match[3])} ${month}` : value;
}

export function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

/** Дата в прошлом относительно сегодня (сравниваем календарные дни, не время). */
export function isPastDate(value: string | null | undefined, today = new Date()) {
  if (!value) return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return false;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return date.getTime() < now.getTime();
}

/** Сколько дней осталось до даты: отрицательное число означает просрочку. */
export function daysLeft(value: string | null | undefined, today = new Date()) {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((date.getTime() - now.getTime()) / 86400000);
}

export const statusOption = <T extends string>(options: StatusOption<T>[], value: T): StatusOption<T> =>
  options.find(option => option.value === value) ?? options[0]!;

export const channelLabel = (channel: LeadChannel) =>
  LEAD_CHANNELS.find(item => item.value === channel)?.label ?? 'Другое';

export const platformLabel = (platform: TenderPlatform) =>
  TENDER_PLATFORMS.find(item => item.value === platform)?.label ?? 'Другая площадка';

// ---------- Дашборд ----------
export type ChannelStat = { channel: LeadChannel; label: string; leads: number; deals: number; money: number };

/** Заявки, сделки и деньги по каждому каналу: сделка из заявки получает канал своей заявки. */
export function channelStats(leads: LeadRow[], deals: DealRow[]): ChannelStat[] {
  const leadChannel = new Map(leads.map(lead => [lead.id, lead.channel]));
  return LEAD_CHANNELS.map(({ value, label }) => {
    const own = leads.filter(lead => lead.channel === value);
    const ownDeals = deals.filter(deal => {
      if (deal.source !== 'lead' || !deal.source_id) return false;
      return leadChannel.get(deal.source_id) === value;
    });
    return {
      channel: value,
      label,
      leads: own.length,
      deals: ownDeals.length,
      money: ownDeals.filter(deal => deal.stage === 'paid').reduce((sum, deal) => sum + (deal.amount ?? 0), 0),
    };
  });
}

/** Компании, у которых наступила или прошла дата следующего касания. */
export function overdueContacts(cold: ColdRow[], today = new Date()) {
  return cold
    .filter(item => item.next_contact_at && isPastDate(item.next_contact_at, today) && item.status !== 'refused' && item.status !== 'interested')
    .sort((a, b) => (a.next_contact_at ?? '').localeCompare(b.next_contact_at ?? ''));
}

/** Тендеры с ближайшим сроком подачи, ещё не поданные и не закрытые. */
export function upcomingTenders(tenders: TenderRow[], today = new Date()) {
  return tenders
    .filter(item => item.deadline && ['found', 'studying', 'preparing'].includes(item.status))
    .sort((a, b) => (a.deadline ?? '').localeCompare(b.deadline ?? ''));
}

export const unownedLeads = (leads: LeadRow[]) => leads.filter(lead => !lead.owner_id && lead.status !== 'deal');

export const paidTotal = (deals: DealRow[]) => deals.filter(deal => deal.stage === 'paid').reduce((sum, deal) => sum + (deal.amount ?? 0), 0);
export const waitingTotal = (deals: DealRow[]) =>
  deals.filter(deal => deal.stage === 'contract' || deal.stage === 'awaiting_payment').reduce((sum, deal) => sum + (deal.amount ?? 0), 0);
