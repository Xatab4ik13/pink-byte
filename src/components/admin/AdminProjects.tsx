import { useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { CrmDialog, Empty, Panel, StatusSelect } from './crm-ui';
import { PROJECT_STAGES, formatDate, isPastDate, money, type ProjectWithDetails } from './crm-model';
import { logActivity, useProjects } from './use-crm';
import { DEFAULT_PROJECT_STAGES, deleteRecord, type SectionProps } from './crm-actions';
import { RecordFiles } from './RecordFiles';

export function AdminProjects({ staff, search, notify }: SectionProps) {
  const { data, reload } = useProjects();
  const projects = data ?? [];
  const [creating, setCreating] = useState(false);

  const visible = projects.filter(project => project.name.toLowerCase().includes(search.toLowerCase()));

  const setStage = async (project: ProjectWithDetails, stage: ProjectWithDetails['stage']) => {
    const { error } = await supabase.from('crm_projects').update({ stage }).eq('id', project.id);
    if (error) { notify('Не удалось сохранить этап.'); return; }
    await logActivity(staff, 'project', project.id, 'Сменил этап', stage);
    void reload();
  };

  const toggleStage = async (project: ProjectWithDetails, id: string, done: boolean) => {
    const { error } = await supabase.from('crm_project_stages').update({ done }).eq('id', id);
    if (error) { notify('Не удалось сохранить этап.'); return; }
    await logActivity(staff, 'project', project.id, done ? 'Этап закрыт' : 'Этап открыт', null);
    void reload();
  };

  const togglePayment = async (project: ProjectWithDetails, id: string, paid: boolean) => {
    const { error } = await supabase.from('crm_payments').update({ paid, paid_at: paid ? new Date().toISOString() : null }).eq('id', id);
    if (error) { notify('Не удалось сохранить оплату.'); return; }
    await logActivity(staff, 'project', project.id, paid ? 'Оплата получена' : 'Оплата снята', null);
    void reload();
  };

  const setField = async (project: ProjectWithDetails, patch: { deadline?: string | null; amount?: number | null }, action: string) => {
    const { error } = await supabase.from('crm_projects').update(patch).eq('id', project.id);
    if (error) { notify('Не удалось сохранить проект.'); return; }
    await logActivity(staff, 'project', project.id, action, project.name);
    void reload();
  };

  const setStageDue = async (project: ProjectWithDetails, id: string, due: string) => {
    const { error } = await supabase.from('crm_project_stages').update({ due: due || null }).eq('id', id);
    if (error) { notify('Не удалось сохранить срок.'); return; }
    await logActivity(staff, 'project', project.id, 'Изменил срок этапа', project.name);
    void reload();
  };

  const addPayment = async (project: ProjectWithDetails, event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const amount = Number(String(data.get('amount') ?? '').trim());
    if (!name || !Number.isFinite(amount) || amount <= 0) { notify('Укажите название платежа и сумму.'); return; }
    const { error } = await supabase.from('crm_payments').insert({ project_id: project.id, name, amount });
    if (error) { notify('Не удалось добавить платёж.'); return; }
    form.reset();
    await logActivity(staff, 'project', project.id, 'Добавил платёж', `${name}: ${money(amount)}`);
    void reload();
  };

  const remove = async (project: ProjectWithDetails) => {
    if (!window.confirm(`Удалить проект «${project.name}» вместе с этапами и платежами?`)) return;
    if (!(await deleteRecord('crm_projects', project.id))) { notify('Удалять проекты может только главный админ.'); return; }
    notify('Проект удалён.');
    void reload();
  };

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    if (!name) return;
    const amount = String(data.get('amount') ?? '').trim();
    const { data: created, error } = await supabase.from('crm_projects').insert({
      name,
      deal_id: String(data.get('deal') ?? '') || null,
      deadline: String(data.get('deadline') ?? '') || null,
      amount: amount ? Number(amount) : null,
    }).select('id').single();
    if (error || !created) { notify('Не удалось создать проект.'); return; }
    const projectId = created.id as string;
    await supabase.from('crm_project_stages').insert(DEFAULT_PROJECT_STAGES.map((stage, index) => ({
      project_id: projectId, name: stage, position: index,
    })));
    await logActivity(staff, 'project', projectId, 'Проект создан', name);
    form.reset();
    setCreating(false);
    notify('Проект создан.');
    void reload();
  };

  return <div className="crm-section crm-enter">
    <div className="crm-page-heading">
      <div><h1>Проекты</h1><p className="crm-subtle">Что происходит после оплаты: этапы со сроками и платежи.</p></div>
      <Button className="crm-button" onClick={() => setCreating(true)}><Plus />Новый проект</Button>
    </div>

    {visible.length === 0 && <Empty text="Проектов пока нет" />}

    <div className="crm-project-cards">{visible.map(project => {
      const received = project.payments.filter(payment => payment.paid).reduce((sum, payment) => sum + payment.amount, 0);
      const remaining = (project.amount ?? 0) - received;
      return <Panel key={project.id} title={project.name} className="crm-project-card"
        action={<StatusSelect options={PROJECT_STAGES} value={project.stage} label={`Этап проекта ${project.name}`} onChange={stage => setStage(project, stage)} />}>
        <div className="crm-project-meta">
          <span className={`crm-badge ${project.deadline && isPastDate(project.deadline) && project.stage !== 'delivered' ? 'crm-badge-red' : 'crm-badge-neutral'}`}>
            Срок: {formatDate(project.deadline) || 'не назначен'}
          </span>
          <label>Срок<input type="date" className="crm-inline-input" aria-label={`Срок проекта ${project.name}`} defaultValue={project.deadline ?? ''} onChange={event => setField(project, { deadline: event.target.value || null }, 'Изменил срок проекта')} /></label>
          <label>Сумма договора, ₽<input className="crm-inline-input" inputMode="numeric" aria-label={`Сумма договора ${project.name}`} defaultValue={project.amount ?? ''} onBlur={event => {
            const raw = event.target.value.replace(/\s/g, '');
            const next = raw ? Number(raw) : null;
            if (next !== null && !Number.isFinite(next)) { notify('Сумма должна быть числом.'); return; }
            if (next !== project.amount) void setField(project, { amount: next }, 'Изменил сумму договора');
          }} /></label>
          <span className="crm-badge crm-badge-neutral">Получено {money(received)}</span>
          <span className="crm-badge crm-badge-yellow">Осталось {money(Math.max(remaining, 0))}</span>
        </div>

        <div className="crm-project-columns">
          <div>
            <h3>Этапы</h3>
            {project.stages.length === 0 && <Empty text="Этапы не заданы" />}
            <ul className="crm-stage-list">{project.stages.map(stage => <li key={stage.id}>
              <Button variant="ghost" className="crm-toggle" role="checkbox" aria-checked={stage.done} aria-label={stage.name} onClick={() => toggleStage(project, stage.id, !stage.done)}>
                <span className={`crm-stage-dot ${stage.done ? 'is-done' : ''}`} />
              </Button>
              <span className="crm-stage-name">{stage.name}</span>
              <input type="date" className="crm-inline-input" aria-label={`Срок этапа ${stage.name}`} defaultValue={stage.due ?? ''} onChange={event => setStageDue(project, stage.id, event.target.value)} />
            </li>)}</ul>
          </div>
          <div>
            <h3>Платежи</h3>
            {project.payments.length === 0 && <Empty text="Платежей нет" />}
            <ul className="crm-payment-list">{project.payments.map(payment => <li key={payment.id}>
              <Button variant="ghost" className="crm-toggle" role="checkbox" aria-checked={payment.paid} aria-label={payment.name} onClick={() => togglePayment(project, payment.id, !payment.paid)}>
                <span className={`crm-stage-dot ${payment.paid ? 'is-done' : ''}`} />
              </Button>
              <span className="crm-stage-name">{payment.name}</span>
              <small>{money(payment.amount)}</small>
            </li>)}</ul>
            <form className="crm-add-row" onSubmit={event => addPayment(project, event)}>
              <input className="crm-inline-input" name="name" placeholder="Платёж, например предоплата" aria-label="Название платежа" maxLength={120} />
              <input className="crm-inline-input" name="amount" placeholder="Сумма, ₽" aria-label="Сумма платежа" inputMode="numeric" />
              <Button type="submit" variant="outline" size="sm"><Plus />Добавить</Button>
            </form>
          </div>
        </div>
        <RecordFiles entity="project" id={project.id} staff={staff} />
        {staff.isAdmin && <Button variant="ghost" size="sm" className="crm-card-delete" onClick={() => remove(project)}>Удалить проект</Button>}
      </Panel>;
    })}</div>

    <CrmDialog open={creating} onOpenChange={setCreating} title="Новый проект">
      <form className="crm-create-form" onSubmit={create}>
        <label className="crm-field">Название<input name="name" required minLength={2} maxLength={200} /></label>
        <label className="crm-field">Срок<input name="deadline" type="date" /></label>
        <label className="crm-field">Сумма договора, ₽<input name="amount" type="number" min="0" step="1000" /></label>
        <Button type="submit" className="crm-button"><Plus />Создать проект</Button>
      </form>
    </CrmDialog>
  </div>;
}
