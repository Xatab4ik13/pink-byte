import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Check, Send, Trash2 } from 'lucide-react';
import { OwnerTag } from './crm-ui';
import {
  ENTITY_LABELS, cardPatch, cardValues, formatDateTime,
  type ActivityEntity, type CardField, type CardPatch, type StatusOption,
} from './crm-model';
import { logActivity, useRecordActivities } from './use-crm';
import type { StaffUser } from './crm-actions';
import { RecordFiles } from './RecordFiles';

const COMMENT = 'Комментарий';

type Props<T extends string> = {
  record: (object & { id: string; owner_id: string | null; owner_name: string | null }) | null;
  onClose: () => void;
  entity: ActivityEntity;
  backLabel?: string;
  title: string;
  subtitle?: string;
  statusOptions: StatusOption<T>[];
  status: T;
  onStatus: (next: T) => void;
  onClaim: () => void;
  fields: CardField[];
  onSave: (patch: CardPatch, labels: string[]) => Promise<boolean>;
  onDelete?: () => void;
  intro?: ReactNode;
  actions?: ReactNode;
  /** Дополнительный рабочий блок под полями, например график оплаты сделки. */
  children?: ReactNode;
  /** Записи, чью историю показываем вместе с историей самой карточки. */
  relatedIds?: string[];
  /** Подпись кнопки для записи без хозяина. */
  claimLabel?: string;
  staff: StaffUser;
};

/** Страница записи CRM: открывается вместо списка раздела, со статусами, полями, файлами, комментариями и историей. */
export function RecordCard<T extends string>({
  record, onClose, entity, backLabel = 'Назад к списку', title, subtitle, statusOptions, status, onStatus, onClaim,
  fields, onSave, onDelete, intro, actions, children, relatedIds, claimLabel = 'Взять в работу', staff,
}: Props<T>) {
  const id = record?.id ?? null;
  const { data: feed, reload } = useRecordActivities(entity, id, relatedIds);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [comment, setComment] = useState('');

  // Черновик берём из записи только при открытии другой карточки: фоновое обновление не стирает набранное.
  useEffect(() => {
    if (record) setDraft(cardValues(record, fields));
    setError('');
    setComment('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Запись открывается с начала страницы, а после закрытия список возвращается на прежнее место.
  useEffect(() => {
    if (!id) return;
    const top = window.scrollY;
    window.scrollTo(0, 0);
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.key === 'Escape' && !target?.closest('input, textarea, select')) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); window.scrollTo(0, top); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!record) return null;
  const saved = cardValues(record, fields);
  const dirty = fields.some(field => (draft[field.key] ?? '').trim() !== (saved[field.key] ?? '').trim());
  const mine = record.owner_id === staff.id;

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = cardPatch(fields, saved, draft);
    if ('error' in result) { setError(result.error); return; }
    setError('');
    if (result.labels.length === 0) return;
    setSaving(true);
    await onSave(result.patch, result.labels);
    setSaving(false);
  };

  const sendComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = comment.trim();
    if (!text) return;
    setComment('');
    await logActivity(staff, entity, record.id, COMMENT, text);
    void reload();
  };

  const input = (field: CardField) => {
    const value = draft[field.key] ?? '';
    const change = (next: string) => setDraft(current => ({ ...current, [field.key]: next }));
    if (field.type === 'textarea') return <textarea value={value} maxLength={4000} onChange={event => change(event.target.value)} />;
    if (field.type === 'select') return <select value={value} onChange={event => change(event.target.value)}>
      {(field.options ?? []).map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>;
    return <input
      type={field.type === 'date' ? 'date' : field.type === 'url' ? 'url' : 'text'}
      inputMode={field.type === 'number' ? 'numeric' : undefined}
      value={value}
      maxLength={500}
      onChange={event => change(event.target.value)}
    />;
  };

  const main = fields.filter(field => field.group !== 'step');
  const step = fields.filter(field => field.group === 'step');

  return <article className="crm-record crm-card" aria-label={title}>
      <Button variant="ghost" size="sm" className="crm-record-back" onClick={onClose}><ArrowLeft />{backLabel}</Button>
      <header className="crm-record-head">
        <div className="crm-record-title">
          <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
          <div className="crm-record-actions">
            <OwnerTag name={record.owner_name} />
            {!mine && <Button variant="outline" size="sm" onClick={onClaim}>{record.owner_id ? 'Забрать себе' : claimLabel}</Button>}
            {actions}
          </div>
        </div>
        <div className="crm-record-status" role="group" aria-label="Статус">
          <span>Статус</span>
          {statusOptions.map(option => <button key={option.value} type="button" aria-pressed={option.value === status} onClick={() => { if (option.value !== status) onStatus(option.value); }}>{option.label}</button>)}
        </div>
      </header>

      <div className="crm-card-body">
        <div className="crm-record-primary">
        <form className="crm-card-form" onSubmit={save}>
          {intro}
          <div className="crm-card-fields">{main.map(field => <label key={field.key} className={`crm-field ${field.wide || field.type === 'textarea' ? 'is-wide' : ''}`}>
            {field.label}{input(field)}
          </label>)}</div>

          {step.length > 0 && <div className="crm-card-step">
            <h3>Следующий шаг</h3>
            <div className="crm-card-fields">{step.map(field => <label key={field.key} className="crm-field">{field.label}{input(field)}</label>)}</div>
          </div>}

          <RecordFiles entity={entity} id={record.id} staff={staff} />

          {error && <p className="crm-auth-error" role="alert">{error}</p>}
          <div className="crm-card-footer">
            <Button type="submit" className="crm-button" disabled={!dirty || saving}><Check />{dirty ? 'Сохранить' : 'Сохранено'}</Button>
            {onDelete && <Button type="button" variant="ghost" size="sm" className="crm-card-delete" onClick={() => {
              if (window.confirm('Удалить запись без возможности вернуть?')) onDelete();
            }}><Trash2 />Удалить</Button>}
          </div>
        </form>
        {children}
        </div>

        <aside className="crm-card-feed">
          <h3>Комментарии и история</h3>
          <form className="crm-card-comment" onSubmit={sendComment}>
            <textarea aria-label="Комментарий" placeholder="Что обсудили, о чём договорились" value={comment} maxLength={2000} onChange={event => setComment(event.target.value)} />
            <Button type="submit" className="crm-button" size="sm" disabled={!comment.trim()}><Send />Записать</Button>
          </form>
          <ul className="crm-card-history">
            {(feed ?? []).map(item => <li key={item.id} className={item.action === COMMENT ? 'is-comment' : ''}>
              {item.action === COMMENT
                ? <p>{item.detail}</p>
                : <p><strong>{item.action}</strong>{item.detail ? `: ${item.detail}` : ''}</p>}
              <small>{item.entity_id !== record.id ? `${ENTITY_LABELS[item.entity]} · ` : ''}{item.user_name ?? 'Сайт'} · {formatDateTime(item.created_at)}</small>
            </li>)}
            {(feed ?? []).length === 0 && <li className="crm-subtle">Пока пусто</li>}
          </ul>
        </aside>
      </div>
  </article>;
}
