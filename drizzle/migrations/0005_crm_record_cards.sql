alter table public.crm_leads add column notes text, add column next_step text, add column next_step_at date;
alter table public.crm_tenders add column link text, add column next_step text, add column next_step_at date;
alter table public.crm_cold_companies add column next_step text;
alter table public.crm_deals add column notes text, add column next_step text, add column next_step_at date;
create index if not exists crm_projects_deal_id_idx on public.crm_projects (deal_id);
create index if not exists crm_activities_record_idx on public.crm_activities (entity, entity_id, created_at desc);