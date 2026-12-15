CREATE TABLE public.crm_clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  contact_person text,
  position text,
  phone text,
  email text,
  messenger text,
  site text,
  legal_name text,
  inn text,
  address text,
  niche text,
  notes text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','archived')),
  owner_id uuid,
  owner_name text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crm_clients TO authenticated;
GRANT ALL ON public.crm_clients TO service_role;
ALTER TABLE public.crm_clients ENABLE ROW LEVEL SECURITY;
CREATE POLICY crm_clients_staff_read ON public.crm_clients FOR SELECT TO authenticated USING ((SELECT public.is_staff()));
CREATE POLICY crm_clients_staff_insert ON public.crm_clients FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY crm_clients_staff_update ON public.crm_clients FOR UPDATE TO authenticated USING ((SELECT public.is_staff())) WITH CHECK ((SELECT public.is_staff()));
CREATE POLICY crm_clients_admin_delete ON public.crm_clients FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

ALTER TABLE public.crm_leads ADD COLUMN client_id uuid REFERENCES public.crm_clients(id) ON DELETE SET NULL;
ALTER TABLE public.crm_deals ADD COLUMN client_id uuid REFERENCES public.crm_clients(id) ON DELETE SET NULL;
ALTER TABLE public.crm_cold_companies
  ADD COLUMN client_id uuid REFERENCES public.crm_clients(id) ON DELETE SET NULL,
  ADD COLUMN phone text,
  ADD COLUMN niche text,
  ADD COLUMN segment text,
  ADD COLUMN address text,
  ADD COLUMN site text,
  ADD COLUMN site_url text,
  ADD COLUMN observation text,
  ADD COLUMN question text,
  ADD COLUMN call_result text,
  ADD COLUMN app text,
  ADD COLUMN launch text,
  ADD COLUMN launch_type text,
  ADD COLUMN check_reason text,
  ADD COLUMN check_note text,
  ADD COLUMN links jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN list text,
  ADD COLUMN batch text;

CREATE INDEX crm_leads_client_id_idx ON public.crm_leads (client_id);
CREATE INDEX crm_deals_client_id_idx ON public.crm_deals (client_id);
CREATE INDEX crm_cold_client_id_idx ON public.crm_cold_companies (client_id);
CREATE INDEX crm_cold_segment_idx ON public.crm_cold_companies (segment);

ALTER TABLE public.crm_cold_companies DROP CONSTRAINT crm_cold_companies_status_check;
ALTER TABLE public.crm_cold_companies ADD CONSTRAINT crm_cold_companies_status_check
  CHECK (status IN ('untouched','no_answer','talked','kp_sent','interested','refused','call_later','not_fit','do_not_call'));

ALTER TABLE public.crm_activities DROP CONSTRAINT crm_activities_entity_check;
ALTER TABLE public.crm_activities ADD CONSTRAINT crm_activities_entity_check
  CHECK (entity IN ('lead','tender','cold','deal','project','client'));
ALTER TABLE public.crm_files DROP CONSTRAINT crm_files_entity_check;
ALTER TABLE public.crm_files ADD CONSTRAINT crm_files_entity_check
  CHECK (entity IN ('lead','tender','cold','deal','project','client'));