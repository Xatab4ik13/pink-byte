// Модель CRM Pink Byte: разделы, статусы и расчёты для дашборда.
// Модуль браузеробезопасный: никаких серверных переменных и импортов из базы.

export const adminSections = ['today', 'leads', 'tenders', 'cold', 'deals', 'clients', 'projects', 'finance', 'documents', 'settings'] as const;
export type AdminSection = (typeof adminSections)[number];

export const sectionLabels: Record<AdminSection, string> = {
  today: 'Дашборд',
  leads: 'Заявки',
  tenders: 'Тендеры',
  cold: 'Холодная база',
  deals: 'Сделки',
  clients: 'Клиенты',
  projects: 'Проекты',
  finance: 'Финансы',
  documents: 'Документы',
  settings: 'Настройки',
};

export const parseAdminSection = (value: unknown): AdminSection =>
  adminSections.find(section => section === value) ?? 'today';

export type Tone = 'lime' | 'neutral' | 'red' | 'blue' | 'violet' | 'yellow';
export type StatusOption<T extends string> = { value: T; label: string; tone: Tone };

// ---------- Заявки ----------
export type LeadStatus = 'new' | 'taken' | 'contacted' | 'deal' | 'no_answer' | 'not_client';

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
  status: LeadStatus;
  owner_id: string | null;
  owner_name: string | null;
  deal_id: string | null;
  source_kind: 'site_form' | 'site_brief' | 'manual';
  notes: string | null;
  next_step: string | null;
  next_step_at: string | null;
  client_id: string | null;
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
  link: string | null;
  next_step: string | null;
  next_step_at: string | null;
};

// ---------- Холодная база ----------
export type ColdStatus =
  | 'untouched' | 'no_answer' | 'talked' | 'kp_sent' | 'interested' | 'refused' | 'call_later' | 'not_fit' | 'do_not_call';

export const COLD_STATUSES: StatusOption<ColdStatus>[] = [
  { value: 'untouched', label: 'Не трогали', tone: 'neutral' },
  { value: 'no_answer', label: 'Звонили, нет ответа', tone: 'yellow' },
  { value: 'talked', label: 'Поговорили', tone: 'blue' },
  { value: 'kp_sent', label: 'Отправили КП', tone: 'violet' },
  { value: 'interested', label: 'Есть интерес', tone: 'lime' },
  { value: 'refused', label: 'Отказ', tone: 'red' },
  { value: 'call_later', label: 'Перезвонить позже', tone: 'yellow' },
  { value: 'not_fit', label: 'Не подходит', tone: 'neutral' },
  { value: 'do_not_call', label: 'Не звонить', tone: 'red' },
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
  next_step: string | null;
  client_id: string | null;
  phone: string | null;
  niche: string | null;
  segment: string | null;
  address: string | null;
  site: string | null;
  site_url: string | null;
  observation: string | null;
  question: string | null;
  call_result: string | null;
  app: string | null;
  launch: string | null;
  launch_type: string | null;
  check_reason: string | null;
  check_note: string | null;
  links: ColdLink[];
  list: string | null;
  batch: string | null;
};

export type ColdLink = { label: string; url: string };

/** Как в шаблоне базы отмечают своё приложение компании. */
export const COLD_APP_OPTIONS = ['Не найдено', 'Нет со слов компании', 'Есть приложение', 'Уточнить'];

// ---------- Сделки ----------
export type DealStage =
  | 'negotiations' | 'spec' | 'kp_sent' | 'contract'
  | 'awaiting_deposit' | 'deposit_received' | 'awaiting_balance' | 'paid'
  | 'on_hold' | 'refused';

export const DEAL_STAGES: StatusOption<DealStage>[] = [
  { value: 'negotiations', label: 'Переговоры', tone: 'lime' },
  { value: 'kp_sent', label: 'КП отправлено', tone: 'blue' },
  { value: 'spec', label: 'Согласуем ТЗ', tone: 'blue' },
  { value: 'contract', label: 'Договор', tone: 'violet' },
  { value: 'awaiting_deposit', label: 'Ждём предоплату', tone: 'yellow' },
  { value: 'deposit_received', label: 'Предоплата получена', tone: 'lime' },
  { value: 'awaiting_balance', label: 'Ждём остаток', tone: 'yellow' },
  { value: 'paid', label: 'Оплачено полностью', tone: 'lime' },
  { value: 'on_hold', label: 'Отложено', tone: 'neutral' },
  { value: 'refused', label: 'Отказ', tone: 'red' },
];

