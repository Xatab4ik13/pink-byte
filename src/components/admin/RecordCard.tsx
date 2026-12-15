import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Check, Send, Trash2 } from 'lucide-react';
import { OwnerTag, StatusSelect } from './crm-ui';
import {
  cardPatch, cardValues, formatDateTime,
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
  staff: StaffUser;
};

/** Карточка записи CRM: поля, следующий шаг, комментарии и история изменений. */
export function RecordCard<T extends string>({
  record, onClose, entity, title, subtitle, statusOptions, status, onStatus, onClaim,
  fields, onSave, onDelete, intro, actions, staff,
}: Props<T>) {
  const id = record?.id ?? null;
  const { data: feed, reload } = useRecordActivities(entity, id);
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

  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="crm-app crm-dialog crm-card">
      <header className="crm-card-head">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className="crm-subtle">{subtitle ?? 'Карточка записи'}</DialogDescription>
        <div className="crm-card-bar">
          <StatusSelect options={statusOptions} value={status} label="Статус записи" onChange={onStatus} />
          <OwnerTag name={record.owner_name} />
          {!mine && <Button variant="outline" size="sm" onClick={onClaim}>{record.owner_id ? 'Забрать себе' : 'Взять в работу'}</Button>}
          {actions}
        </div>
      </header>

      <div className="crm-card-body">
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
              <small>{item.user_name ?? 'Сайт'} · {formatDateTime(item.created_at)}</small>
            </li>)}
            {(feed ?? []).length === 0 && <li className="crm-subtle">Пока пусто</li>}
          </ul>
        </aside>
      </div>
    </DialogContent>
  </Dialog>;
}
