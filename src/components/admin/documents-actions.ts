import { supabase } from '@/integrations/supabase/client';
import { MAX_CRM_FILE_BYTES } from './crm-model';
import { announceCrmChange, logActivity } from './use-crm';
import { TEMPLATE_ENTITY_ID, type DocumentRow } from './documents-model';
import type { StaffUser } from './crm-actions';

const BUCKET = 'crm-files';

/** Загружает шаблон или документ клиента. Возвращает текст ошибки или null. */
export async function uploadDocument(
  staff: StaffUser, file: File, target: { entity: 'template' } | { entity: 'client'; clientId: string }, category: string,
) {
  if (file.size > MAX_CRM_FILE_BYTES) return `Файл «${file.name}» больше 25 МБ.`;
  const entityId = target.entity === 'client' ? target.clientId : TEMPLATE_ENTITY_ID;
  const extension = /\.([a-z0-9]{1,8})$/i.exec(file.name)?.[1]?.toLowerCase();
  const path = `${target.entity}/${entityId}/${crypto.randomUUID()}${extension ? `.${extension}` : ''}`;
  const sent = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type || 'application/octet-stream' });
  if (sent.error) return `Не удалось загрузить «${file.name}».`;
  const saved = await supabase.from('crm_files').insert({
    entity: target.entity, entity_id: entityId, name: file.name.slice(0, 200), path, size: file.size,
    uploaded_by: staff.id, uploaded_name: staff.name, category,
  });
  if (saved.error) {
    await supabase.storage.from(BUCKET).remove([path]);
    return `Не удалось сохранить «${file.name}».`;
  }
  if (target.entity === 'client') await logActivity(staff, 'client', entityId, 'Прикрепил файл', file.name);
  else announceCrmChange();
  return null;
}

export async function downloadDocument(file: Pick<DocumentRow, 'path' | 'name'>) {
  const { data } = await supabase.storage.from(BUCKET).createSignedUrl(file.path, 300, { download: file.name });
  if (!data?.signedUrl) return false;
  window.location.assign(data.signedUrl);
  return true;
}

export async function removeDocument(file: Pick<DocumentRow, 'id' | 'path'>) {
  const { error } = await supabase.from('crm_files').delete().eq('id', file.id);
  if (error) return false;
  await supabase.storage.from(BUCKET).remove([file.path]);
  announceCrmChange();
  return true;
}
