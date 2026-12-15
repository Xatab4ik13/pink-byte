import { supabase } from '@/integrations/supabase/client';
import { logActivity } from './use-crm';
import type { ActivityEntity, DealRow, DealSource } from './crm-model';

export type StaffUser = { id: string; name: string; isAdmin: boolean };

/** Какую карточку открыть после перехода с дашборда или из колокольчика. */
export type CardFocus = { entity: ActivityEntity; id: string };

export type SectionProps = {
  staff: StaffUser;
  search: string;
  notify: (message: string) => void;
  focus: CardFocus | null;
  onFocusDone: () => void;
};

export const DEFAULT_PROJECT_STAGES = ['Старт', 'Дизайн', 'Разработка', 'Проверка', 'Сдан'];

/** Превращает заявку, тендер или компанию из холодной базы в сделку общей воронки. */
export async function createDealFromRecord(
  user: StaffUser,
  record: { title: string; contact: string | null; source: Extract<DealSource, 'lead' | 'tender' | 'cold'>; sourceId: string },
) {
  const { data, error } = await supabase.from('crm_deals').insert({
    title: record.title,
    contact: record.contact,
    stage: 'negotiations',
    owner_id: user.id,
    owner_name: user.name,
    source: record.source,
    source_id: record.sourceId,
  }).select('id').single();

  if (error || !data) return null;
  await logActivity(user, record.source as ActivityEntity, record.sourceId, 'Сделка создана', record.title);
  return data.id as string;
}

/** Создаёт проект из сделки с обычным набором этапов; второй проект для той же сделки не заводит. */
export async function createProjectFromDeal(user: StaffUser, deal: DealRow): Promise<'created' | 'exists' | 'error'> {
  const existing = await supabase.from('crm_projects').select('id').eq('deal_id', deal.id).limit(1);
  if (existing.error) return 'error';
  if ((existing.data ?? []).length > 0) return 'exists';
  const { data, error } = await supabase.from('crm_projects')
    .insert({ name: deal.title, deal_id: deal.id, amount: deal.amount }).select('id').single();
  if (error || !data) return 'error';
  const projectId = data.id as string;
  await supabase.from('crm_project_stages').insert(DEFAULT_PROJECT_STAGES.map((name, position) => ({ project_id: projectId, name, position })));
  await logActivity(user, 'project', projectId, 'Проект создан', deal.title);
  await logActivity(user, 'deal', deal.id, 'Создал проект', deal.title);
  return 'created';
}

type CrmTable = 'crm_leads' | 'crm_tenders' | 'crm_cold_companies' | 'crm_deals' | 'crm_projects';

/** Удаляет запись; база разрешает это только главному админу, иначе вернётся false. */
export async function deleteRecord(table: CrmTable, id: string) {
  const { data, error } = await supabase.from(table as 'crm_leads').delete().eq('id', id).select('id');
  return !error && (data ?? []).length > 0;
}
