import { useMemo, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ExternalLink, Phone, Plus, Upload } from 'lucide-react';
import { ClientLink, CrmDialog, Empty, OwnerTag, Panel, StatusFilter, StatusSelect, Toolbar } from './crm-ui';
import {
  COLD_APP_OPTIONS, COLD_STATUSES, contactParts, formatDate, isPastDate, statusOption,
  type CardField, type ClientSeed, type ColdRow, type ColdStatus,
} from './crm-model';
import { parseColdWorkbook, withoutDuplicates, type SheetInput } from './cold-import';
import { fetchAllRows, logActivity, useClients, useCold, useOpenCard } from './use-crm';
import { createDealFromRecord, deleteRecord, ensureClient, type SectionProps } from './crm-actions';
import { RecordCard } from './RecordCard';

const COLD_FIELDS: CardField[] = [
  { key: 'name', label: 'Компания', required: true, wide: true },
  { key: 'phone', label: 'Телефон' },
  { key: 'contact', label: 'Контактное лицо, почта' },
  { key: 'niche', label: 'Направление' },
  { key: 'segment', label: 'Сегмент' },
  { key: 'address', label: 'Адрес', wide: true },
  { key: 'region', label: 'Город' },
  { key: 'site', label: 'Сайт сейчас' },
  { key: 'site_url', label: 'Ссылка на сайт', type: 'url' },
  { key: 'app', label: 'Своё приложение', type: 'select', options: [{ value: '', label: 'Не указано' }, ...COLD_APP_OPTIONS.map(value => ({ value, label: value }))] },
  { key: 'call_result', label: 'Итог разговора', type: 'textarea' },
  { key: 'notes', label: 'Заметки', type: 'textarea' },
  { key: 'next_step', label: 'Что сделать', group: 'step' },
  { key: 'next_contact_at', label: 'Следующее касание', type: 'date', group: 'step' },
];

const IMPORT_CHUNK = 500;
const LIST_STEP = 200;

const clientSeed = (item: ColdRow): ClientSeed => {
  const parts = contactParts(item.contact);
  return {
    name: item.name,
    phone: item.phone ?? parts.phone,
    email: parts.email,
    contact_person: parts.messenger,
    site: item.site_url,
    address: item.address,
    niche: item.niche,
  };
};

