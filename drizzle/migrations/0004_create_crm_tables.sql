-- ============================================================
-- CRM Pink Byte: заявки, тендеры, холодная база, сделки, проекты
-- ============================================================

-- 1. Помощник: сотрудник студии (admin или manager)
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid())
      and role in ('admin', 'manager')
  );
$$;

revoke execute on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated, service_role;

-- 2. Канал обращения на существующих таблицах сайта
alter table public.contact_requests add column if not exists channel text check (channel in ('direct', 'vk', 'other'));
alter table public.brief_submissions add column if not exists channel text check (channel in ('direct', 'vk', 'other'));

-- 3. Заявки
create table public.crm_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null,
  contact text not null,
  company text,
  message text,
  channel text not null default 'other' check (channel in ('direct', 'vk', 'referral', 'other')),
  status text not null default 'new' check (status in ('new', 'taken', 'contacted', 'deal', 'no_answer', 'not_client')),
  owner_id uuid,
  owner_name text,
  deal_id uuid,
  source_kind text not null default 'manual' check (source_kind in ('site_form', 'site_brief', 'manual')),
  source_id uuid
);

create index crm_leads_status_created_idx on public.crm_leads (status, created_at desc);
create index crm_leads_owner_idx on public.crm_leads (owner_id);

grant select, insert, update, delete on public.crm_leads to authenticated;
grant all on public.crm_leads to service_role;

alter table public.crm_leads enable row level security;

create policy "crm_leads_staff_read" on public.crm_leads
  for select to authenticated using ((select public.is_staff()));
create policy "crm_leads_staff_insert" on public.crm_leads
  for insert to authenticated with check ((select public.is_staff()));
create policy "crm_leads_staff_update" on public.crm_leads
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "crm_leads_admin_delete" on public.crm_leads
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- 4. Тендеры
create table public.crm_tenders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null,
  customer text,
  platform text not null default 'b2b-center' check (platform in ('b2b-center', 'workspace', 'other')),
  amount numeric,
  deadline date,
  status text not null default 'found' check (status in ('found', 'studying', 'preparing', 'submitted', 'waiting', 'won', 'not_participating', 'lost')),
  notes text,
  owner_id uuid,
  owner_name text,
  deal_id uuid
);

create index crm_tenders_status_deadline_idx on public.crm_tenders (status, deadline);
create index crm_tenders_owner_idx on public.crm_tenders (owner_id);

grant select, insert, update, delete on public.crm_tenders to authenticated;
grant all on public.crm_tenders to service_role;

alter table public.crm_tenders enable row level security;

create policy "crm_tenders_staff_read" on public.crm_tenders
  for select to authenticated using ((select public.is_staff()));
create policy "crm_tenders_staff_insert" on public.crm_tenders
  for insert to authenticated with check ((select public.is_staff()));
create policy "crm_tenders_staff_update" on public.crm_tenders
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "crm_tenders_admin_delete" on public.crm_tenders
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- 5. Холодная база
create table public.crm_cold_companies (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  contact text,
  region text,
  notes text,
  status text not null default 'untouched' check (status in ('untouched', 'no_answer', 'talked', 'kp_sent', 'interested', 'refused', 'call_later')),
  next_contact_at date,
  owner_id uuid,
  owner_name text,
  deal_id uuid
);

create index crm_cold_status_idx on public.crm_cold_companies (status);
create index crm_cold_next_contact_idx on public.crm_cold_companies (next_contact_at);
create index crm_cold_owner_idx on public.crm_cold_companies (owner_id);

grant select, insert, update, delete on public.crm_cold_companies to authenticated;
grant all on public.crm_cold_companies to service_role;

alter table public.crm_cold_companies enable row level security;

create policy "crm_cold_staff_read" on public.crm_cold_companies
  for select to authenticated using ((select public.is_staff()));
create policy "crm_cold_staff_insert" on public.crm_cold_companies
  for insert to authenticated with check ((select public.is_staff()));
create policy "crm_cold_staff_update" on public.crm_cold_companies
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "crm_cold_admin_delete" on public.crm_cold_companies
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- 6. Сделки: общая воронка
create table public.crm_deals (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null,
  company text,
  contact text,
  amount numeric,
  stage text not null default 'negotiations' check (stage in ('negotiations', 'spec', 'kp_sent', 'contract', 'awaiting_payment', 'paid', 'on_hold', 'refused')),
  refuse_reason text,
  owner_id uuid,
  owner_name text,
  source text not null default 'manual' check (source in ('lead', 'tender', 'cold', 'manual')),
  source_id uuid
);

create index crm_deals_stage_idx on public.crm_deals (stage);
create index crm_deals_owner_idx on public.crm_deals (owner_id);

grant select, insert, update, delete on public.crm_deals to authenticated;
grant all on public.crm_deals to service_role;

alter table public.crm_deals enable row level security;

create policy "crm_deals_staff_read" on public.crm_deals
  for select to authenticated using ((select public.is_staff()));
create policy "crm_deals_staff_insert" on public.crm_deals
  for insert to authenticated with check ((select public.is_staff()));
