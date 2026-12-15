import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Paperclip, X } from 'lucide-react';
import { MAX_CRM_FILE_BYTES, fileSize, formatDateTime, type ActivityEntity, type FileRow } from './crm-model';
import { logActivity, useRecordFiles } from './use-crm';
import type { StaffUser } from './crm-actions';

const BUCKET = 'crm-files';

/** Файлы карточки: КП, договор, ТЗ. Лежат в закрытом хранилище, открываются по временной ссылке. */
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
      const extension = /\.([a-z0-9]{1,8})$/i.exec(file.name)?.[1]?.toLowerCase();
      const path = `${entity}/${id}/${crypto.randomUUID()}${extension ? `.${extension}` : ''}`;
      const sent = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type || 'application/octet-stream' });
      if (sent.error) { setError(`Не удалось загрузить «${file.name}».`); continue; }
      const saved = await supabase.from('crm_files').insert({
        entity, entity_id: id, name: file.name.slice(0, 200), path, size: file.size,
        uploaded_by: staff.id, uploaded_name: staff.name,
      });
      if (saved.error) {
        await supabase.storage.from(BUCKET).remove([path]);
        setError(`Не удалось сохранить «${file.name}».`);
        continue;
      }
      await logActivity(staff, entity, id, 'Прикрепил файл', file.name);
    }
    setBusy(false);
    void reload();
  };

  const open = async (file: FileRow) => {
    const { data: link } = await supabase.storage.from(BUCKET).createSignedUrl(file.path, 300, { download: file.name });
    if (!link?.signedUrl) { setError('Не удалось открыть файл.'); return; }
    window.location.assign(link.signedUrl);
  };

  const remove = async (file: FileRow) => {
    if (!window.confirm(`Удалить файл «${file.name}»?`)) return;
    const { error: failed } = await supabase.from('crm_files').delete().eq('id', file.id);
    if (failed) { setError('Не удалось удалить файл.'); return; }
    await supabase.storage.from(BUCKET).remove([file.path]);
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
