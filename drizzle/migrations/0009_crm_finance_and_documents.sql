CREATE TABLE public.crm_expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  spent_on date NOT NULL DEFAULT CURRENT_DATE,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'other',
  amount numeric NOT NULL CHECK (amount > 0),
  note text,
  created_by uuid,
  created_name text
);
CREATE INDEX crm_expenses_spent_on_idx ON public.crm_expenses (spent_on DESC, id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crm_expenses TO authenticated;
GRANT ALL ON public.crm_expenses TO service_role;
ALTER TABLE public.crm_expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read expenses" ON public.crm_expenses FOR SELECT TO authenticated USING ((select public.is_staff()));
CREATE POLICY "Staff add expenses" ON public.crm_expenses FOR INSERT TO authenticated WITH CHECK ((select public.is_staff()));
CREATE POLICY "Staff edit expenses" ON public.crm_expenses FOR UPDATE TO authenticated USING ((select public.is_staff())) WITH CHECK ((select public.is_staff()));
CREATE POLICY "Admin delete expenses" ON public.crm_expenses FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));

ALTER TABLE public.crm_files ADD COLUMN category text;
ALTER TABLE public.crm_files DROP CONSTRAINT crm_files_entity_check;
ALTER TABLE public.crm_files ADD CONSTRAINT crm_files_entity_check CHECK (entity = ANY (ARRAY['lead','tender','cold','deal','project','client','template']));
CREATE INDEX IF NOT EXISTS crm_files_entity_idx ON public.crm_files (entity, entity_id);