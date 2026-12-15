import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useRouteContext } from '@tanstack/react-router';
import { crmStaffAdd, crmStaffList, crmStaffRemove } from '@/lib/crm/crm.functions';
import { Button } from '@/components/ui/button';
import { Panel } from './crm-ui';
import { roleLabels, type StaffRole } from './staff-access';

type Member = { id: string; email: string; name: string; role: StaffRole };

export function AdminStaff() {
  const staff = useRouteContext({ from: '/_authenticated' }).staff;
  const selfId = staff.id;
  const [members, setMembers] = useState<Member[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    // Одна повторная попытка: список грузится один раз при открытии CRM, и разовый сбой сети оставил бы его пустым.
    const answer = await crmStaffList().catch(() => null) ?? await crmStaffList().catch(() => null);
    if (answer) setMembers(answer.members);
  }, []);
  useEffect(() => { if (staff.role === 'admin') void load(); }, [load, staff.role]);

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name')).trim();
    const email = String(data.get('email')).trim().toLowerCase();
    const password = String(data.get('password'));
    const role = String(data.get('role')) as StaffRole;
    if (password.length < 8) { setMessage('Временный пароль: минимум 8 символов.'); return; }
    setBusy(true); setMessage('');
    const result = await crmStaffAdd({ data: { name, email, password, role } }).then(answer => answer.result, () => 'failed' as const);
    setBusy(false);
    if (result === 'exists') { setMessage('Сотрудник с такой почтой уже есть.'); return; }
    if (result !== 'added') { setMessage('Не удалось создать аккаунт. Попробуйте ещё раз.'); return; }
    form.reset(); setMessage(`Готово: ${email} может войти с временным паролем.`); void load();
  };

  const remove = async (member: Member) => {
    if (!window.confirm(`Закрыть доступ для ${member.email}?`)) return;
    const ok = await crmStaffRemove({ data: { id: member.id } }).then(answer => answer.ok, () => false);
    setMessage(ok ? `Доступ для ${member.email} закрыт.` : 'Не удалось закрыть доступ.'); void load();
  };

  if (staff.role !== 'admin') return null;
  return <Panel title="Сотрудники">
    <ul className="crm-staff-list">{members.map(m => <li key={`${m.id}-${m.role}`}>
      <span><strong>{m.name}</strong><small>{m.email} · {roleLabels[m.role]}</small></span>
      {m.id !== selfId && <Button variant="outline" size="sm" onClick={() => remove(m)}>Закрыть доступ</Button>}
    </li>)}</ul>
    <form className="crm-create-form" onSubmit={create}>
      <label className="crm-field">Имя<input name="name" required minLength={2} maxLength={80} /></label>
      <label className="crm-field">Почта<input name="email" type="email" required maxLength={255} autoComplete="off" /></label>
      <label className="crm-field">Временный пароль<input name="password" type="text" required minLength={8} maxLength={128} autoComplete="off" /></label>
      <label className="crm-field">Роль<select name="role" defaultValue="manager"><option value="manager">Менеджер</option><option value="admin">Главный админ</option></select></label>
      {message && <p className="crm-subtle" role="status">{message}</p>}
      <Button type="submit" className="crm-button" disabled={busy}>{busy ? 'Создаём…' : 'Добавить сотрудника'}</Button>
    </form>
  </Panel>;
}
