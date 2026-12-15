import { useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { CrmDialog, Empty, OwnerTag, Panel, StatusSelect } from './crm-ui';
import { DEAL_FUNNEL, DEAL_STAGES, money, statusOption, type DealRow, type DealStage } from './crm-model';
import { logActivity, useDeals } from './use-crm';
import type { StaffUser } from './crm-actions';

const sourceLabel = (source: DealRow['source']) =>
  source === 'lead' ? 'Из заявки' : source === 'tender' ? 'Из тендера' : source === 'cold' ? 'Из холодной базы' : 'Вручную';

export function AdminDeals({ staff, search, notify }: { staff: StaffUser; search: string; notify: (message: string) => void }) {
  const { data, reload } = useDeals();
  const deals = data ?? [];
  const [creating, setCreating] = useState(false);

  const visible = deals.filter(deal => `${deal.title} ${deal.company ?? ''}`.toLowerCase().includes(search.toLowerCase()));
  const closed = visible.filter(deal => !DEAL_FUNNEL.includes(deal.stage));

  const update = async (deal: DealRow, patch: Partial<DealRow>, action: string, detail?: string) => {
    const { error } = await supabase.from('crm_deals').update(patch).eq('id', deal.id);
    if (error) { notify('Не удалось сохранить изменение.'); return; }
    await logActivity(staff, 'deal', deal.id, action, detail ?? null);
    void reload();
  };

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get('title') ?? '').trim();
    if (!title) return;
    const amount = String(data.get('amount') ?? '').trim();
    const { error } = await supabase.from('crm_deals').insert({
      title,
      company: String(data.get('company') ?? '').trim() || null,
      contact: String(data.get('contact') ?? '').trim() || null,
      amount: amount ? Number(amount) : null,
      owner_id: staff.id,
      owner_name: staff.name,
      source: 'manual',
    });
    if (error) { notify('Не удалось добавить сделку.'); return; }
    form.reset();
    setCreating(false);
    notify('Сделка добавлена.');
    void reload();
  };

  return <div className="crm-section crm-enter">
    <div className="crm-page-heading">
      <div><h1>Сделки</h1><p className="crm-subtle">Общая воронка: сюда попадают заявки, выигранные тендеры и компании из холодной базы.</p></div>
      <Button className="crm-button" onClick={() => setCreating(true)}><Plus />Добавить сделку</Button>
    </div>

    <div className="crm-kanban">
      {DEAL_FUNNEL.map(stage => {
        const option = statusOption(DEAL_STAGES, stage);
        const items = visible.filter(deal => deal.stage === stage);
        return <section className="crm-kanban-column" key={stage}>
          <div className="crm-column-heading"><span className={`crm-badge crm-badge-${option.tone}`}>{option.label}</span><b>{items.length}</b></div>
          {items.map(deal => <article className="crm-deal" key={deal.id}>
            <div className="crm-deal-heading"><strong>{deal.title}</strong><span>{money(deal.amount)}</span></div>
            <small className="crm-subtle">{sourceLabel(deal.source)}{deal.company ? ` · ${deal.company}` : ''}</small>
            <div className="crm-deal-line"><OwnerTag name={deal.owner_name} /></div>
            <StatusSelectInline deal={deal} onUpdate={update} />
          </article>)}
          {items.length === 0 && <Empty text="Пусто" />}
        </section>;
      })}
    </div>

    {closed.length > 0 && <Panel title={`Отложено и отказы · ${closed.length}`}>
      <div className="crm-table-wrap"><table>
        <thead><tr><th>Сделка</th><th>Сумма</th><th>Статус</th><th>Причина</th><th>Кто ведёт</th></tr></thead>
        <tbody>{closed.map(deal => <tr key={deal.id}>
          <td><strong>{deal.title}</strong></td>
          <td>{money(deal.amount)}</td>
          <td><StatusSelectInline deal={deal} onUpdate={update} /></td>
          <td><input className="crm-inline-input" defaultValue={deal.refuse_reason ?? ''} placeholder="Причина" onBlur={event => {
            const value = event.target.value.trim();
            if (value !== (deal.refuse_reason ?? '')) void update(deal, { refuse_reason: value || null }, 'Записал причину', deal.title);
          }} /></td>
          <td><OwnerTag name={deal.owner_name} /></td>
        </tr>)}</tbody>
      </table></div>
    </Panel>}

    <CrmDialog open={creating} onOpenChange={setCreating} title="Новая сделка">
      <form className="crm-create-form" onSubmit={create}>
        <label className="crm-field">Название<input name="title" required minLength={2} maxLength={200} /></label>
        <label className="crm-field">Компания<input name="company" maxLength={200} /></label>
        <label className="crm-field">Контакт<input name="contact" maxLength={255} /></label>
        <label className="crm-field">Сумма, ₽<input name="amount" type="number" min="0" step="1000" /></label>
        <Button type="submit" className="crm-button"><Plus />Добавить</Button>
      </form>
    </CrmDialog>
  </div>;
}

function StatusSelectInline({ deal, onUpdate }: { deal: DealRow; onUpdate: (deal: DealRow, patch: Partial<DealRow>, action: string, detail?: string) => void }) {
  return <StatusSelect
    options={DEAL_STAGES}
    value={deal.stage}
    label={`Этап сделки ${deal.title}`}
    onChange={stage => onUpdate(deal, { stage }, 'Сменил этап', stage)}
  />;
}
