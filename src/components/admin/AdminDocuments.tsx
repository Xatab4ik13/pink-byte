import { useState } from 'react';
import { Download, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Empty, Panel } from './crm-ui';
import { fileSize, formatDateTime } from './crm-model';
import { useClients, useDeals, useDocuments, useProjects } from './use-crm';
import {
  CLIENT_DOC_CATEGORIES, DOCUMENT_SOURCE_LABELS, TEMPLATE_CATEGORIES, clientDocCategoryLabel, documentClientId,
  type DocumentRow,
} from './documents-model';
import { downloadDocument, removeDocument, uploadDocument } from './documents-actions';
import type { SectionProps } from './crm-actions';

type Tab = 'templates' | 'clients';

export function AdminDocuments({ staff, search, notify, onOpen }: SectionProps) {
  const { data } = useDocuments();
  const { data: clientData } = useClients();
  const { data: dealData } = useDeals();
  const { data: projectData } = useProjects();
  const [tab, setTab] = useState<Tab>('templates');
  const [busy, setBusy] = useState(false);
  const [templateCategory, setTemplateCategory] = useState<string>('contract');
  const [docCategory, setDocCategory] = useState<string>('contract');
  const [docClient, setDocClient] = useState('');
  const [filterClient, setFilterClient] = useState('');

  const files = data ?? [];
  const clients = clientData ?? [];
  const deals = dealData ?? [];
  const projects = projectData ?? [];
  const query = search.trim().toLowerCase();

  const templates = files.filter(file => file.entity === 'template' && file.name.toLowerCase().includes(query));
  const clientName = (id: string | null) => clients.find(client => client.id === id)?.name ?? '';
  const clientDocs = files
    .filter(file => file.entity !== 'template')
    .map(file => ({ file, clientId: documentClientId(file, deals, projects) }))
    .filter(item => (!filterClient || item.clientId === filterClient)
      && `${item.file.name} ${clientName(item.clientId)}`.toLowerCase().includes(query));

  const upload = async (list: File[], target: Parameters<typeof uploadDocument>[2], category: string) => {
    setBusy(true);
    let failed = '';
    for (const file of list) failed = (await uploadDocument(staff, file, target, category)) ?? failed;
    setBusy(false);
    notify(failed || (list.length > 1 ? 'Файлы загружены.' : 'Файл загружен.'));
  };

  const download = async (file: DocumentRow) => {
    if (!(await downloadDocument(file))) notify('Не удалось скачать файл.');
  };

  const remove = async (file: DocumentRow) => {
    if (!window.confirm(`Удалить файл «${file.name}»?`)) return;
    notify((await removeDocument(file)) ? 'Файл удалён.' : 'Не удалось удалить файл.');
  };

  const picker = (label: string, disabled: boolean, onPick: (list: File[]) => void) => <label className={`crm-file-button crm-docs-upload ${disabled ? 'is-disabled' : ''}`}>
    <Upload />{busy ? 'Загружаем…' : label}
    <input type="file" multiple disabled={disabled || busy} aria-label={label} onChange={event => {
      const list = Array.from(event.target.files ?? []);
      event.target.value = '';
      if (list.length > 0) onPick(list);
    }} />
  </label>;

  return <div className="crm-section crm-enter">
    <div className="crm-page-heading">
      <div><h1>Документы</h1><p className="crm-subtle">Шаблоны договоров и КП для скачивания и подписанные документы клиентов.</p></div>
    </div>

    <div className="crm-tabs" role="tablist" aria-label="Вид документов">
      <Button variant="ghost" size="sm" role="tab" aria-selected={tab === 'templates'} aria-pressed={tab === 'templates'} onClick={() => setTab('templates')}>Шаблоны</Button>
      <Button variant="ghost" size="sm" role="tab" aria-selected={tab === 'clients'} aria-pressed={tab === 'clients'} onClick={() => setTab('clients')}>Документы клиентов</Button>
    </div>

    {tab === 'templates' && <>
      <Panel title="Загрузить шаблон">
        <div className="crm-docs-form">
          <label>Тип шаблона<select className="crm-inline-input" value={templateCategory} onChange={event => setTemplateCategory(event.target.value)}>
            {TEMPLATE_CATEGORIES.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select></label>
          {picker('Выбрать файл шаблона', false, list => { void upload(list, { entity: 'template' }, templateCategory); })}
        </div>
      </Panel>
      {templates.length === 0 && <Empty text="Шаблонов пока нет. Загрузите договор или КП, чтобы скачивать их отсюда." />}
      {TEMPLATE_CATEGORIES.map(group => {
        const list = templates.filter(file => (file.category ?? 'other') === group.value);
        if (list.length === 0) return null;
        return <Panel key={group.value} title={group.label}>
          <ul className="crm-docs-list">{list.map(file => <li key={file.id}>
            <div><strong>{file.name}</strong><small>{fileSize(file.size)} · {file.uploaded_name ?? ''} · {formatDateTime(file.created_at)}</small></div>
            <Button variant="outline" size="sm" onClick={() => { void download(file); }}><Download />Скачать</Button>
            <Button variant="ghost" size="icon-xs" aria-label={`Удалить файл ${file.name}`} onClick={() => { void remove(file); }}><X /></Button>
          </li>)}</ul>
        </Panel>;
      })}
    </>}

    {tab === 'clients' && <>
      <Panel title="Прикрепить документ клиента">
        <div className="crm-docs-form">
          <label>Клиент<select className="crm-inline-input" value={docClient} onChange={event => setDocClient(event.target.value)}>
            <option value="">Выберите клиента</option>
            {clients.map(client => <option key={client.id} value={client.id}>{client.name}</option>)}
          </select></label>
          <label>Тип документа<select className="crm-inline-input" value={docCategory} onChange={event => setDocCategory(event.target.value)}>
            {CLIENT_DOC_CATEGORIES.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select></label>
          {picker('Выбрать файл документа', !docClient, list => { void upload(list, { entity: 'client', clientId: docClient }, docCategory); })}
        </div>
        {clients.length === 0 && <p className="crm-subtle">Клиентов пока нет: клиент появляется при создании сделки.</p>}
      </Panel>
      <Panel title={`Все документы · ${clientDocs.length}`} action={<select className="crm-inline-input" aria-label="Показать документы клиента" value={filterClient} onChange={event => setFilterClient(event.target.value)}>
        <option value="">Все клиенты</option>
        {clients.map(client => <option key={client.id} value={client.id}>{client.name}</option>)}
      </select>}>
        {clientDocs.length === 0 && <Empty text="Документов пока нет" />}
        {clientDocs.length > 0 && <div className="crm-table-wrap"><table className="crm-list crm-list-wide">
          <thead><tr><th>Документ</th><th>Тип</th><th>Клиент</th><th>Прикреплён</th><th>Загрузил</th><th /></tr></thead>
          <tbody>{clientDocs.map(({ file, clientId }) => <tr key={file.id}>
            <td><strong>{file.name}</strong> <span className="crm-subtle">{fileSize(file.size)}</span></td>
            <td data-label="Тип">{file.category ? clientDocCategoryLabel(file.category) : ''}</td>
            <td data-label="Клиент">{clientId && clientName(clientId)
              ? <button type="button" className="crm-open" onClick={() => onOpen('clients', 'client', clientId)}><strong>{clientName(clientId)}</strong></button>
              : ''}</td>
            <td data-label="Прикреплён">{DOCUMENT_SOURCE_LABELS[file.entity]}</td>
            <td data-label="Загрузил">{file.uploaded_name ?? ''} · {formatDateTime(file.created_at)}</td>
            <td className="crm-docs-actions">
              <Button variant="outline" size="sm" onClick={() => { void download(file); }}><Download />Скачать</Button>
              <Button variant="ghost" size="icon-xs" aria-label={`Удалить файл ${file.name}`} onClick={() => { void remove(file); }}><X /></Button>
            </td>
          </tr>)}</tbody>
        </table></div>}
      </Panel>
    </>}
  </div>;
}
