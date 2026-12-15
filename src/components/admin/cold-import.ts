// Разбор файла холодной базы по шаблону студии: листы с точками, заголовки не в первой строке,
// ссылки спрятаны в ячейках. Модуль чистый: получает строки листа и функцию, отдающую ссылку ячейки.
import { formatDate, phoneKey, type ColdLink, type ColdStatus } from './crm-model';

export type SheetInput = {
  name: string;
  rows: unknown[][];
  /** Ссылка, спрятанная в ячейке (строка и колонка считаются с нуля), или null. */
  link: (row: number, column: number) => string | null;
};

export type ColdImportRow = {
  name: string;
  contact: string | null;
  region: string | null;
  notes: string | null;
  status: ColdStatus;
  next_contact_at: string | null;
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

type TextKey = 'name' | 'contact' | 'region' | 'notes' | 'phone' | 'niche' | 'segment' | 'address' | 'site'
  | 'observation' | 'question' | 'call_result' | 'app' | 'launch_type' | 'check_reason' | 'check_note';
type ColumnKey = TextKey | 'launch' | 'status' | 'callback' | 'link';

const EXACT: Record<string, ColumnKey> = {
  'организация': 'name', 'название': 'name', 'наименование': 'name', 'компания': 'name', 'name': 'name', 'company': 'name',
  'телефон': 'phone', 'phone': 'phone',
  'контакт': 'contact', 'контакты': 'contact', 'email': 'contact', 'почта': 'contact',
  'регион': 'region', 'город': 'region', 'region': 'region', 'city': 'region',
  'заметки': 'notes', 'примечание': 'notes', 'комментарий': 'notes', 'notes': 'notes', 'note': 'notes',
  'направление': 'niche', 'сегмент': 'segment', 'сайт': 'site',
  'что видно клиенту': 'observation', 'вопрос для разговора': 'question',
  'статус': 'status', 'перезвонить': 'callback', 'итог разговора': 'call_result',
  'своё приложение': 'app', 'свое приложение': 'app',
  'тип запуска': 'launch_type', 'оценка даты': 'check_reason', 'что уточнить': 'check_reason',
  'как проверяли открытие': 'check_note',
  'источник': 'link', 'яндекс карты': 'link', '2гис': 'link', 'ещё': 'link', 'еще': 'link',
};

/** Какому полю соответствует заголовок колонки; «Запуск • 2026» и «Адрес в Петербурге» узнаём по началу. */
export function columnKey(header: unknown): ColumnKey | null {
  const text = typeof header === 'string' ? header.trim().toLowerCase() : '';
  if (!text) return null;
  if (text.startsWith('запуск') || text.startsWith('ориентир')) return 'launch';
  if (text.startsWith('адрес')) return 'address';
  return EXACT[text] ?? null;
}

const STATUS_MAP: Record<string, ColdStatus> = {
  'новый': 'untouched', 'не трогали': 'untouched',
  'нет ответа': 'no_answer', 'звонили, нет ответа': 'no_answer',
  'перезвонить': 'call_later', 'перезвонить позже': 'call_later',
  'поговорили': 'talked',
  'отправлено кп': 'kp_sent', 'отправили кп': 'kp_sent',
  // Встреча и договор живут в сделке, в базе это «Есть интерес».
  'есть интерес': 'interested', 'встреча': 'interested', 'договор': 'interested',
  'отказ': 'refused', 'не подходит': 'not_fit', 'не звонить': 'do_not_call',
};

export const coldStatusFromFile = (value: unknown): ColdStatus =>
  STATUS_MAP[typeof value === 'string' ? value.trim().toLowerCase() : ''] ?? 'untouched';

const pad = (value: number) => String(value).padStart(2, '0');

/** Дата из ячейки Excel в виде 2026-12-11: число дней Excel, объект даты, «11.12.2026» или готовая ISO-строка. */
export function excelDate(value: unknown): string | null {
  if (typeof value === 'number' && Number.isFinite(value) && value > 20000 && value < 80000) {
    const date = new Date(Math.round((value - 25569) * 86400000));
    return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
  }
  if (typeof value === 'string') {
    const text = value.trim();
    const ru = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text);
    if (ru) return `${ru[3]}-${pad(Number(ru[2]))}-${pad(Number(ru[1]))}`;
    if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10);
  }
  return null;
}

