import { deleteCrmFile, downloadCrmFile, uploadCrmFile } from './crm-db';
import { MAX_CRM_FILE_BYTES } from './crm-model';
import { announceCrmChange, logActivity } from './use-crm';
import { TEMPLATE_ENTITY_ID, type DocumentRow } from './documents-model';
import type { StaffUser } from './crm-actions';

/** Загружает шаблон или документ клиента. Возвращает текст ошибки или null. */
export async function uploadDocument(
  staff: StaffUser, file: File, target: { entity: 'template' } | { entity: 'client'; clientId: string }, category: string,
) {
  if (file.size > MAX_CRM_FILE_BYTES) return `Файл «${file.name}» больше 25 МБ.`;
  const entityId = target.entity === 'client' ? target.clientId : TEMPLATE_ENTITY_ID;
  if (!(await uploadCrmFile(file, target.entity, entityId, category))) return `Не удалось загрузить «${file.name}».`;
  if (target.entity === 'client') await logActivity(staff, 'client', entityId, 'Прикрепил файл', file.name);
  else announceCrmChange();
  return null;
}

export async function downloadDocument(file: Pick<DocumentRow, 'id'>) {
  downloadCrmFile(file.id);
  return true;
}

export async function removeDocument(file: Pick<DocumentRow, 'id'>) {
  if (!(await deleteCrmFile(file.id))) return false;
  announceCrmChange();
  return true;
}
