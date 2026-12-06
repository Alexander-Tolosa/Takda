-- FEATURE: fix-check | OWNER: Alexander | STATUS: built
-- "Still broken": a resident who filed or confirmed a report can say its fix did not hold.
-- It is a public count and nothing more. It never changes status, never reopens a report and
-- never touches the clock (CLAUDE.md rules 1 and 2), so staff keep closing and residents check.

create table public.fix_flags (
  report_id   uuid not null references public.reports (id),
  device_hash text not null,                  -- like reports.device_hash: never exposed
  created_at  timestamptz not null default now(),
  -- One flag per device per report, so a tap repeated or sent twice counts once.
  primary key (report_id, device_hash)
);

alter table public.fix_flags enable row level security;  -- no policies: no direct access
revoke all on public.fix_flags from anon, authenticated, service_role;

-- Who may flag, decided here so no screen can get it wrong. Only the original report counts: a
-- merged report points at it through duplicate_of. The device must have filed the original or
-- one of the reports merged into it, which is "filed or confirmed" without any account.
--   unavailable: not fixed yet, a merged report, or this device never took part
--   can_flag:    may flag now
--   flagged:     already flagged
create function public.fix_flag_state(p_report_id uuid, p_device_hash text)
returns text language sql stable security definer set search_path = '' as $$
  select case
    when not exists (
      select 1 from public.reports r
      where r.id = p_report_id and r.status = 'fixed' and r.duplicate_of is null
    ) then 'unavailable'
    when exists (
      select 1 from public.fix_flags f
      where f.report_id = p_report_id and f.device_hash = p_device_hash
    ) then 'flagged'
    when exists (
      select 1 from public.reports r
      where (r.id = p_report_id or r.duplicate_of = p_report_id) and r.device_hash = p_device_hash
    ) then 'can_flag'
    else 'unavailable'
  end
$$;

create function public.flag_still_broken(p_report_id uuid, p_device_hash text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  state text := public.fix_flag_state(p_report_id, p_device_hash);
begin
  if state = 'unavailable' then
    raise exception 'not_eligible';
  end if;
  -- 'flagged' falls through: a second tap is not an error, it just does not count twice.
  insert into public.fix_flags (report_id, device_hash)
  values (p_report_id, p_device_hash)
  on conflict do nothing;
end
$$;

-- Counts only. The hashes stay in the table.
create view public.public_still_broken as
  select report_id, count(*)::int as flags
  from public.fix_flags
  group by report_id;

revoke all on public.public_still_broken from anon, authenticated;
grant select on public.public_still_broken to anon, authenticated;

-- Only the app server calls these, with the hash it computed from the device cookie.
revoke execute on function
  public.fix_flag_state(uuid, text),
  public.flag_still_broken(uuid, text)
from public, anon, authenticated;
grant execute on function
  public.fix_flag_state(uuid, text),
  public.flag_still_broken(uuid, text)
to service_role;
