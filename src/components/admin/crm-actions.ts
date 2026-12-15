import { supabase } from '@/integrations/supabase/client';
import { logActivity } from './use-crm';
import type { ActivityEntity, DealSource } from './crm-model';

export type StaffUser = { id: string; name: string };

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
