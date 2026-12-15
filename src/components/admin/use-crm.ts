import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import type { CardFocus } from './crm-actions';
import { supabase } from '@/integrations/supabase/client';
import type {
  ActivityEntity, ActivityRow, ClientRow, ColdRow, DealPaymentRow, DealRow, FileRow, LeadRow, ProjectRow,
  ProjectStageRow, ProjectWithDetails, TenderRow,
} from './crm-model';
import type { ExpenseRow } from './finance-model';
import type { DocumentRow } from './documents-model';

const POLL_MS = 30000;
const CHANGE_EVENT = 'crm:changed';

/** Сообщает всем разделам, что данные поменялись: они перечитывают их сразу, не дожидаясь таймера. */
export const announceCrmChange = () => { window.dispatchEvent(new Event(CHANGE_EVENT)); };

type Store = {
  data: unknown;
  json: string;
  fetcher: () => Promise<unknown>;
  listeners: Set<() => void>;
  inflight: Promise<void> | null;
  dirty: boolean;
  timer: number;
};

// Один набор данных на ресурс: все разделы смонтированы одновременно, и без общего
// хранилища каждый из них сам ходил бы в базу и перерисовывался на каждый ответ.
const stores = new Map<string, Store>();
let listening = false;

function refresh(key: string): Promise<void> {
  const store = stores.get(key);
  if (!store) return Promise.resolve();
  if (store.inflight) {
    // Изменение пришло во время чтения: перечитываем ещё раз, чтобы не показать старое.
    store.dirty = true;
    return store.inflight;
  }
  store.inflight = (async () => {
    try {
      do {
        store.dirty = false;
        let next: unknown;
        // Сбой сети не должен очищать экран: оставляем прежние данные до следующей попытки.
        try { next = await store.fetcher(); } catch { continue; }
        const json = JSON.stringify(next);
        if (json === store.json) continue;
        store.json = json;
        store.data = next;
        store.listeners.forEach(notify => notify());
      } while (store.dirty);
    } finally {
      store.inflight = null;
    }
  })();
  return store.inflight;
}

function subscribeStore(key: string, fetcher: () => Promise<unknown>, intervalMs: number, notify: () => void) {
  if (!listening) {
    listening = true;
    window.addEventListener(CHANGE_EVENT, () => { stores.forEach((_, name) => { void refresh(name); }); });
  }
  let store = stores.get(key);
  if (!store) {
    store = { data: null, json: '', fetcher, listeners: new Set(), inflight: null, dirty: false, timer: 0 };
    store.timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh(key);
    }, intervalMs);
    stores.set(key, store);
    void refresh(key);
  }
  store.fetcher = fetcher;
  store.listeners.add(notify);
  const current = store;
  return () => {
    current.listeners.delete(notify);
    if (current.listeners.size > 0 || stores.get(key) !== current) return;
    window.clearInterval(current.timer);
    stores.delete(key);
  };
}

/** Общие данные ресурса: читаются один раз на всех, обновляются по таймеру и после изменений. */
function usePolled<T>(key: string, fetcher: () => Promise<T>, intervalMs = POLL_MS) {
  const subscribe = useCallback(
    (notify: () => void) => subscribeStore(key, fetcher, intervalMs, notify),
    [key, fetcher, intervalMs],
  );
  const data = useSyncExternalStore(
    subscribe,
    () => (stores.get(key)?.data ?? null) as T | null,
    () => null,
  );
  const reload = useCallback(() => refresh(key), [key]);
  return { data, reload };
}

type QueryResult = { data: unknown; error: unknown };

/** Строки ответа; ошибку бросает, чтобы список не подменялся пустым. */
function rows<T>(result: QueryResult): T[] {
  if (result.error) throw result.error;
  return (result.data ?? []) as T[];
}

const PAGE_SIZE = 1000;

