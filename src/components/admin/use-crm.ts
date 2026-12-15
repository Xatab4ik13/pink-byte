import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type {
  ActivityEntity, ActivityRow, ColdRow, DealRow, LeadRow, ProjectPaymentRow, ProjectRow,
  ProjectStageRow, ProjectWithDetails, TenderRow,
} from './crm-model';

const POLL_MS = 30000;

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
    return () => window.clearInterval(timer);
  }, [load, intervalMs]);

  return { data, reload: load };
}

const LEAD_COLUMNS = 'id, created_at, name, contact, company, message, channel, status, owner_id, owner_name, deal_id, source_kind';
const TENDER_COLUMNS = 'id, created_at, title, customer, platform, amount, deadline, status, notes, owner_id, owner_name, deal_id';
const COLD_COLUMNS = 'id, created_at, name, contact, region, notes, status, next_contact_at, owner_id, owner_name, deal_id';
const DEAL_COLUMNS = 'id, created_at, title, company, contact, amount, stage, refuse_reason, owner_id, owner_name, source, source_id';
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
    const { data } = await supabase.from('crm_cold_companies').select(COLD_COLUMNS).order('next_contact_at', { ascending: true, nullsFirst: false }).order('created_at', { ascending: false }).limit(500);
    return (data ?? []) as ColdRow[];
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

export function useProjects() {
  const fetcher = useCallback(async () => {
    const [projects, stages, payments] = await Promise.all([
      supabase.from('crm_projects').select(PROJECT_COLUMNS).order('created_at', { ascending: false }).limit(200),
      supabase.from('crm_project_stages').select('id, project_id, name, due, done, position').order('position', { ascending: true }),
      supabase.from('crm_payments').select('id, project_id, name, amount, paid, paid_at').order('name', { ascending: true }),
    ]);
    const list = (projects.data ?? []) as ProjectRow[];
    const stageRows = (stages.data ?? []) as ProjectStageRow[];
    const paymentRows = (payments.data ?? []) as ProjectPaymentRow[];
    return list.map(project => ({
      ...project,
      stages: stageRows.filter(stage => stage.project_id === project.id),
      payments: paymentRows.filter(payment => payment.project_id === project.id),
    })) as ProjectWithDetails[];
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
}
