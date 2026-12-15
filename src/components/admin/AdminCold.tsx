import { useMemo, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Plus, Upload } from 'lucide-react';
import { CrmDialog, Empty, OwnerTag, Panel, StatusFilter, StatusSelect, Toolbar } from './crm-ui';
import { COLD_STATUSES, formatDate, isPastDate, statusOption, type CardField, type ColdRow, type ColdStatus } from './crm-model';
import { logActivity, useCold, useOpenCard } from './use-crm';
import { createDealFromRecord, deleteRecord, type SectionProps } from './crm-actions';
import { RecordCard } from './RecordCard';

const COLD_FIELDS: CardField[] = [
  { key: 'name', label: 'Компания', required: true, wide: true },
  { key: 'contact', label: 'Контакт' },
  { key: 'region', label: 'Регион' },
  { key: 'notes', label: 'Заметки', type: 'textarea' },
  { key: 'next_step', label: 'Что сделать', group: 'step' },
  { key: 'next_contact_at', label: 'Следующее касание', type: 'date', group: 'step' },
];

const NAME_KEYS = ['название', 'наименование', 'компания', 'name', 'company'];
const CONTACT_KEYS = ['контакт', ' контакт', 'контакты', 'contact', 'email', 'почта', 'телефон', 'phone'];
const REGION_KEYS = ['регион', 'город', 'region', 'city'];
const NOTE_KEYS = ['заметки', 'примечание', 'комментарий', 'notes', 'note'];

const textOf = (row: Record<string, unknown>, keys: string[]) => {
  for (const key of Object.keys(row)) {
    if (!keys.includes(key.trim().toLowerCase())) continue;
    const value = row[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'number') return String(value);
  }
  return '';
};

