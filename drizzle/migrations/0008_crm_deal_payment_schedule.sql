create table public.crm_deal_payments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  deal_id uuid references public.crm_deals (id) on delete cascade,
  project_id uuid references public.crm_projects (id) on delete set null,
  name text not null,
  kind text not null default 'other' check (kind in ('deposit', 'balance', 'other')),
  amount numeric not null check (amount > 0),
  paid boolean not null default false,
  paid_at timestamptz,
  due date,
  due_on_delivery boolean not null default false,
  position integer not null default 0,
  check (deal_id is not null or project_id is not null)
);

create index crm_deal_payments_deal_idx on public.crm_deal_payments (deal_id, position);
create index crm_deal_payments_project_idx on public.crm_deal_payments (project_id, position);
create index crm_deal_payments_due_idx on public.crm_deal_payments (due) where not paid;

grant select, insert, update, delete on public.crm_deal_payments to authenticated;
grant all on public.crm_deal_payments to service_role;

alter table public.crm_deal_payments enable row level security;

create policy "crm_deal_payments_staff_read" on public.crm_deal_payments
  for select to authenticated using ((select public.is_staff()));
create policy "crm_deal_payments_staff_insert" on public.crm_deal_payments
  for insert to authenticated with check ((select public.is_staff()));
create policy "crm_deal_payments_staff_update" on public.crm_deal_payments
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "crm_deal_payments_admin_delete" on public.crm_deal_payments
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

insert into public.crm_deal_payments (
  deal_id, project_id, name, kind, amount, paid, paid_at, due, due_on_delivery, position
)
select
  project.deal_id,
  payment.project_id,
  payment.name,
  case
    when lower(payment.name) like '%предоплат%' then 'deposit'
    when lower(payment.name) like '%остат%' then 'balance'
    else 'other'
  end,
  payment.amount,
  payment.paid,
  payment.paid_at,
  null,
  lower(payment.name) like '%остат%',
  case when lower(payment.name) like '%предоплат%' then 0 else 1 end
from public.crm_payments payment
join public.crm_projects project on project.id = payment.project_id;

alter table public.crm_deals drop constraint if exists crm_deals_stage_check;
update public.crm_deals set stage = 'awaiting_deposit' where stage = 'awaiting_payment';
alter table public.crm_deals add constraint crm_deals_stage_check check (
  stage in (
    'negotiations', 'kp_sent', 'spec', 'contract', 'awaiting_deposit',
    'deposit_received', 'awaiting_balance', 'paid', 'on_hold', 'refused'
  )
);

insert into public.crm_deal_payments (
  deal_id, project_id, name, kind, amount, paid, paid_at, due, due_on_delivery, position
)
select
  deal.id,
  (select project.id from public.crm_projects project where project.deal_id = deal.id order by project.created_at limit 1),
  'Предоплата 50%',
  'deposit',
  deal.amount / 2,
  deal.stage in ('deposit_received', 'awaiting_balance', 'paid'),
  null,
  null,
  false,
  0
from public.crm_deals deal
where deal.amount > 0
  and deal.stage in ('contract', 'awaiting_deposit', 'deposit_received', 'awaiting_balance', 'paid')
  and not exists (select 1 from public.crm_deal_payments payment where payment.deal_id = deal.id);

insert into public.crm_deal_payments (
  deal_id, project_id, name, kind, amount, paid, paid_at, due, due_on_delivery, position
)
select
  deal.id,
  (select project.id from public.crm_projects project where project.deal_id = deal.id order by project.created_at limit 1),
  'Остаток 50%',
  'balance',
  deal.amount - deal.amount / 2,
  deal.stage = 'paid',
  null,
  null,
  true,
  1
from public.crm_deals deal
where deal.amount > 0
  and deal.stage in ('contract', 'awaiting_deposit', 'deposit_received', 'awaiting_balance', 'paid')
  and not exists (
    select 1 from public.crm_deal_payments payment
    where payment.deal_id = deal.id and payment.kind = 'balance'
  );

comment on table public.crm_deal_payments is 'Общий график оплат сделки и связанного проекта: предоплата, остаток при сдаче и дополнительные платежи.';
comment on table public.crm_payments is 'DEPRECATED: платежи перенесены в public.crm_deal_payments; таблица сохранена для истории.';