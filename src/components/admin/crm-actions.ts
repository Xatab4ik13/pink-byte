import { supabase } from '@/integrations/supabase/client';
import { fetchAllRows, logActivity } from './use-crm';
import { findClient, type ActivityEntity, type AdminSection, type ClientSeed, type DealRow, type DealSource } from './crm-model';

export type StaffUser = { id: string; name: string; isAdmin: boolean };

/** Какую карточку открыть после перехода с дашборда или из колокольчика. */
export type CardFocus = { entity: ActivityEntity; id: string };

export type SectionProps = {
  staff: StaffUser;
  search: string;
  notify: (message: string) => void;
  focus: CardFocus | null;
  onFocusDone: () => void;
  /** Открывает запись в другом разделе, например клиента из заявки. */
  onOpen: (section: AdminSection, entity: ActivityEntity, id: string) => void;
};

export const DEFAULT_PROJECT_STAGES = ['Старт', 'Дизайн', 'Разработка', 'Проверка', 'Сдан'];

/**
 * Находит клиента по телефону, почте или названию, а если его нет, заводит нового.
 * Клиентом становится только тот, с кем начали работу: вызывается при интересе и при создании сделки.
 */
export async function ensureClient(user: StaffUser, seed: ClientSeed, origin: string): Promise<string | null> {
  let existing: { id: string; name: string; phone: string | null; email: string | null }[];
  try {
    existing = await fetchAllRows((from, to) => supabase.from('crm_clients').select('id, name, phone, email').order('id').range(from, to));
  } catch { return null; }
  const match = findClient(existing, seed);
  if (match) return match.id;
  const { data, error } = await supabase.from('crm_clients').insert({
    name: seed.name.trim().slice(0, 200),
    phone: seed.phone ?? null,
    email: seed.email ?? null,
    messenger: seed.messenger ?? null,
    contact_person: seed.contact_person ?? null,
    site: seed.site ?? null,
    address: seed.address ?? null,
    niche: seed.niche ?? null,
    owner_id: user.id,
    owner_name: user.name,
  }).select('id').single();
  if (error || !data) return null;
  await logActivity(user, 'client', data.id as string, 'Клиент заведён', origin);
  return data.id as string;
}

/** Превращает заявку, тендер или компанию из холодной базы в сделку общей воронки и привязывает клиента. */
export async function createDealFromRecord(
  user: StaffUser,
  record: { title: string; contact: string | null; source: Extract<DealSource, 'lead' | 'tender' | 'cold'>; sourceId: string; client: ClientSeed; origin: string },
) {
  const clientId = await ensureClient(user, record.client, record.origin);
  const { data, error } = await supabase.from('crm_deals').insert({
    client_id: clientId,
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
  return { dealId: data.id as string, clientId };
}

/** После предоплаты создаёт проект с обычными этапами и привязывает к нему уже существующий график оплаты. */
export async function createProjectFromDeal(user: StaffUser, deal: DealRow): Promise<'created' | 'exists' | 'error'> {
  const existing = await supabase.from('crm_projects').select('id').eq('deal_id', deal.id).limit(1);
  if (existing.error) return 'error';
  if ((existing.data ?? []).length > 0) return 'exists';
  const { data, error } = await supabase.from('crm_projects')
    .insert({ name: deal.title, deal_id: deal.id, amount: deal.amount }).select('id').single();
  if (error || !data) return 'error';
  const projectId = data.id as string;
  await supabase.from('crm_project_stages').insert(DEFAULT_PROJECT_STAGES.map((name, position) => ({ project_id: projectId, name, position })));
  await supabase.from('crm_deal_payments').update({ project_id: projectId }).eq('deal_id', deal.id).is('project_id', null);
  await logActivity(user, 'project', projectId, 'Проект создан', deal.title);
  await logActivity(user, 'deal', deal.id, 'Создал проект', deal.title);
  return 'created';
}

type CrmTable = 'crm_leads' | 'crm_tenders' | 'crm_cold_companies' | 'crm_deals' | 'crm_projects' | 'crm_clients';

/** Удаляет запись; база разрешает это только главному админу, иначе вернётся false. */
export async function deleteRecord(table: CrmTable, id: string) {
  const { data, error } = await supabase.from(table as 'crm_leads').delete().eq('id', id).select('id');
  return !error && (data ?? []).length > 0;
}