export function AdminCold({ staff, search, notify, focus, onFocusDone }: SectionProps) {
  const { data, reload } = useCold();
  const companies = data ?? [];
  const [filter, setFilter] = useState<ColdStatus | 'all'>('all');
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useOpenCard('cold', focus, onFocusDone);
  const opened = companies.find(item => item.id === openId) ?? null;

  const counts = useMemo(
    () => Object.fromEntries(COLD_STATUSES.map(status => [status.value, companies.filter(item => item.status === status.value).length])),
    [companies],
  );

  const visible = companies.filter(item =>
    (filter === 'all' || item.status === filter)
    && `${item.name} ${item.contact ?? ''} ${item.region ?? ''}`.toLowerCase().includes(search.toLowerCase()),
  );

  const update = async (item: ColdRow, patch: Partial<ColdRow>, action: string, detail?: string) => {
    const { error } = await supabase.from('crm_cold_companies').update(patch).eq('id', item.id);
    if (error) { notify('Не удалось сохранить изменение.'); return false; }
    await logActivity(staff, 'cold', item.id, action, detail ?? null);
    void reload();
    return true;
  };

  const setStatus = (item: ColdRow, status: ColdStatus) => update(item, { status }, 'Сменил статус', statusOption(COLD_STATUSES, status).label);

  const remove = async (item: ColdRow) => {
    if (!(await deleteRecord('crm_cold_companies', item.id))) { notify('Удалять записи может только главный админ.'); return; }
    setOpenId(null);
    notify('Компания удалена.');
    void reload();
  };

  const claim = (item: ColdRow) => update(item, { owner_id: staff.id, owner_name: staff.name }, 'Взял в работу', item.name);

  const toDeal = async (item: ColdRow) => {
    setBusy(true);
    const dealId = await createDealFromRecord(staff, { title: item.name, contact: item.contact, source: 'cold', sourceId: item.id });
    setBusy(false);
    if (!dealId) { notify('Не удалось создать сделку.'); return; }
    await update(item, { deal_id: dealId, status: 'interested' }, 'Стала сделкой', item.name);
    notify('Сделка появилась в воронке.');
  };

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    if (!name) return;
    const { error } = await supabase.from('crm_cold_companies').insert({
      name,
      contact: String(data.get('contact') ?? '').trim() || null,
      region: String(data.get('region') ?? '').trim() || null,
      notes: String(data.get('notes') ?? '').trim() || null,
      next_contact_at: String(data.get('next') ?? '') || null,
    });
    if (error) { notify('Не удалось добавить компанию.'); return; }
    form.reset();
    setCreating(false);
    notify('Компания добавлена.');
    void reload();
  };

  /** Читает Excel или CSV и загружает строки в холодную базу. */
  const importFile = async (file: File) => {
    setBusy(true);
    try {
      const XLSX = await import('xlsx');
      const book = XLSX.read(await file.arrayBuffer());
      const sheetName = book.SheetNames[0];
      const sheet = sheetName ? book.Sheets[sheetName] : undefined;
      if (!sheet) { notify('В файле нет листов с данными.'); return; }
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
      const prepared = rows
        .map(row => ({
          name: textOf(row, NAME_KEYS),
          contact: textOf(row, CONTACT_KEYS),
          region: textOf(row, REGION_KEYS),
          notes: textOf(row, NOTE_KEYS),
        }))
        .filter(row => row.name);
      if (prepared.length === 0) { notify('Не нашли в файле название компании. Добавьте колонку «Название».'); return; }
      const { error } = await supabase.from('crm_cold_companies').insert(prepared);
      if (error) { notify('Не удалось загрузить файл.'); return; }
      notify(`Загружили компаний: ${prepared.length}`);
      void reload();
    } catch {
      notify('Не удалось прочитать файл. Проверьте формат Excel или CSV.');
    } finally {
      setBusy(false);
    }
  };

  return <div className="crm-section crm-enter">
    <div className="crm-page-heading">
      <div><h1>Холодная база</h1><p className="crm-subtle">Компании, которые нашли сами: звонок, КП, дата следующего касания.</p></div>
      <div className="crm-heading-actions">
        <label className="crm-button crm-file-button"><Upload />Загрузить файл
          <input type="file" accept=".xlsx,.xls,.csv" disabled={busy} onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void importFile(file);
          }} />
        </label>
        <Button className="crm-button" onClick={() => setCreating(true)}><Plus />Добавить компанию</Button>
      </div>
    </div>

    <Toolbar><StatusFilter options={COLD_STATUSES} value={filter} counts={counts} onChange={setFilter} /></Toolbar>

    <Panel title={`Компании · ${visible.length}`}>
      <div className="crm-table-wrap">
        <table>
          <thead><tr><th>Компания</th><th>Регион</th><th>Статус</th><th>Следующее касание</th><th>Кто ведёт</th><th /></tr></thead>
          <tbody>{visible.map(item => <tr key={item.id}>
            <td><button type="button" className="crm-open crm-project-name" onClick={() => setOpenId(item.id)}><span className="crm-avatar">{item.name.slice(0, 1).toUpperCase()}</span>
              <span><strong>{item.name}</strong><small>{item.contact ?? 'Контакт не указан'}{item.notes ? ` · ${item.notes.slice(0, 60)}` : ''}</small></span></button></td>
            <td>{item.region ?? '—'}</td>
            <td><StatusSelect options={COLD_STATUSES} value={item.status} label={`Статус компании ${item.name}`} onChange={status => setStatus(item, status)} /></td>
            <td>{item.next_contact_at
              ? <><span className={`crm-badge ${isPastDate(item.next_contact_at) ? 'crm-badge-red' : 'crm-badge-yellow'}`}>{formatDate(item.next_contact_at)}</span>{item.next_step && <span className="crm-step-note">{item.next_step}</span>}</>
              : <span className="crm-subtle">Не назначено</span>}</td>
            <td><OwnerTag name={item.owner_name} /></td>
            <td className="crm-row-actions">
              <Button variant="outline" size="sm" onClick={() => setOpenId(item.id)}>Открыть</Button>
              {!item.owner_id && <Button variant="outline" size="sm" onClick={() => claim(item)}>Взять в работу</Button>}
              {!item.deal_id && item.status === 'interested' && <Button className="crm-button" size="sm" disabled={busy} onClick={() => toDeal(item)}>В сделку</Button>}
            </td>
          </tr>)}</tbody>
        </table>
        {visible.length === 0 && <Empty text="Компаний в этом списке нет" />}
      </div>
    </Panel>

    <RecordCard
      record={opened}
      onClose={() => setOpenId(null)}
      entity="cold"
      title={opened?.name ?? ''}
      subtitle={opened ? [opened.region, opened.contact].filter(Boolean).join(' · ') || 'Холодная база' : ''}
      statusOptions={COLD_STATUSES}
      status={opened?.status ?? 'untouched'}
      onStatus={status => { if (opened) void setStatus(opened, status); }}
      onClaim={() => { if (opened) void claim(opened); }}
      fields={COLD_FIELDS}
      onSave={(patch, labels) => opened ? update(opened, patch as Partial<ColdRow>, 'Изменил карточку', labels.join(', ')) : Promise.resolve(false)}
      {...(staff.isAdmin && opened ? { onDelete: () => { void remove(opened); } } : {})}
      actions={opened && !opened.deal_id && opened.status === 'interested'
        ? <Button className="crm-button" size="sm" disabled={busy} onClick={() => toDeal(opened)}>В сделку</Button>
        : opened?.deal_id ? <span className="crm-badge crm-badge-violet">Сделка в воронке</span> : null}
      staff={staff}
    />

    <CrmDialog open={creating} onOpenChange={setCreating} title="Новая компания">
      <form className="crm-create-form" onSubmit={create}>
        <label className="crm-field">Название<input name="name" required minLength={2} maxLength={200} /></label>
        <label className="crm-field">Контакт<input name="contact" maxLength={255} /></label>
        <label className="crm-field">Регион<input name="region" maxLength={120} /></label>
        <label className="crm-field">Заметки<textarea name="notes" maxLength={4000} /></label>
        <label className="crm-field">Перезвонить<input name="next" type="date" /></label>
        <Button type="submit" className="crm-button"><Plus />Добавить</Button>
      </form>
    </CrmDialog>
  </div>;
}
