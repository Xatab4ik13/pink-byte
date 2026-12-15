// Документы CRM: шаблоны студии и документы клиентов лежат в общей таблице файлов.
import type { DealRow, ProjectRow } from './crm-model';

/** Шаблоны не привязаны к записи, поэтому у них общий условный адрес. */
export const TEMPLATE_ENTITY_ID = '00000000-0000-0000-0000-000000000000';

export type DocumentEntity = 'template' | 'client' | 'deal' | 'project';
export type DocumentRow = {
  id: string;
  created_at: string;
  entity: DocumentEntity;
  entity_id: string;
  name: string;
  path: string;
  size: number;
  uploaded_name: string | null;
  category: string | null;
};

export const TEMPLATE_CATEGORIES = [
  { value: 'contract', label: 'Договоры' },
  { value: 'proposal', label: 'Коммерческие предложения' },
  { value: 'other', label: 'Другое' },
] as const;

export const CLIENT_DOC_CATEGORIES = [
  { value: 'contract', label: 'Договор' },
  { value: 'addendum', label: 'Допсоглашение' },
  { value: 'act', label: 'Акт' },
  { value: 'invoice', label: 'Счёт' },
  { value: 'proposal', label: 'КП' },
  { value: 'other', label: 'Другое' },
] as const;

export const clientDocCategoryLabel = (value: string | null) =>
  CLIENT_DOC_CATEGORIES.find(item => item.value === value)?.label ?? 'Другое';

export const DOCUMENT_SOURCE_LABELS: Record<DocumentEntity, string> = {
  template: 'Шаблон', client: 'Клиент', deal: 'Сделка', project: 'Проект',
};

/** К какому клиенту относится файл: напрямую, через сделку или через проект сделки. */
export function documentClientId(file: Pick<DocumentRow, 'entity' | 'entity_id'>, deals: DealRow[], projects: ProjectRow[]) {
  if (file.entity === 'client') return file.entity_id;
  if (file.entity === 'deal') return deals.find(deal => deal.id === file.entity_id)?.client_id ?? null;
  if (file.entity === 'project') {
    const dealId = projects.find(project => project.id === file.entity_id)?.deal_id;
    return dealId ? deals.find(deal => deal.id === dealId)?.client_id ?? null : null;
  }
  return null;
}