/** Порядок воронки: КП раньше ТЗ, затем договор и отдельные этапы предоплаты и остатка. */
export const DEAL_FUNNEL: DealStage[] = [
  'negotiations', 'kp_sent', 'spec', 'contract', 'awaiting_deposit', 'deposit_received', 'awaiting_balance', 'paid',
];

export type DealService = 'site' | 'shop' | 'app' | 'crm' | 'ads' | 'other';
export const DEAL_SERVICES: { value: DealService; label: string }[] = [
  { value: 'site', label: 'Сайт' },
  { value: 'shop', label: 'Интернет-магазин' },
  { value: 'app', label: 'Приложение' },
  { value: 'crm', label: 'CRM' },
  { value: 'ads', label: 'Реклама и продвижение' },
  { value: 'other', label: 'Другое' },
];
export const serviceLabel = (service: DealService | null) =>
  DEAL_SERVICES.find(item => item.value === service)?.label ?? 'Не указана';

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
  notes: string | null;
  next_step: string | null;
  next_step_at: string | null;
  service: DealService | null;
  client_id: string | null;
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

export type PaymentKind = 'deposit' | 'balance' | 'other';
export type DealPaymentRow = {
  id: string;
  created_at: string;
  deal_id: string | null;
  project_id: string | null;
  name: string;
  kind: PaymentKind;
  amount: number;
  paid: boolean;
  paid_at: string | null;
  due: string | null;
  due_on_delivery: boolean;
  position: number;
};
export type ProjectPaymentRow = DealPaymentRow;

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
export type ActivityEntity = 'lead' | 'tender' | 'cold' | 'deal' | 'project' | 'client';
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

export const platformLabel = (platform: TenderPlatform) =>
  TENDER_PLATFORMS.find(item => item.value === platform)?.label ?? 'Другая площадка';

// ---------- Платежи ----------
export const paymentsForDeal = (payments: DealPaymentRow[], dealId: string) =>
  payments.filter(payment => payment.deal_id === dealId).sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at));

/** Получено и ждём считаем по отметкам реальных платежей, а не по сумме и этапу сделки. */
export const paidTotal = (payments: DealPaymentRow[]) =>
  payments.filter(payment => payment.paid).reduce((sum, payment) => sum + payment.amount, 0);
export const waitingTotal = (payments: DealPaymentRow[]) =>
  payments.filter(payment => !payment.paid).reduce((sum, payment) => sum + payment.amount, 0);

/** После отметки платежа этап меняется автоматически, паузу и отказ не трогаем. */
export function stageAfterPayment(current: DealStage, payments: DealPaymentRow[]): DealStage {
  if (current === 'on_hold' || current === 'refused' || payments.length === 0) return current;
  if (payments.every(payment => payment.paid)) return 'paid';
  const deposit = payments.find(payment => payment.kind === 'deposit');
  if (deposit?.paid) return current === 'awaiting_balance' ? 'awaiting_balance' : 'deposit_received';
  if (!deposit && payments.some(payment => payment.paid)) return 'awaiting_balance';
  if (['awaiting_deposit', 'deposit_received', 'awaiting_balance', 'paid'].includes(current)) return 'awaiting_deposit';
  return current;
}

/** Нельзя вручную поставить получение денег, которых нет в графике. */
export function paymentStageAllowed(stage: DealStage, payments: DealPaymentRow[]) {
  if (stage === 'deposit_received' || stage === 'awaiting_balance') {
    return payments.some(payment => payment.kind === 'deposit' && payment.paid);
  }
  if (stage === 'paid') return payments.length > 0 && payments.every(payment => payment.paid);
  return true;
}

/** Наступившие платежи сделок. Остаток напоминает только после сдачи связанного проекта. */
export function dueDealPayments(
  payments: DealPaymentRow[], deals: DealRow[], projects: ProjectRow[], today = new Date(),
) {
  return payments.filter(payment => {
    if (payment.paid || !payment.deal_id) return false;
    const deal = deals.find(item => item.id === payment.deal_id);
    if (!deal || deal.stage === 'refused' || deal.stage === 'on_hold') return false;
    if (payment.due_on_delivery) {
      const project = payment.project_id
        ? projects.find(item => item.id === payment.project_id)
        : projects.find(item => item.deal_id === payment.deal_id);
      return project?.stage === 'delivered';
    }
    return isStepDue(payment.due, today);
  });
}

// ---------- Дашборд ----------
export type SourceStat = { source: DealSource; label: string; records: number | null; deals: number; money: number };

const SOURCE_LABELS: Record<DealSource, string> = {
  lead: 'Заявки', tender: 'Тендеры', cold: 'Холодная база', manual: 'Сделки вручную',
};

