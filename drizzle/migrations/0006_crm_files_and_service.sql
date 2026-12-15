create table public.crm_files (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  entity text not null check (entity in ('lead','tender','cold','deal','project')),
  entity_id uuid not null,
  name text not null,
  path text not null unique,
  size bigint not null default 0,
  uploaded_by uuid,
  uploaded_name text
);
create index crm_files_record_idx on public.crm_files (entity, entity_id, created_at desc);
grant select, insert, delete on public.crm_files to authenticated;
grant all on public.crm_files to service_role;
alter table public.crm_files enable row level security;
create policy "Staff read crm files" on public.crm_files for select to authenticated using ((select public.is_staff()));
create policy "Staff add crm files" on public.crm_files for insert to authenticated with check ((select public.is_staff()));
create policy "Staff delete crm files" on public.crm_files for delete to authenticated using ((select public.is_staff()));

create policy "Staff read crm file objects" on storage.objects for select to authenticated using (bucket_id = 'crm-files' and (select public.is_staff()));
create policy "Staff upload crm file objects" on storage.objects for insert to authenticated with check (bucket_id = 'crm-files' and (select public.is_staff()));
create policy "Staff delete crm file objects" on storage.objects for delete to authenticated using (bucket_id = 'crm-files' and (select public.is_staff()));

alter table public.crm_deals add column service text check (service in ('site','shop','app','crm','ads','other'));