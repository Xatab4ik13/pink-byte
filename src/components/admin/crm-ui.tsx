import { type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { X } from 'lucide-react';
import { statusOption, type StatusOption, type Tone } from './crm-model';

export function Panel({ title, action, children, className = '' }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`crm-panel ${className}`}>
    <div className="crm-panel-heading"><h2>{title}</h2>{action}</div>
    {children}
  </section>;
}

export function Empty({ text }: { text: string }) {
  return <p className="crm-empty">{text}</p>;
}

export function StatusPill<T extends string>({ options, value }: { options: StatusOption<T>[]; value: T }) {
  const option = statusOption(options, value);
  return <span className={`crm-badge crm-badge-${option.tone}`}>{option.label}</span>;
}

export function OwnerTag({ name }: { name: string | null }) {
  if (!name) return <span className="crm-subtle">Не взята</span>;
  return <span className="crm-owner"><span className="crm-avatar">{name.slice(0, 1).toUpperCase()}</span>{name}</span>;
}

/** Выпадающий список статусов: меняет запись на месте, без модального окна. */
export function StatusSelect<T extends string>({
  options, value, onChange, label,
}: { options: StatusOption<T>[]; value: T; onChange: (next: T) => void; label: string }) {
  return <select
    className="crm-status-select"
    aria-label={label}
    value={value}
    onChange={event => onChange(event.target.value as T)}
  >
    {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
  </select>;
}

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="crm-toolbar">{children}</div>;
}

/** Фильтр по статусу: «Все» плюс по кнопке на каждый статус с количеством. */
export function StatusFilter<T extends string>({
  options, value, counts, onChange,
}: { options: StatusOption<T>[]; value: T | 'all'; counts: Record<string, number>; onChange: (next: T | 'all') => void }) {
  return <div className="crm-tabs crm-status-filter">
    <Button variant="ghost" size="sm" aria-pressed={value === 'all'} onClick={() => onChange('all')}>Все<b>{Object.values(counts).reduce((sum, item) => sum + item, 0)}</b></Button>
    {options.map(option => <Button key={option.value} variant="ghost" size="sm" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>{option.label}<b>{counts[option.value] ?? 0}</b></Button>)}
  </div>;
}

export function CrmDialog({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode }) {
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="crm-app crm-dialog">
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription className="sr-only">Добавление записи в CRM</DialogDescription>
      {children}
    </DialogContent>
  </Dialog>;
}

export function Notice({ message, onClose }: { message: string; onClose: () => void }) {
  if (!message) return null;
  return <div className="crm-notice" role="status"><span>{message}</span><Button variant="ghost" size="icon-xs" aria-label="Закрыть уведомление" onClick={onClose}><X /></Button></div>;
}

/** Кнопка перехода к карточке клиента из заявки, компании или сделки. */
export function ClientLink({ name, onOpen }: { name: string; onOpen: () => void }) {
  return <Button variant="outline" size="sm" className="crm-client-link" onClick={onOpen}>Клиент: {name}</Button>;
}

export const toneClass = (tone: Tone) => `crm-badge crm-badge-${tone}`;
