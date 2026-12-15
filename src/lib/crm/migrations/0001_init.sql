-- Схема CRM и заявок сайта на собственном сервере Pink Byte.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE public.crm_staff (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    email text NOT NULL UNIQUE,
    full_name text DEFAULT ''::text NOT NULL,
    role text NOT NULL,
    password_hash text,
    CONSTRAINT crm_staff_role_check CHECK ((role = ANY (ARRAY['admin'::text, 'manager'::text]))),
    CONSTRAINT crm_staff_email_check CHECK ((email = lower(email)))
);

CREATE TABLE public.crm_sessions (
    token_hash text NOT NULL PRIMARY KEY,
    staff_id uuid NOT NULL REFERENCES public.crm_staff(id) ON DELETE CASCADE,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL
);
CREATE INDEX crm_sessions_staff_idx ON public.crm_sessions USING btree (staff_id);

CREATE FUNCTION public.crm_lead_from_brief() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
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

CREATE FUNCTION public.crm_lead_from_contact_request() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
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

CREATE TABLE public.brief_submissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text,
    brief text NOT NULL,
    consent_at timestamp with time zone DEFAULT now() NOT NULL,
    consent_version text DEFAULT '2026-10-24'::text NOT NULL,
    channel text,
    CONSTRAINT brief_submissions_channel_check CHECK ((channel = ANY (ARRAY['direct'::text, 'vk'::text, 'other'::text])))
);

CREATE TABLE public.contact_requests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    name text NOT NULL,
    contact text NOT NULL,
    service text,
    about text,
    file_names text[] DEFAULT '{}'::text[] NOT NULL,
    consent_version text DEFAULT '2026-10-24'::text NOT NULL,
    status text DEFAULT 'new'::text NOT NULL,
    read_at timestamp with time zone,
    channel text,
    CONSTRAINT contact_requests_about_check CHECK ((char_length(about) <= 4000)),
    CONSTRAINT contact_requests_channel_check CHECK ((channel = ANY (ARRAY['direct'::text, 'vk'::text, 'other'::text]))),
    CONSTRAINT contact_requests_contact_check CHECK (((char_length(contact) >= 3) AND (char_length(contact) <= 254))),
    CONSTRAINT contact_requests_name_check CHECK (((char_length(name) >= 1) AND (char_length(name) <= 120))),
    CONSTRAINT contact_requests_service_check CHECK ((char_length(service) <= 120))
);

CREATE TABLE public.crm_activities (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    user_id uuid,
    user_name text,
    entity text NOT NULL,
    entity_id uuid NOT NULL,
    action text NOT NULL,
    detail text,
    CONSTRAINT crm_activities_entity_check CHECK ((entity = ANY (ARRAY['lead'::text, 'tender'::text, 'cold'::text, 'deal'::text, 'project'::text, 'client'::text])))
);

CREATE TABLE public.crm_clients (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    name text NOT NULL,
    contact_person text,
    "position" text,
    phone text,
    email text,
    messenger text,
    site text,
    legal_name text,
    inn text,
    address text,
    niche text,
    notes text,
    status text DEFAULT 'active'::text NOT NULL,
    owner_id uuid,
    owner_name text,
    CONSTRAINT crm_clients_status_check CHECK ((status = ANY (ARRAY['active'::text, 'paused'::text, 'archived'::text])))
);

CREATE TABLE public.crm_cold_companies (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    name text NOT NULL,
    contact text,
    region text,
    notes text,
    status text DEFAULT 'untouched'::text NOT NULL,
    next_contact_at date,
    owner_id uuid,
    owner_name text,
    deal_id uuid,
    next_step text,
    client_id uuid,
    phone text,
    niche text,
    segment text,
    address text,
    site text,
    site_url text,
    observation text,
    question text,
    call_result text,
    app text,
    launch text,
    launch_type text,
    check_reason text,
    check_note text,
    links jsonb DEFAULT '[]'::jsonb NOT NULL,
    list text,
    batch text,
    CONSTRAINT crm_cold_companies_status_check CHECK ((status = ANY (ARRAY['untouched'::text, 'no_answer'::text, 'talked'::text, 'kp_sent'::text, 'interested'::text, 'refused'::text, 'call_later'::text, 'not_fit'::text, 'do_not_call'::text])))
);

CREATE TABLE public.crm_deal_payments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    deal_id uuid,
    project_id uuid,
    name text NOT NULL,
    kind text DEFAULT 'other'::text NOT NULL,
    amount numeric NOT NULL,
    paid boolean DEFAULT false NOT NULL,
    paid_at timestamp with time zone,
    due date,
    due_on_delivery boolean DEFAULT false NOT NULL,
    "position" integer DEFAULT 0 NOT NULL,
    CONSTRAINT crm_deal_payments_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT crm_deal_payments_check CHECK (((deal_id IS NOT NULL) OR (project_id IS NOT NULL))),
    CONSTRAINT crm_deal_payments_kind_check CHECK ((kind = ANY (ARRAY['deposit'::text, 'balance'::text, 'other'::text])))
);

