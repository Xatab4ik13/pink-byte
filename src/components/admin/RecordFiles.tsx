import { useState } from 'react';
import { deleteCrmFile, downloadCrmFile, uploadCrmFile } from './crm-db';
import { Button } from '@/components/ui/button';
import { Paperclip, X } from 'lucide-react';
import { MAX_CRM_FILE_BYTES, fileSize, formatDateTime, type ActivityEntity, type FileRow } from './crm-model';
import { logActivity, useRecordFiles } from './use-crm';
import type { StaffUser } from './crm-actions';

/** Файлы карточки: КП, договор, ТЗ. Лежат на нашем сервере, скачать их может только вошедший сотрудник. */
export function RecordFiles({ entity, id, staff }: { entity: ActivityEntity; id: string; staff: StaffUser }) {
  const { data, reload } = useRecordFiles(entity, id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const files = data ?? [];

  const upload = async (list: File[]) => {
    setError('');
    setBusy(true);
    for (const file of list) {
      if (file.size > MAX_CRM_FILE_BYTES) { setError(`Файл «${file.name}» больше 25 МБ.`); continue; }
      if (!(await uploadCrmFile(file, entity, id))) { setError(`Не удалось загрузить «${file.name}».`); continue; }
      await logActivity(staff, entity, id, 'Прикрепил файл', file.name);
    }
    setBusy(false);
    void reload();
  };

  const open = (file: FileRow) => downloadCrmFile(file.id);

  const remove = async (file: FileRow) => {
    if (!window.confirm(`Удалить файл «${file.name}»?`)) return;
    if (!(await deleteCrmFile(file.id))) { setError('Не удалось удалить файл.'); return; }
    await logActivity(staff, entity, id, 'Удалил файл', file.name);
    void reload();
  };

  return <div className="crm-card-files">
    <div className="crm-card-files-head">
      <h3>Файлы</h3>
      <label className="crm-file-button crm-card-attach"><Paperclip />{busy ? 'Загружаем…' : 'Прикрепить'}
        <input type="file" multiple disabled={busy} aria-label="Прикрепить файл" onChange={event => {
          const list = Array.from(event.target.files ?? []);
          event.target.value = '';
          if (list.length > 0) void upload(list);
        }} />
      </label>
    </div>
    {files.length === 0 && <p className="crm-subtle">КП, договор или ТЗ можно прикрепить сюда.</p>}
    <ul>{files.map(file => <li key={file.id}>
      <button type="button" className="crm-open" onClick={() => open(file)}><strong>{file.name}</strong>
        <small>{fileSize(file.size)} · {file.uploaded_name ?? ''} · {formatDateTime(file.created_at)}</small></button>
      <Button type="button" variant="ghost" size="icon-xs" aria-label={`Удалить файл ${file.name}`} onClick={() => remove(file)}><X /></Button>
    </li>)}</ul>
    {error && <p className="crm-auth-error" role="alert">{error}</p>}
  </div>;
}