export function AdminCold({ staff, search, notify, focus, onFocusDone, onOpen }: SectionProps) {
  const { data, reload } = useCold();
  const { data: clientData } = useClients();
  const companies = data ?? [];
  const [filter, setFilter] = useState<ColdStatus | 'all'>('all');
  const [segment, setSegment] = useState('');
  const [batch, setBatch] = useState('');
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(LIST_STEP);
  const [openId, setOpenId] = useOpenCard('cold', focus, onFocusDone);
  const opened = companies.find(item => item.id === openId) ?? null;
  const client = opened?.client_id ? (clientData ?? []).find(item => item.id === opened.client_id) ?? null : null;

  const segments = useMemo(() => [...new Set(companies.map(item => item.segment).filter((value): value is string => Boolean(value)))].sort(), [companies]);
  const batches = useMemo(() => [...new Set(companies.map(item => [item.batch, item.list].filter(Boolean).join(' · ')).filter(Boolean))].sort(), [companies]);
  const batchOf = (item: ColdRow) => [item.batch, item.list].filter(Boolean).join(' · ');

  const scoped = companies.filter(item =>
    (!segment || item.segment === segment) && (!batch || batchOf(item) === batch)
    && `${item.name} ${item.phone ?? ''} ${item.contact ?? ''} ${item.region ?? ''} ${item.niche ?? ''} ${item.address ?? ''}`.toLowerCase().includes(search.toLowerCase()));

  const counts = useMemo(
    () => Object.fromEntries(COLD_STATUSES.map(status => [status.value, scoped.filter(item => item.status === status.value).length])),
    [scoped],
  );

  const visible = scoped.filter(item => filter === 'all' || item.status === filter);

  const update = async (item: ColdRow, patch: Partial<ColdRow>, action: string, detail?: string) => {
    const { error } = await supabase.from('crm_cold_companies').update(patch).eq('id', item.id);
    if (error) { notify('Не удалось сохранить изменение.'); return false; }
    await logActivity(staff, 'cold', item.id, action, detail ?? null);
    void reload();
    return true;
  };

  /** При интересе компания становится клиентом: до этого холодная база в «Клиенты» не попадает. */
  const setStatus = async (item: ColdRow, status: ColdStatus) => {
    const patch: Partial<ColdRow> = { status };
    if (status === 'interested' && !item.client_id) {
      const clientId = await ensureClient(staff, clientSeed(item), `Из холодной базы: ${item.name}`);
      if (clientId) patch.client_id = clientId;
    }
    const saved = await update(item, patch, 'Сменил статус', statusOption(COLD_STATUSES, status).label);
    if (saved && patch.client_id) notify('Компания появилась в разделе «Клиенты».');
    return saved;
  };

  const remove = async (item: ColdRow) => {
    if (!(await deleteRecord('crm_cold_companies', item.id))) { notify('Удалять записи может только главный админ.'); return; }
    setOpenId(null);
    notify('Компания удалена.');
    void reload();
  };

  const claim = (item: ColdRow) => update(item, { owner_id: staff.id, owner_name: staff.name }, 'Взял в работу', item.name);

  const toDeal = async (item: ColdRow) => {
    setBusy(true);
    const created = await createDealFromRecord(staff, {
      title: item.name, contact: item.phone ?? item.contact, source: 'cold', sourceId: item.id,
      client: clientSeed(item), origin: `Из холодной базы: ${item.name}`,
    });
    setBusy(false);
    if (!created) { notify('Не удалось создать сделку.'); return; }
    await update(item, { deal_id: created.dealId, client_id: created.clientId, status: 'interested' }, 'Стала сделкой', item.name);
    notify('Сделка появилась в воронке.');
  };

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? '').trim() || null;
    const name = value('name');
    if (!name) return;
    const { error } = await supabase.from('crm_cold_companies').insert({
      name, phone: value('phone'), contact: value('contact'), niche: value('niche'),
      region: value('region'), notes: value('notes'), next_contact_at: value('next'),
    });
    if (error) { notify('Не удалось добавить компанию.'); return; }
    form.reset();
    setCreating(false);
    notify('Компания добавлена.');
    void reload();
  };

  /** Читает файл по шаблону базы (или простой список) и загружает новые компании, пропуская уже загруженные. */
  const importFile = async (file: File) => {
    setBusy(true);
    try {
      const XLSX = await import('xlsx');
      const book = XLSX.read(await file.arrayBuffer());
      const sheets: SheetInput[] = book.SheetNames.flatMap(name => {
        const sheet = book.Sheets[name];
        const ref = sheet?.['!ref'];
        if (!sheet || !ref) return [];
        const start = XLSX.utils.decode_range(ref).s;
        return [{
          name,
          rows: XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: null, raw: true, blankrows: true }),
          link: (row: number, column: number) => {
            const cell = sheet[XLSX.utils.encode_cell({ r: row + start.r, c: column + start.c })] as { l?: { Target?: string } } | undefined;
            return cell?.l?.Target ?? null;
          },
        }];
      });
      const parsed = parseColdWorkbook(sheets, file.name.replace(/\.[^.]+$/, ''));
      if (parsed.length === 0) { notify('Не нашли в файле колонку «Организация» или «Название».'); return; }
      let known: { name: string; phone: string | null }[];
      try {
        known = await fetchAllRows((from, to) => supabase.from('crm_cold_companies').select('name, phone').order('id').range(from, to));
      } catch { notify('Не удалось проверить повторы, файл не загружен.'); return; }
      const { fresh, skipped } = withoutDuplicates(parsed, known);
      if (fresh.length === 0) { notify(`Все компании из файла уже есть в базе: ${skipped}.`); return; }
      // Большой файл уходит частями: один запрос на тысячи строк база может не принять.
      let loaded = 0;
      for (let start = 0; start < fresh.length; start += IMPORT_CHUNK) {
        const { error } = await supabase.from('crm_cold_companies').insert(fresh.slice(start, start + IMPORT_CHUNK));
        if (error) break;
        loaded = Math.min(start + IMPORT_CHUNK, fresh.length);
      }
      if (loaded === 0) { notify('Не удалось загрузить файл.'); return; }
      notify(loaded < fresh.length
        ? `Загрузили компаний: ${loaded} из ${fresh.length}. Загрузите файл ещё раз, повторы пропустим.`
        : `Загрузили компаний: ${fresh.length}${skipped ? `, уже были в базе: ${skipped}` : ''}`);
      void reload();
    } catch {
      notify('Не удалось прочитать файл. Проверьте формат Excel или CSV.');
    } finally {
      setBusy(false);
    }
  };

  return <div className="crm-section crm-enter">
    <div className="crm-page-heading">
      <div><h1>Холодная база</h1><p className="crm-subtle">Компании, которые нашли сами. Файл по вашему шаблону загружается целиком, повторы пропускаются.</p></div>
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

    <Toolbar>
      <StatusFilter options={COLD_STATUSES} value={filter} counts={counts} onChange={setFilter} />
      {(segments.length > 0 || batches.length > 0) && <div className="crm-cold-filters">
        {segments.length > 0 && <select className="crm-status-select" aria-label="Сегмент" value={segment} onChange={event => setSegment(event.target.value)}>
          <option value="">Все сегменты</option>{segments.map(item => <option key={item} value={item}>{item}</option>)}
        </select>}
        {batches.length > 0 && <select className="crm-status-select" aria-label="База" value={batch} onChange={event => setBatch(event.target.value)}>
          <option value="">Все базы</option>{batches.map(item => <option key={item} value={item}>{item}</option>)}
        </select>}
      </div>}
    </Toolbar>

    <Panel title={`Компании · ${visible.length}`}>
      <div className="crm-table-wrap">
        <table className="crm-list">
          <thead><tr><th>Компания</th><th className="crm-col-wide">Сегмент</th><th className="crm-col-wide">Сайт</th><th>Статус</th><th>Следующее касание</th><th className="crm-col-wide">Кто ведёт</th><th /></tr></thead>
          <tbody>{visible.slice(0, shown).map(item => <tr key={item.id} className="crm-row-open" onClick={() => setOpenId(item.id)}>
            <td><button type="button" className="crm-open crm-project-name" onClick={() => setOpenId(item.id)}><span className="crm-avatar">{item.name.slice(0, 1).toUpperCase()}</span>
              <span><strong>{item.name}</strong><small>{[item.niche, item.phone ?? item.contact].filter(Boolean).join(' · ') || 'Контакт не указан'}</small></span></button></td>
            <td data-label="Сегмент" className="crm-col-wide">{item.segment ?? item.region ?? ''}</td>
            <td data-label="Сайт" className="crm-col-wide">{item.site ?? ''}</td>
            <td data-label="Статус" className="is-wide" onClick={event => event.stopPropagation()}><StatusSelect options={COLD_STATUSES} value={item.status} label={`Статус компании ${item.name}`} onChange={status => { void setStatus(item, status); }} /></td>
            <td data-label="Следующее касание">{item.next_contact_at
              ? <><span className={`crm-badge ${isPastDate(item.next_contact_at) ? 'crm-badge-red' : 'crm-badge-yellow'}`}>{formatDate(item.next_contact_at)}</span>{item.next_step && <span className="crm-step-note">{item.next_step}</span>}</>
              : <span className="crm-subtle">Не назначено</span>}</td>
            <td data-label="Кто ведёт" className="crm-col-wide"><OwnerTag name={item.owner_name} /></td>
            <td className="crm-row-actions" onClick={event => event.stopPropagation()}>
              <Button variant="outline" size="sm" onClick={() => setOpenId(item.id)}>Открыть</Button>
              {!item.owner_id && <Button variant="outline" size="sm" onClick={() => claim(item)}>Взять в работу</Button>}
            </td>
          </tr>)}</tbody>
        </table>
        {visible.length === 0 && <Empty text="Компаний в этом списке нет" />}
        {visible.length > shown && <Button variant="outline" size="sm" className="crm-list-more" onClick={() => setShown(count => count + LIST_STEP)}>Показать ещё · осталось {visible.length - shown}</Button>}
      </div>
    </Panel>

    <RecordCard
      record={opened}
      onClose={() => setOpenId(null)}
      entity="cold"
      backLabel="Вся холодная база"
      title={opened?.name ?? ''}
      subtitle={opened ? [opened.niche, opened.segment, opened.region, batchOf(opened)].filter(Boolean).join(' · ') || 'Холодная база' : ''}
      statusOptions={COLD_STATUSES}
      status={opened?.status ?? 'untouched'}
      onStatus={status => { if (opened) void setStatus(opened, status); }}
      onClaim={() => { if (opened) void claim(opened); }}
      fields={COLD_FIELDS}
      onSave={(patch, labels) => opened ? update(opened, patch as Partial<ColdRow>, 'Изменил карточку', labels.join(', ')) : Promise.resolve(false)}
      {...(staff.isAdmin && opened ? { onDelete: () => { void remove(opened); } } : {})}
      intro={opened ? <ColdBrief item={opened} /> : null}
      actions={<>
        {client && <ClientLink name={client.name} onOpen={() => onOpen('clients', 'client', client.id)} />}
        {opened && !opened.deal_id && opened.status === 'interested'
          ? <Button className="crm-button" size="sm" disabled={busy} onClick={() => toDeal(opened)}>В сделку</Button>
          : opened?.deal_id ? <span className="crm-badge crm-badge-violet">Сделка в воронке</span> : null}
      </>}
      staff={staff}
    />

    <CrmDialog open={creating} onOpenChange={setCreating} title="Новая компания">
      <form className="crm-create-form" onSubmit={create}>
        <label className="crm-field">Название<input name="name" required minLength={2} maxLength={200} /></label>
        <label className="crm-field">Телефон<input name="phone" type="tel" maxLength={40} /></label>
        <label className="crm-field">Контактное лицо, почта<input name="contact" maxLength={255} /></label>
        <label className="crm-field">Направление<input name="niche" maxLength={120} /></label>
        <label className="crm-field">Город<input name="region" maxLength={120} /></label>
        <label className="crm-field">Заметки<textarea name="notes" maxLength={4000} /></label>
        <label className="crm-field">Перезвонить<input name="next" type="date" /></label>
        <Button type="submit" className="crm-button"><Plus />Добавить</Button>
      </form>
    </CrmDialog>
  </div>;
}

