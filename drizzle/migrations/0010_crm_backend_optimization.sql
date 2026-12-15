ALTER POLICY "Admin assigns roles" ON public.user_roles
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
ALTER POLICY "Admin removes roles" ON public.user_roles
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) AND user_id <> (SELECT auth.uid()));
ALTER POLICY "Own or admin reads roles" ON public.user_roles
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Own or admin reads profiles" ON public.profiles
  USING (id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
ALTER POLICY "Own or admin updates profile" ON public.profiles
  USING (id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK (id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Staff read requests" ON public.contact_requests USING ((SELECT public.is_staff()));
ALTER POLICY "Staff update requests" ON public.contact_requests
  USING ((SELECT public.is_staff())) WITH CHECK ((SELECT public.is_staff()));
ALTER POLICY "Staff read briefs" ON public.brief_submissions USING ((SELECT public.is_staff()));

DROP INDEX IF EXISTS public.crm_files_entity_idx;
CREATE INDEX IF NOT EXISTS crm_activities_entity_id_idx ON public.crm_activities (entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS crm_leads_created_idx ON public.crm_leads (created_at DESC);
CREATE INDEX IF NOT EXISTS crm_deals_created_idx ON public.crm_deals (created_at DESC);

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.crm_lead_from_brief() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.crm_lead_from_contact_request() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;