const text = (value: unknown) => {
  if (typeof value === 'string') return value.trim() || null;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return null;
};

const looksLikeUrl = (value: string) => /^(https?:\/\/)?[a-z0-9а-яё-]+(\.[a-z0-9а-яё-]+)+(\/\S*)?$/i.test(value);
const withScheme = (value: string) => (/^https?:\/\//i.test(value) ? value : `https://${value}`);

/** Разбирает один лист. Возвращает пустой список, если на листе нет колонки с названием компании. */
export function parseColdSheet(sheet: SheetInput, fallbackBatch: string | null = null): ColdImportRow[] {
  const headerIndex = sheet.rows.slice(0, 20).findIndex(row => (row ?? []).some(cell => columnKey(cell) === 'name'));
  if (headerIndex < 0) return [];
  const header = sheet.rows[headerIndex] ?? [];
  const columns = header.map((cell, index) => ({ index, key: columnKey(cell), title: typeof cell === 'string' ? cell.trim() : '' }));

  // Над заголовками шаблон хранит город («Санкт-Петербург / Новые точки») и период поиска.
  const above = sheet.rows.slice(0, headerIndex).flat().filter((cell): cell is string => typeof cell === 'string');
  const titleCell = above.find(cell => cell.includes(' / '));
  const sheetRegion = titleCell ? titleCell.split('/')[0]?.trim() || null : null;
  const period = above.find(cell => /\d{2}\.\d{2}.*\d{4}/.test(cell))?.trim() ?? null;
  const batch = [sheetRegion, period].filter(Boolean).join(' · ') || fallbackBatch;

  const result: ColdImportRow[] = [];
  sheet.rows.slice(headerIndex + 1).forEach((row, offset) => {
    const rowIndex = headerIndex + 1 + offset;
    const cells = row ?? [];
    const item: ColdImportRow = {
      name: '', contact: null, region: sheetRegion, notes: null, status: 'untouched', next_contact_at: null,
      phone: null, niche: null, segment: null, address: null, site: null, site_url: null, observation: null,
      question: null, call_result: null, app: null, launch: null, launch_type: null, check_reason: null,
      check_note: null, links: [], list: sheet.name, batch,
    };
    for (const column of columns) {
      const value = cells[column.index];
      const url = sheet.link(rowIndex, column.index);
      if (!column.key) continue;
      if (column.key === 'link') {
        const label = text(value);
        if (url) item.links.push({ label: /источник|ещё|еще/i.test(column.title) && label ? label : column.title, url });
      } else if (column.key === 'status') {
        item.status = coldStatusFromFile(value);
      } else if (column.key === 'callback') {
        item.next_contact_at = excelDate(value);
      } else if (column.key === 'launch') {
        const date = excelDate(value);
        item.launch = date ? formatDate(date) : text(value);
      } else if (column.key === 'name') {
        item.name = text(value) ?? '';
      } else {
        const next = text(value);
        if (next) item[column.key] = next;
        if (column.key === 'site') item.site_url = url ?? (next && looksLikeUrl(next) ? withScheme(next) : null);
      }
    }
    if (item.name) result.push(item);
  });
  return result;
}

export const parseColdWorkbook = (sheets: SheetInput[], fallbackBatch: string | null = null) =>
  sheets.flatMap(sheet => parseColdSheet(sheet, fallbackBatch));

/** Ключ компании для поиска повторов: название и телефон. */
export const coldKey = (row: { name: string; phone: string | null }) =>
  `${row.name.trim().toLowerCase()}|${phoneKey(row.phone)}`;

/** Убирает компании, которые уже есть в базе или повторяются в самом файле. */
export function withoutDuplicates(rows: ColdImportRow[], existing: { name: string; phone: string | null }[]) {
  const seen = new Set(existing.map(coldKey));
  const fresh: ColdImportRow[] = [];
  for (const row of rows) {
    const key = coldKey(row);
    if (seen.has(key)) continue;
    seen.add(key);
    fresh.push(row);
  }
  return { fresh, skipped: rows.length - fresh.length };
}