/** Шпаргалка для звонка: всё, что собрали про компанию при поиске. В карточке её только читают. */
function ColdBrief({ item }: { item: ColdRow }) {
  const facts: [string, string | null][] = [
    ['Запуск', item.launch], ['Тип запуска', item.launch_type],
    ['Что уточнить', item.check_reason], ['Как проверяли', item.check_note],
  ];
  const shown = facts.filter((fact): fact is [string, string] => Boolean(fact[1]));
  const links = Array.isArray(item.links) ? item.links : [];
  if (!item.phone && !item.question && !item.observation && shown.length === 0 && links.length === 0 && !item.site_url) return null;
  return <div className="crm-card-intro crm-cold-brief">
    {item.phone && <a className="crm-cold-phone" href={`tel:${item.phone.replace(/[^\d+]/g, '')}`}><Phone />{item.phone}</a>}
    {item.question && <div><small>Вопрос для разговора</small><p>{item.question}</p></div>}
    {item.observation && <div><small>Что видно клиенту</small><p>{item.observation}</p></div>}
    {shown.length > 0 && <dl>{shown.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
    {(links.length > 0 || item.site_url) && <div className="crm-cold-links">
      {item.site_url && <a href={item.site_url} target="_blank" rel="noreferrer">Сайт<ExternalLink /></a>}
      {links.map(link => <a key={`${link.label}-${link.url}`} href={link.url} target="_blank" rel="noreferrer">{link.label}<ExternalLink /></a>)}
    </div>}
  </div>;
}