/** Сколько записей, сделок и денег дал каждый вход: заявки, тендеры, холодная база и сделки, заведённые вручную. */
export function sourceStats(
  records: { lead: number; tender: number; cold: number }, deals: DealRow[], payments: DealPaymentRow[],
): SourceStat[] {
  return (['lead', 'tender', 'cold', 'manual'] as const).map(source => {
    const own = deals.filter(deal => deal.source === source);
    const ids = new Set(own.map(deal => deal.id));
    return {
      source,
      label: SOURCE_LABELS[source],
      records: source === 'manual' ? null : records[source],
      deals: own.length,
      money: paidTotal(payments.filter(payment => payment.deal_id !== null && ids.has(payment.deal_id))),
    };
  });
}

const COLD_SILENT: ColdStatus[] = ['refused', 'interested', 'not_fit', 'do_not_call'];

/** Компании, у которых наступила или прошла дата следующего касания. */
export function overdueContacts(cold: ColdRow[], today = new Date()) {
  return cold
    .filter(item => item.next_contact_at && isPastDate(item.next_contact_at, today) && !COLD_SILENT.includes(item.status))
    .sort((a, b) => (a.next_contact_at ?? '').localeCompare(b.next_contact_at ?? ''));
}

/** Тендеры с ближайшим сроком подачи, ещё не поданные и не закрытые. */
export function upcomingTenders(tenders: TenderRow[], today = new Date()) {
  return tenders
    .filter(item => item.deadline && ['found', 'studying', 'preparing'].includes(item.status))
    .sort((a, b) => (a.deadline ?? '').localeCompare(b.deadline ?? ''));
}

export const unownedLeads = (leads: LeadRow[]) => leads.filter(lead => !lead.owner_id && lead.status !== 'deal');

// ---------- Следующий шаг ----------
/** Шаг пора делать: его дата сегодня или уже прошла. */
export function isStepDue(value: string | null | undefined, today = new Date()) {
  const left = daysLeft(value, today);
  return left !== null && left <= 0;
}

const LEAD_CLOSED: LeadStatus[] = ['deal', 'not_client'];
const TENDER_CLOSED: TenderStatus[] = ['won', 'not_participating', 'lost'];
const DEAL_CLOSED: DealStage[] = ['paid', 'refused'];

/** Заявки, тендеры и сделки, по которым сегодня или раньше назначен следующий шаг; закрытые записи не напоминают. */
export const dueLeadSteps = (leads: LeadRow[], today = new Date()) =>
  leads.filter(item => isStepDue(item.next_step_at, today) && !LEAD_CLOSED.includes(item.status));
export const dueTenderSteps = (tenders: TenderRow[], today = new Date()) =>
  tenders.filter(item => isStepDue(item.next_step_at, today) && !TENDER_CLOSED.includes(item.status));
export const dueDealSteps = (deals: DealRow[], today = new Date()) =>
  deals.filter(item => isStepDue(item.next_step_at, today) && !DEAL_CLOSED.includes(item.stage));

// ---------- Карточка записи ----------
export type CardField = {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'date' | 'select' | 'url';
  options?: { value: string; label: string }[];
  required?: boolean;
  wide?: boolean;
  /** Поля группы step показываются в блоке «Следующий шаг». */
  group?: 'step';
};
export type CardPatch = Record<string, string | number | null>;

export const cardValues = (record: object, fields: CardField[]): Record<string, string> => {
  const source = record as Record<string, unknown>;
  return Object.fromEntries(fields.map(field => {
    const value = source[field.key];
    return [field.key, value === null || value === undefined ? '' : String(value)];
  }));
};

/** Что изменилось в карточке: пустое поле становится null, сумма числом; обязательное поле нельзя очистить. */
export function cardPatch(fields: CardField[], saved: Record<string, string>, draft: Record<string, string>):
  { patch: CardPatch; labels: string[] } | { error: string } {
  const patch: CardPatch = {};
  const labels: string[] = [];
  for (const field of fields) {
    const next = (draft[field.key] ?? '').trim();
    if (next === (saved[field.key] ?? '').trim()) continue;
    if (field.required && !next) return { error: `Заполните поле «${field.label}».` };
    if (field.type === 'number') {
      const amount = Number(next.replace(/\s/g, '').replace(',', '.'));
      if (next && !Number.isFinite(amount)) return { error: `В поле «${field.label}» должно быть число.` };
      patch[field.key] = next ? amount : null;
    } else {
      patch[field.key] = next || null;
    }
    labels.push(field.label);
  }
  return { patch, labels };
}

// ---------- Услуги ----------
export type ServiceStat = { service: DealService | null; label: string; deals: number; money: number };