CREATE TABLE public.crm_deals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    title text NOT NULL,
    company text,
    contact text,
    amount numeric,
    stage text DEFAULT 'negotiations'::text NOT NULL,
    refuse_reason text,
    owner_id uuid,
    owner_name text,
    source text DEFAULT 'manual'::text NOT NULL,
    source_id uuid,
    notes text,
    next_step text,
    next_step_at date,
    service text,
    client_id uuid,
    CONSTRAINT crm_deals_service_check CHECK ((service = ANY (ARRAY['site'::text, 'shop'::text, 'app'::text, 'crm'::text, 'ads'::text, 'other'::text]))),
    CONSTRAINT crm_deals_source_check CHECK ((source = ANY (ARRAY['lead'::text, 'tender'::text, 'cold'::text, 'manual'::text]))),
    CONSTRAINT crm_deals_stage_check CHECK ((stage = ANY (ARRAY['negotiations'::text, 'kp_sent'::text, 'spec'::text, 'contract'::text, 'awaiting_deposit'::text, 'deposit_received'::text, 'awaiting_balance'::text, 'paid'::text, 'on_hold'::text, 'refused'::text])))
);

CREATE TABLE public.crm_expenses (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    spent_on date DEFAULT CURRENT_DATE NOT NULL,
    name text NOT NULL,
    category text DEFAULT 'other'::text NOT NULL,
    amount numeric NOT NULL,
    note text,
    created_by uuid,
    created_name text,
    CONSTRAINT crm_expenses_amount_check CHECK ((amount > (0)::numeric))
);

CREATE TABLE public.crm_files (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    entity text NOT NULL,
    entity_id uuid NOT NULL,
    name text NOT NULL,
    path text NOT NULL,
    size bigint DEFAULT 0 NOT NULL,
    uploaded_by uuid,
    uploaded_name text,
    category text,
    CONSTRAINT crm_files_entity_check CHECK ((entity = ANY (ARRAY['lead'::text, 'tender'::text, 'cold'::text, 'deal'::text, 'project'::text, 'client'::text, 'template'::text])))
);

CREATE TABLE public.crm_leads (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    name text NOT NULL,
    contact text NOT NULL,
    company text,
    message text,
    channel text DEFAULT 'other'::text NOT NULL,
    status text DEFAULT 'new'::text NOT NULL,
    owner_id uuid,
    owner_name text,
    deal_id uuid,
    source_kind text DEFAULT 'manual'::text NOT NULL,
    source_id uuid,
    notes text,
    next_step text,
    next_step_at date,
    client_id uuid,
    CONSTRAINT crm_leads_channel_check CHECK ((channel = ANY (ARRAY['direct'::text, 'vk'::text, 'referral'::text, 'other'::text]))),
    CONSTRAINT crm_leads_source_kind_check CHECK ((source_kind = ANY (ARRAY['site_form'::text, 'site_brief'::text, 'manual'::text]))),
    CONSTRAINT crm_leads_status_check CHECK ((status = ANY (ARRAY['new'::text, 'taken'::text, 'contacted'::text, 'deal'::text, 'no_answer'::text, 'not_client'::text])))
);

CREATE TABLE public.crm_project_stages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    project_id uuid NOT NULL,
    name text NOT NULL,
    due date,
    done boolean DEFAULT false NOT NULL,
    "position" integer DEFAULT 0 NOT NULL
);

CREATE TABLE public.crm_projects (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    name text NOT NULL,
    deal_id uuid,
    stage text DEFAULT 'start'::text NOT NULL,
    deadline date,
    amount numeric,
    CONSTRAINT crm_projects_stage_check CHECK ((stage = ANY (ARRAY['start'::text, 'design'::text, 'development'::text, 'review'::text, 'delivered'::text])))
);

CREATE TABLE public.crm_tenders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    title text NOT NULL,
    customer text,
    platform text DEFAULT 'b2b-center'::text NOT NULL,
    amount numeric,
    deadline date,
    status text DEFAULT 'found'::text NOT NULL,
    notes text,
    owner_id uuid,
    owner_name text,
    deal_id uuid,
    link text,
    next_step text,
    next_step_at date,
    CONSTRAINT crm_tenders_platform_check CHECK ((platform = ANY (ARRAY['b2b-center'::text, 'workspace'::text, 'other'::text]))),
    CONSTRAINT crm_tenders_status_check CHECK ((status = ANY (ARRAY['found'::text, 'studying'::text, 'preparing'::text, 'submitted'::text, 'waiting'::text, 'won'::text, 'not_participating'::text, 'lost'::text])))
);