/** Читает таблицу целиком страницами: один ответ базы не длиннее тысячи строк. */
export async function fetchAllRows<T>(page: (from: number, to: number) => PromiseLike<QueryResult>): Promise<T[]> {
  const all: T[] = [];
  for (let from = 0; from < 50 * PAGE_SIZE; from += PAGE_SIZE) {
    const part = rows<T>(await page(from, from + PAGE_SIZE - 1));
    all.push(...part);
    if (part.length < PAGE_SIZE) break;
  }
  return all;
}

const LEAD_COLUMNS = 'id, created_at, name, contact, company, message, status, owner_id, owner_name, deal_id, source_kind, notes, next_step, next_step_at, client_id';
const TENDER_COLUMNS = 'id, created_at, title, customer, platform, amount, deadline, status, notes, owner_id, owner_name, deal_id, link, next_step, next_step_at';
const COLD_COLUMNS = 'id, created_at, name, contact, region, notes, status, next_contact_at, owner_id, owner_name, deal_id, next_step, client_id, phone, niche, segment, address, site, site_url, observation, question, call_result, app, launch, launch_type, check_reason, check_note, links, list, batch';
const CLIENT_COLUMNS = 'id, created_at, name, contact_person, position, phone, email, messenger, site, legal_name, inn, address, niche, notes, status, owner_id, owner_name';
const DEAL_COLUMNS = 'id, created_at, title, company, contact, amount, stage, refuse_reason, owner_id, owner_name, source, source_id, notes, next_step, next_step_at, service, client_id';
const PROJECT_COLUMNS = 'id, created_at, name, deal_id, stage, deadline, amount';

export function useLeads() {
  const fetcher = useCallback(async () => {
    return rows<LeadRow>(await supabase.from('crm_leads').select(LEAD_COLUMNS).order('created_at', { ascending: false }).limit(300));
  }, []);
  return usePolled('leads', fetcher);
}

export function useTenders() {
  const fetcher = useCallback(async () => {
    return rows<TenderRow>(await supabase.from('crm_tenders').select(TENDER_COLUMNS).order('deadline', { ascending: true, nullsFirst: false }).order('created_at', { ascending: false }).limit(300));
  }, []);
  return usePolled('tenders', fetcher);
}

export function useCold() {
  const fetcher = useCallback(async () => {
    return fetchAllRows<ColdRow>((from, to) => supabase.from('crm_cold_companies').select(COLD_COLUMNS)
      .order('next_contact_at', { ascending: true, nullsFirst: false }).order('created_at', { ascending: false }).order('id', { ascending: true })
      .range(from, to));
  }, []);
  return usePolled('cold', fetcher);
}

export function useClients() {
  const fetcher = useCallback(async () => {
    return fetchAllRows<ClientRow>((from, to) => supabase.from('crm_clients').select(CLIENT_COLUMNS)
      .order('created_at', { ascending: false }).order('id', { ascending: true }).range(from, to));
  }, []);
  return usePolled('clients', fetcher);
}

export function useDeals() {
  const fetcher = useCallback(async () => {
    return rows<DealRow>(await supabase.from('crm_deals').select(DEAL_COLUMNS).order('created_at', { ascending: false }).limit(300));
  }, []);
  return usePolled('deals', fetcher);
}

export function usePayments() {
  const fetcher = useCallback(async () => {
    return rows<DealPaymentRow>(await supabase.from('crm_deal_payments').select('*')
      .order('position', { ascending: true }).order('created_at', { ascending: true }).limit(2000));
  }, []);
  return usePolled('payments', fetcher);
}

export function useProjects() {
  const fetcher = useCallback(async () => {
    const [projects, stages, payments] = await Promise.all([
      supabase.from('crm_projects').select(PROJECT_COLUMNS).order('created_at', { ascending: false }).limit(200),
      supabase.from('crm_project_stages').select('id, project_id, name, due, done, position').order('position', { ascending: true }),
      supabase.from('crm_deal_payments').select('*').order('position', { ascending: true }),
    ]);
    const list = rows<ProjectRow>(projects);
    const stageRows = rows<ProjectStageRow>(stages);
    const paymentRows = rows<DealPaymentRow>(payments);
    return list.map(project => ({
      ...project,
      stages: stageRows.filter(stage => stage.project_id === project.id),
      payments: paymentRows.filter(payment => payment.project_id === project.id),
    })) as ProjectWithDetails[];
  }, []);
  return usePolled('projects', fetcher);
}

