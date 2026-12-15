import { useCallback, useEffect, useState } from 'react';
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

/** Обновляет данные при монтировании, по таймеру и когда вкладка снова видна. */
function usePolled<T>(fetcher: () => Promise<T>, intervalMs = POLL_MS) {
  const [data, setData] = useState<T | null>(null);
  const load = useCallback(async () => {
    const next = await fetcher();
    setData(next);
  }, [fetcher]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load();
    }, intervalMs);
    const onChange = () => { void load(); };
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(CHANGE_EVENT, onChange);
    };
  }, [load, intervalMs]);

  return { data, reload: load };
}

const LEAD_COLUMNS = 'id, created_at, name, contact, company, message, status, owner_id, owner_name, deal_id, source_kind, notes, next_step, next_step_at, client_id';
const TENDER_COLUMNS = 'id, created_at, title, customer, platform, amount, deadline, status, notes, owner_id, owner_name, deal_id, link, next_step, next_step_at';
const COLD_COLUMNS = 'id, created_at, name, contact, region, notes, status, next_contact_at, owner_id, owner_name, deal_id, next_step, client_id, phone, niche, segment, address, site, site_url, observation, question, call_result, app, launch, launch_type, check_reason, check_note, links, list, batch';
const CLIENT_COLUMNS = 'id, created_at, name, contact_person, position, phone, email, messenger, site, legal_name, inn, address, niche, notes, status, owner_id, owner_name';
const DEAL_COLUMNS = 'id, created_at, title, company, contact, amount, stage, refuse_reason, owner_id, owner_name, source, source_id, notes, next_step, next_step_at, service, client_id';
const PROJECT_COLUMNS = 'id, created_at, name, deal_id, stage, deadline, amount';

export function useLeads() {
  const fetcher = useCallback(async () => {
    const { data } = await supabase.from('crm_leads').select(LEAD_COLUMNS).order('created_at', { ascending: false }).limit(300);
    return (data ?? []) as LeadRow[];
  }, []);
  return usePolled(fetcher);
}

export function useTenders() {
  const fetcher = useCallback(async () => {
    const { data } = await supabase.from('crm_tenders').select(TENDER_COLUMNS).order('deadline', { ascending: true, nullsFirst: false }).order('created_at', { ascending: false }).limit(300);
    return (data ?? []) as TenderRow[];
  }, []);
  return usePolled(fetcher);
}

export function useCold() {
  const fetcher = useCallback(async () => {
    const { data } = await supabase.from('crm_cold_companies').select(COLD_COLUMNS).order('next_contact_at', { ascending: true, nullsFirst: false }).order('created_at', { ascending: false }).order('id', { ascending: true }).limit(1000);
    return (data ?? []) as unknown as ColdRow[];
  }, []);
  return usePolled(fetcher);
}

export function useClients() {
  const fetcher = useCallback(async () => {
    const { data } = await supabase.from('crm_clients').select(CLIENT_COLUMNS).order('created_at', { ascending: false }).limit(1000);
    return (data ?? []) as ClientRow[];
  }, []);
  return usePolled(fetcher);
}

export function useDeals() {
  const fetcher = useCallback(async () => {
    const { data } = await supabase.from('crm_deals').select(DEAL_COLUMNS).order('created_at', { ascending: false }).limit(300);
    return (data ?? []) as DealRow[];
  }, []);
  return usePolled(fetcher);
}

export function usePayments() {
  const fetcher = useCallback(async () => {
    const { data } = await supabase.from('crm_deal_payments').select('*')
      .order('position', { ascending: true }).order('created_at', { ascending: true }).limit(2000);
    return (data ?? []) as DealPaymentRow[];
  }, []);
  return usePolled(fetcher);
}

export function useProjects() {
  const fetcher = useCallback(async () => {
    const [projects, stages, payments] = await Promise.all([
      supabase.from('crm_projects').select(PROJECT_COLUMNS).order('created_at', { ascending: false }).limit(200),
      supabase.from('crm_project_stages').select('id, project_id, name, due, done, position').order('position', { ascending: true }),
      supabase.from('crm_deal_payments').select('*').order('position', { ascending: true }),
    ]);
    const list = (projects.data ?? []) as ProjectRow[];
    const stageRows = (stages.data ?? []) as ProjectStageRow[];
    const paymentRows = (payments.data ?? []) as DealPaymentRow[];
    return list.map(project => ({
      ...project,
      stages: stageRows.filter(stage => stage.project_id === project.id),
      payments: paymentRows.filter(payment => payment.project_id === project.id),
    })) as ProjectWithDetails[];
  }, []);
  return usePolled(fetcher);
}

export function useExpenses() {
  const fetcher = useCallback(async () => {
    const { data } = await supabase.from('crm_expenses')
      .select('id, created_at, spent_on, name, category, amount, note, created_name')
      .order('spent_on', { ascending: false }).order('id', { ascending: true }).limit(2000);
    return (data ?? []) as ExpenseRow[];
  }, []);
  return usePolled(fetcher);
}

/** Шаблоны и все файлы клиентов, их сделок и проектов для раздела «Документы». */
export function useDocuments() {
  const fetcher = useCallback(async () => {
    const { data } = await supabase.from('crm_files')
      .select('id, created_at, entity, entity_id, name, path, size, uploaded_name, category')
      .in('entity', ['template', 'client', 'deal', 'project'])
      .order('created_at', { ascending: false }).order('id', { ascending: true }).limit(1000);
    return (data ?? []) as DocumentRow[];
  }, []);
  return usePolled(fetcher);
}

export function useActivities() {
  const fetcher = useCallback(async () => {
    const { data } = await supabase.from('crm_activities')
      .select('id, created_at, user_id, user_name, entity, entity_id, action, detail')
      .order('created_at', { ascending: false }).limit(30);
    return (data ?? []) as ActivityRow[];
  }, []);
  return usePolled(fetcher);
}

/** Записывает, кто и когда поменял статус или взял запись в работу. */
export async function logActivity(
  user: { id: string; name: string },
  entity: ActivityEntity,
  entityId: string,
  action: string,
  detail: string | null = null,
) {
  await supabase.from('crm_activities').insert({
    user_id: user.id,
    user_name: user.name,
    entity,
    entity_id: entityId,
    action,
    detail,
  });
  announceCrmChange();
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
    const { data } = await scoped.order('created_at', { ascending: false }).limit(200);
    return (data ?? []) as ActivityRow[];
  }, [entity, id, related]);
  return usePolled(fetcher);
}

/** Файлы, прикреплённые к одной записи. */
export function useRecordFiles(entity: ActivityEntity, id: string | null) {
  const fetcher = useCallback(async () => {
    if (!id) return [] as FileRow[];
    const { data } = await supabase.from('crm_files')
      .select('id, created_at, name, path, size, uploaded_name')
      .eq('entity', entity).eq('entity_id', id)
      .order('created_at', { ascending: false });
    return (data ?? []) as FileRow[];
  }, [entity, id]);
  return usePolled(fetcher, 120000);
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
