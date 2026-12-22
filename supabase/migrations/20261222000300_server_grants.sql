-- FEATURE: database | OWNER: Alexander | STATUS: built
-- What the app server may do, written out. Older Supabase projects grant the service role everything
-- by default; new ones grant nothing, and there every report would be refused without these lines.
-- On an older project they change nothing. Tested by tests/db/newProject.test.ts.

grant select, insert on public.reports to service_role;            -- filing, the spam limit, /me, seeding
grant select, insert, update on public.profiles to service_role;   -- adding staff logins, seeding
grant select on public.barangays to service_role;                  -- seeding
grant select on public.public_hidden_reports to service_role;       -- read by the trigger that merges duplicates
-- Called by the triggers that run as the server when a report is filed.
grant execute on function
  public.barangay_at(double precision, double precision),
  public.default_responder(public.report_category),
  public.photo_hash_seen(text, uuid)
to service_role;