create policy "crm_deals_staff_update" on public.crm_deals
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "crm_deals_admin_delete" on public.crm_deals
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- 7. Проекты после оплаты
create table public.crm_projects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  deal_id uuid references public.crm_deals (id) on delete set null,
  stage text not null default 'start' check (stage in ('start', 'design', 'development', 'review', 'delivered')),
  deadline date,
  amount numeric
);

create index crm_projects_stage_idx on public.crm_projects (stage);

grant select, insert, update, delete on public.crm_projects to authenticated;
grant all on public.crm_projects to service_role;

alter table public.crm_projects enable row level security;

create policy "crm_projects_staff_read" on public.crm_projects
  for select to authenticated using ((select public.is_staff()));
create policy "crm_projects_staff_insert" on public.crm_projects
  for insert to authenticated with check ((select public.is_staff()));
create policy "crm_projects_staff_update" on public.crm_projects
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "crm_projects_admin_delete" on public.crm_projects
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- 8. Этапы проекта со сроками
create table public.crm_project_stages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.crm_projects (id) on delete cascade,
  name text not null,
  due date,
  done boolean not null default false,
  position integer not null default 0
);

create index crm_project_stages_project_idx on public.crm_project_stages (project_id, position);

grant select, insert, update, delete on public.crm_project_stages to authenticated;
grant all on public.crm_project_stages to service_role;

alter table public.crm_project_stages enable row level security;

create policy "crm_project_stages_staff_read" on public.crm_project_stages
  for select to authenticated using ((select public.is_staff()));
create policy "crm_project_stages_staff_insert" on public.crm_project_stages
  for insert to authenticated with check ((select public.is_staff()));
create policy "crm_project_stages_staff_update" on public.crm_project_stages
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "crm_project_stages_admin_delete" on public.crm_project_stages
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- 9. Платежи проекта
create table public.crm_payments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.crm_projects (id) on delete cascade,
  name text not null,
  amount numeric not null default 0,
  paid boolean not null default false,
  paid_at timestamptz
);

create index crm_payments_project_idx on public.crm_payments (project_id);

grant select, insert, update, delete on public.crm_payments to authenticated;
grant all on public.crm_payments to service_role;

alter table public.crm_payments enable row level security;

create policy "crm_payments_staff_read" on public.crm_payments
  for select to authenticated using ((select public.is_staff()));
create policy "crm_payments_staff_insert" on public.crm_payments
  for insert to authenticated with check ((select public.is_staff()));
create policy "crm_payments_staff_update" on public.crm_payments
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "crm_payments_admin_delete" on public.crm_payments
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- 10. История изменений
create table public.crm_activities (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid,
  user_name text,
  entity text not null check (entity in ('lead', 'tender', 'cold', 'deal', 'project')),
  entity_id uuid not null,
  action text not null,
  detail text
);

create index crm_activities_created_idx on public.crm_activities (created_at desc);

grant select, insert on public.crm_activities to authenticated;
grant all on public.crm_activities to service_role;

alter table public.crm_activities enable row level security;

create policy "crm_activities_staff_read" on public.crm_activities
  for select to authenticated using ((select public.is_staff()));
create policy "crm_activities_staff_insert" on public.crm_activities
  for insert to authenticated with check ((select public.is_staff()));

-- 11. Заявки с сайта автоматически попадают в CRM
create or replace function public.crm_lead_from_contact_request()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.crm_leads (name, contact, message, channel, source_kind, source_id, created_at)
  values (
    new.name,
    new.contact,
    trim(both E'\n' from
      (case when new.service is not null and new.service <> '' then 'Услуга: ' || new.service || E'\n' else '' end)
      || coalesce(new.about, '')
    ),
    coalesce(new.channel, 'other'),
    'site_form',
    new.id,
    new.created_at
  );
  return new;
end;
$$;

create or replace function public.crm_lead_from_brief()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.crm_leads (name, contact, message, channel, source_kind, source_id, created_at)
  values (
    new.name,
    new.email,
    trim(both E'\n' from
      coalesce(new.brief, '')
      || (case when new.phone is not null and new.phone <> '' then E'\nТелефон: ' || new.phone else '' end)
    ),
    coalesce(new.channel, 'other'),
    'site_brief',
    new.id,
    new.created_at
  );
  return new;
end;
$$;

revoke execute on function public.crm_lead_from_contact_request() from public, anon;
revoke execute on function public.crm_lead_from_brief() from public, anon;

create trigger crm_leads_from_contact_request
  after insert on public.contact_requests
  for each row execute function public.crm_lead_from_contact_request();

create trigger crm_leads_from_brief
  after insert on public.brief_submissions
  for each row execute function public.crm_lead_from_brief();

-- 12. Перенос уже поступивших обращений
insert into public.crm_leads (name, contact, message, channel, source_kind, source_id, created_at)
select name, contact,
  trim(both E'\n' from
    (case when service is not null and service <> '' then 'Услуга: ' || service || E'\n' else '' end)
    || coalesce(about, '')
  ),
  coalesce(channel, 'other'), 'site_form', id, created_at
from public.contact_requests;

insert into public.crm_leads (name, contact, message, channel, source_kind, source_id, created_at)
select name, email,
  trim(both E'\n' from
    coalesce(brief, '')
    || (case when phone is not null and phone <> '' then E'\nТелефон: ' || phone else '' end)
  ),
  coalesce(channel, 'other'), 'site_brief', id, created_at
from public.brief_submissions;