export function useExpenses() {
  const fetcher = useCallback(async () => {
    return rows<ExpenseRow>(await supabase.from('crm_expenses')
      .select('id, created_at, spent_on, name, category, amount, note, created_name')
      .order('spent_on', { ascending: false }).order('id', { ascending: true }).limit(2000));
  }, []);
  return usePolled('expenses', fetcher);
}

/** Шаблоны и все файлы клиентов, их сделок и проектов для раздела «Документы». */
export function useDocuments() {
  const fetcher = useCallback(async () => {
    return rows<DocumentRow>(await supabase.from('crm_files')
      .select('id, created_at, entity, entity_id, name, path, size, uploaded_name, category')
      .in('entity', ['template', 'client', 'deal', 'project'])
      .order('created_at', { ascending: false }).order('id', { ascending: true }).limit(1000));
  }, []);
  return usePolled('documents', fetcher);
}

export function useActivities() {
  const fetcher = useCallback(async () => {
    return rows<ActivityRow>(await supabase.from('crm_activities')
      .select('id, created_at, user_id, user_name, entity, entity_id, action, detail')
      .order('created_at', { ascending: false }).limit(30));
  }, []);
  return usePolled('activities', fetcher);
}

/** Записывает, кто и когда поменял статус или взял запись в работу. */
export async function logActivity(
  user: { id: string; name: string },
  entity: ActivityEntity,
  entityId: string,
  action: string,
  detail: string | null = null,
) {
  // Саму запись вызывающий код уже изменил: списки обновляем сразу, не дожидаясь строки истории.
  announceCrmChange();
  await supabase.from('crm_activities').insert({
    user_id: user.id,
    user_name: user.name,
    entity,
    entity_id: entityId,
    action,
    detail,
  });
  stores.forEach((_, key) => { if (key.startsWith('activities')) void refresh(key); });
}

/** Комментарии и история одной записи, новые сверху. */
export function useRecordActivities(entity: ActivityEntity, id: string | null, relatedIds: string[] = []) {
  // Карточка клиента показывает общую историю: свою и всех его заявок, сделок и проектов.
  const related = relatedIds.join(',');
  const fetcher = useCallback(async () => {
    if (!id) return [] as ActivityRow[];
    const query = supabase.from('crm_activities')
      .select('id, created_at, user_id, user_name, entity, entity_id, action, detail');
    const scoped = related
      ? query.in('entity_id', [id, ...related.split(',')])
      : query.eq('entity', entity).eq('entity_id', id);
    return rows<ActivityRow>(await scoped.order('created_at', { ascending: false }).limit(200));
  }, [entity, id, related]);
  return usePolled(`activities:${entity}:${id ?? ''}:${related}`, fetcher);
}

/** Файлы, прикреплённые к одной записи. */
export function useRecordFiles(entity: ActivityEntity, id: string | null) {
  const fetcher = useCallback(async () => {
    if (!id) return [] as FileRow[];
    return rows<FileRow>(await supabase.from('crm_files')
      .select('id, created_at, name, path, size, uploaded_name')
      .eq('entity', entity).eq('entity_id', id)
      .order('created_at', { ascending: false }));
  }, [entity, id]);
  return usePolled(`files:${entity}:${id ?? ''}`, fetcher, 120000);
}

/** Какая карточка открыта в разделе; дашборд и колокольчик открывают её через focus. */
export function useOpenCard(entity: ActivityEntity, focus: CardFocus | null, onFocusDone: () => void) {
  const [openId, setOpenId] = useState<string | null>(null);
  useEffect(() => {
    if (focus?.entity !== entity) return;
    setOpenId(focus.id);
    onFocusDone();
  }, [entity, focus, onFocusDone]);
  return [openId, setOpenId] as const;
}