ALTER TABLE ONLY public.brief_submissions
    ADD CONSTRAINT brief_submissions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.contact_requests
    ADD CONSTRAINT contact_requests_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.crm_activities
    ADD CONSTRAINT crm_activities_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.crm_clients
    ADD CONSTRAINT crm_clients_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.crm_cold_companies
    ADD CONSTRAINT crm_cold_companies_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.crm_deal_payments
    ADD CONSTRAINT crm_deal_payments_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.crm_deals
    ADD CONSTRAINT crm_deals_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.crm_expenses
    ADD CONSTRAINT crm_expenses_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.crm_files
    ADD CONSTRAINT crm_files_path_key UNIQUE (path);

ALTER TABLE ONLY public.crm_files
    ADD CONSTRAINT crm_files_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.crm_leads
    ADD CONSTRAINT crm_leads_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.crm_project_stages
    ADD CONSTRAINT crm_project_stages_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.crm_projects
    ADD CONSTRAINT crm_projects_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.crm_tenders
    ADD CONSTRAINT crm_tenders_pkey PRIMARY KEY (id);

CREATE INDEX crm_activities_created_idx ON public.crm_activities USING btree (created_at DESC);

CREATE INDEX crm_activities_entity_id_idx ON public.crm_activities USING btree (entity_id, created_at DESC);

CREATE INDEX crm_activities_record_idx ON public.crm_activities USING btree (entity, entity_id, created_at DESC);

CREATE INDEX crm_cold_client_id_idx ON public.crm_cold_companies USING btree (client_id);

CREATE INDEX crm_cold_next_contact_idx ON public.crm_cold_companies USING btree (next_contact_at);

CREATE INDEX crm_cold_owner_idx ON public.crm_cold_companies USING btree (owner_id);

CREATE INDEX crm_cold_segment_idx ON public.crm_cold_companies USING btree (segment);

CREATE INDEX crm_cold_status_idx ON public.crm_cold_companies USING btree (status);

CREATE INDEX crm_deal_payments_deal_idx ON public.crm_deal_payments USING btree (deal_id, "position");

CREATE INDEX crm_deal_payments_due_idx ON public.crm_deal_payments USING btree (due) WHERE (NOT paid);

CREATE INDEX crm_deal_payments_project_idx ON public.crm_deal_payments USING btree (project_id, "position");

CREATE INDEX crm_deals_client_id_idx ON public.crm_deals USING btree (client_id);

CREATE INDEX crm_deals_created_idx ON public.crm_deals USING btree (created_at DESC);

CREATE INDEX crm_deals_owner_idx ON public.crm_deals USING btree (owner_id);

CREATE INDEX crm_deals_stage_idx ON public.crm_deals USING btree (stage);

CREATE INDEX crm_expenses_spent_on_idx ON public.crm_expenses USING btree (spent_on DESC, id);

CREATE INDEX crm_files_record_idx ON public.crm_files USING btree (entity, entity_id, created_at DESC);

CREATE INDEX crm_leads_client_id_idx ON public.crm_leads USING btree (client_id);

CREATE INDEX crm_leads_created_idx ON public.crm_leads USING btree (created_at DESC);

CREATE INDEX crm_leads_owner_idx ON public.crm_leads USING btree (owner_id);

CREATE INDEX crm_leads_status_created_idx ON public.crm_leads USING btree (status, created_at DESC);

CREATE INDEX crm_project_stages_project_idx ON public.crm_project_stages USING btree (project_id, "position");

CREATE INDEX crm_projects_deal_id_idx ON public.crm_projects USING btree (deal_id);

CREATE INDEX crm_projects_stage_idx ON public.crm_projects USING btree (stage);

CREATE INDEX crm_tenders_owner_idx ON public.crm_tenders USING btree (owner_id);

CREATE INDEX crm_tenders_status_deadline_idx ON public.crm_tenders USING btree (status, deadline);

CREATE TRIGGER crm_leads_from_brief AFTER INSERT ON public.brief_submissions FOR EACH ROW EXECUTE FUNCTION public.crm_lead_from_brief();

CREATE TRIGGER crm_leads_from_contact_request AFTER INSERT ON public.contact_requests FOR EACH ROW EXECUTE FUNCTION public.crm_lead_from_contact_request();

ALTER TABLE ONLY public.crm_cold_companies
    ADD CONSTRAINT crm_cold_companies_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.crm_clients(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.crm_deal_payments
    ADD CONSTRAINT crm_deal_payments_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES public.crm_deals(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.crm_deal_payments
    ADD CONSTRAINT crm_deal_payments_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.crm_projects(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.crm_deals
    ADD CONSTRAINT crm_deals_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.crm_clients(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.crm_leads
    ADD CONSTRAINT crm_leads_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.crm_clients(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.crm_project_stages
    ADD CONSTRAINT crm_project_stages_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.crm_projects(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.crm_projects
    ADD CONSTRAINT crm_projects_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES public.crm_deals(id) ON DELETE SET NULL;