/** Сделки и полученные деньги по каждой услуге; сделки без услуги идут отдельной строкой, пустые строки не показываем. */
export function serviceStats(deals: DealRow[], payments: DealPaymentRow[]): ServiceStat[] {
  const keys: (DealService | null)[] = [...DEAL_SERVICES.map(item => item.value), null];
  return keys.map(service => {
    const own = deals.filter(deal => (deal.service ?? null) === service);
    const ids = new Set(own.map(deal => deal.id));
    return {
      service,
      label: serviceLabel(service),
      deals: own.length,
      money: paidTotal(payments.filter(payment => payment.deal_id !== null && ids.has(payment.deal_id))),
    };
  }).filter(item => item.deals > 0);
}

export type FileRow = { id: string; created_at: string; name: string; path: string; size: number; uploaded_name: string | null };
export const MAX_CRM_FILE_BYTES = 25 * 1024 * 1024;
export const fileSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} МБ` : `${Math.max(1, Math.round(bytes / 1024))} КБ`;

// ---------- Клиенты ----------
export type ClientStatus = 'active' | 'paused' | 'archived';

export const CLIENT_STATUSES: StatusOption<ClientStatus>[] = [
  { value: 'active', label: 'В работе', tone: 'lime' },
  { value: 'paused', label: 'На паузе', tone: 'yellow' },
  { value: 'archived', label: 'Архив', tone: 'neutral' },
];

export type ClientRow = {
  id: string;
  created_at: string;
  name: string;
  contact_person: string | null;
  position: string | null;
  phone: string | null;
  email: string | null;
  messenger: string | null;
  site: string | null;
  legal_name: string | null;
  inn: string | null;
  address: string | null;
  niche: string | null;
  notes: string | null;
  status: ClientStatus;
  owner_id: string | null;
  owner_name: string | null;
};

/** С чем приходит запись, из которой заводим клиента. */
export type ClientSeed = {
  name: string;
  phone?: string | null;
  email?: string | null;
  messenger?: string | null;
  contact_person?: string | null;
  site?: string | null;
  address?: string | null;
  niche?: string | null;
};

/** Последние 10 цифр телефона: так +7, 8 и разные скобки сравниваются одинаково. Пусто, если это не телефон. */
export function phoneKey(text: string | null | undefined) {
  const digits = (text ?? '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 12 ? digits.slice(-10) : '';
}

export const emailKey = (text: string | null | undefined) =>
  /[^\s@,;<>()]+@[^\s@,;<>()]+\.[^\s@,;<>()]+/.exec(text ?? '')?.[0]?.toLowerCase() ?? '';

/** Раскладывает одно поле «Контакт» на почту, телефон или мессенджер. */
export function contactParts(contact: string | null | undefined): { phone: string | null; email: string | null; messenger: string | null } {
  const text = (contact ?? '').trim();
  if (!text) return { phone: null, email: null, messenger: null };
  const email = emailKey(text);
  if (email) return { phone: null, email, messenger: null };
  if (phoneKey(text)) return { phone: text, email: null, messenger: null };
  return { phone: null, email: null, messenger: text };
}

/**
 * Ищет уже заведённого клиента, чтобы не плодить дубли: по телефону или почте,
 * а если у записи нет ни того ни другого, по точному названию.
 */
export function findClient<T extends Pick<ClientRow, 'name' | 'phone' | 'email'>>(clients: T[], seed: ClientSeed): T | null {
  const phone = phoneKey(seed.phone);
  const email = emailKey(seed.email);
  if (phone || email) {
    return clients.find(client =>
      (phone && phoneKey(client.phone) === phone) || (email && emailKey(client.email) === email)) ?? null;
  }
  const name = seed.name.trim().toLowerCase();
  return name ? clients.find(client => client.name.trim().toLowerCase() === name) ?? null : null;
}

/** Заявка относится к клиенту, если её привязали или у неё тот же телефон или почта. */
export function leadBelongsToClient(client: ClientRow, lead: LeadRow) {
  if (lead.client_id) return lead.client_id === client.id;
  const parts = contactParts(lead.contact);
  if (!parts.phone && !parts.email) return false;
  return findClient([client], { name: lead.name, phone: parts.phone, email: parts.email }) !== null;
}

export const ENTITY_LABELS: Record<ActivityEntity, string> = {
  lead: 'Заявка', tender: 'Тендер', cold: 'Холодная база', deal: 'Сделка', project: 'Проект', client: 'Клиент',
};

/** Дата из поля ввода готова к сохранению: пока год набирают с клавиатуры, поле отдаёт 0002, 0020, 0202. */
export const isCompleteDateInput = (value: string) => value === '' || value >= '2000-01-01';
