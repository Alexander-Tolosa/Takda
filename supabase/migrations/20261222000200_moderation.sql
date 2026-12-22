-- FEATURE: moderation | OWNER: Alexander | STATUS: built
-- Takda: what a public pilot needs to answer an abusive or private photo, and a lost staff phone.
--  1. Administrators: a right set by hand in SQL, never by the app.
--  2. Staff logins can be disabled, and a password reset ends every older sign-in.
--  3. An administrator can hide a report's photos or the whole report, with a reason, and restore it.
--     Nothing is deleted and no status or clock changes. Hiding is itself public.

-- 1 and 2. Staff logins ----------------------------------------------------------------
alter table public.profiles
  add column is_admin boolean not null default false,
  add column disabled_at timestamptz,
  add column signed_out_before timestamptz,  -- sign-ins older than this no longer count
  add constraint admins_are_city_office check (not is_admin or responder = 'city_office');

-- The caller's profile, or nothing when the login is disabled or its sign-in is too old. Everything
-- staff may do goes through here. Resetting a password does not promise to end open sessions, and an
-- access token works until it expires, so the time of the sign-in is checked instead. It comes from
-- the token's `amr` claim, which a refresh keeps. No claim after a reset means refused. The
-- claim has whole seconds, so a sign-in within the second of the reset is refused too.
create function public.active_profile()
returns setof public.profiles language sql stable security definer set search_path = '' as $$
  select p.*
  from public.profiles p
  where p.id = auth.uid()
    and p.disabled_at is null
    and (p.signed_out_before is null
         or (select min((entry ->> 'timestamp')::bigint)
             from pg_catalog.jsonb_array_elements(
               case when jsonb_typeof(auth.jwt() -> 'amr') = 'array' then auth.jwt() -> 'amr' else '[]'::jsonb end) entry
            ) > extract(epoch from p.signed_out_before))
$$;

-- The app reads this row to decide who is signed in, so a disabled login is out at once.
drop policy "staff read their own profile" on public.profiles;
create policy "staff read their own active profile" on public.profiles
  for select to authenticated using (id in (select a.id from public.active_profile() a));

create function public.require_admin()
returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.active_profile() p where p.is_admin) then
    raise exception 'not an administrator' using errcode = '42501';
  end if;
end
$$;

-- Only barangay logins, so an administrator cannot lock out the city office or a utility.
create function public.staff_accounts()
returns table (id uuid, barangay_name text, disabled_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_admin();
  return query
    select p.id, b.name, p.disabled_at
    from public.profiles p
    join public.barangays b on b.id = p.barangay_id
    order by b.name, p.id;
end
$$;

create function public.set_staff_disabled(p_staff_id uuid, p_disabled boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_admin();
  -- Disabling also ends open sign-ins, so enabling the login later does not revive a lost phone.
  update public.profiles
  set disabled_at = case when p_disabled then coalesce(disabled_at, now()) end,
      signed_out_before = case when p_disabled then now() else signed_out_before end
  where id = p_staff_id and responder = 'barangay';
  if not found then
    raise exception 'staff_not_found';
  end if;
end
$$;

-- Called after the app sets a temporary password.
create function public.end_staff_sessions(p_staff_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_admin();
  update public.profiles set signed_out_before = now() where id = p_staff_id and responder = 'barangay';
  if not found then
    raise exception 'staff_not_found';
  end if;
end
$$;

-- 3. Hiding ------------------------------------------------------------------------------
create type public.hide_scope as enum ('photos', 'report');
create type public.hide_reason as enum ('private', 'offensive', 'not_a_problem', 'wrong_photo');

-- What is hidden now. A row is removed to restore; the events below keep the history. It is a table
-- of its own so that guard_report_update stays as it is: a fixed report still cannot be changed.
create table public.report_hides (
  report_id  uuid not null references public.reports (id),
  scope      public.hide_scope not null,
  reason     public.hide_reason not null,
  created_at timestamptz not null default now(),
  primary key (report_id, scope)
);
alter table public.report_hides enable row level security;  -- no policies: no direct access
revoke all on public.report_hides from anon, authenticated, service_role;

alter table public.report_events
  add column hide_reason public.hide_reason,
  add constraint hide_is_explained check (kind not in ('photos_hidden', 'report_hidden') or hide_reason is not null);

-- Reports hidden as a whole. Hiding an original also hides the reports merged into it. Public on
-- purpose, without any content, so nothing can be hidden quietly.
create view public.public_hidden_reports as
  select distinct on (r.id) r.id, h.reason, h.created_at as hidden_at
  from public.reports r
  join public.report_hides h on h.scope = 'report' and h.report_id in (r.id, r.duplicate_of)
  where r.withdrawn_at is null
  order by r.id, h.created_at;

-- Hiding photos covers the photos the report and its merged reports had at that moment. A photo that
-- comes later, such as the staff's proof of the repair, is shown. Written without a join on purpose: a
-- view with one stops being a simple view, and the refusal to write to it would no longer be about rights.
create or replace view public.public_reports as
  select r.id, r.category, r.note,
         extensions.st_y(r.location::extensions.geometry) as lat,
         extensions.st_x(r.location::extensions.geometry) as lng,
         r.barangay_id, r.responder, r.status, r.created_at, r.acknowledged_at, r.fixed_at,
         r.duplicate_of,
         case when not exists (select 1 from public.report_hides h
                               where h.scope = 'photos' and h.report_id in (r.id, r.duplicate_of) and h.created_at >= r.created_at)
           then r.before_photo end as before_photo,
         case when not exists (select 1 from public.report_hides h
                               where h.scope = 'photos' and h.report_id in (r.id, r.duplicate_of) and h.created_at >= r.fixed_at)
           then r.after_photo end as after_photo,
         floor(extract(epoch from coalesce(r.fixed_at, now()) - r.created_at))::int as age_seconds,
         r.far_from_pin, r.photo_in_app, r.photo_distance_m,
         r.photo_reused,
         exists (select 1 from public.report_hides h
                 where h.scope = 'photos' and h.report_id in (r.id, r.duplicate_of)
                   and ((r.before_photo is not null and h.created_at >= r.created_at)
                     or (r.after_photo is not null and h.created_at >= r.fixed_at))) as photos_hidden
  from public.reports r
  where r.withdrawn_at is null
    and not exists (select 1 from public.public_hidden_reports h where h.id = r.id);

create or replace view public.public_report_events as
  select id, report_id, kind, from_responder, to_responder, public_note, created_at, hide_reason
  from public.report_events e
  where not exists (select 1 from public.reports r where r.id = e.report_id and r.withdrawn_at is not null)
    and not exists (select 1 from public.public_hidden_reports h where h.id = e.report_id);

create or replace view public.public_board as
  select pr.id, pr.category, pr.note, pr.lat, pr.lng, pr.barangay_id, b.name as barangay_name,
         pr.responder, pr.status, pr.created_at, pr.acknowledged_at, pr.fixed_at, pr.age_seconds,
         pr.duplicate_of, pr.far_from_pin, pr.photo_in_app, pr.photo_distance_m,
         (select count(distinct d.device_hash)
          from public.reports o
          join public.reports d on d.duplicate_of = o.id
          where o.id = pr.id and d.withdrawn_at is null
            and not exists (select 1 from public.public_hidden_reports h where h.id = d.id)
            and d.device_hash <> o.device_hash)::int as confirmations
  from public.public_reports pr
  join public.barangays b on b.id = pr.barangay_id
  where pr.duplicate_of is null;


-- An abusive report would bend the medians, so hidden reports leave them. /stats says how many.
create or replace view public.public_category_stats as
  select category,
         round((percentile_cont(0.5) within group (
           order by extract(epoch from coalesce(fixed_at, now()) - created_at) / 86400))::numeric, 1)
           as median_days,
         count(*)::int as reports
  from public.reports r
  where duplicate_of is null and withdrawn_at is null
    and not exists (select 1 from public.public_hidden_reports h where h.id = r.id)
  group by category;

create view public.public_hidden_counts as
  select (select count(*) from public.public_hidden_reports)::int as reports,
         (select count(*) from public.public_reports where photos_hidden)::int as photos;

revoke all on public.public_hidden_reports, public.public_hidden_counts from anon, authenticated;
grant select on public.public_hidden_reports, public.public_hidden_counts to anon, authenticated;

-- A new report never joins a hidden one: it would vanish with it.
create or replace function public.merge_duplicate()
returns trigger language plpgsql set search_path = '' as $$
begin
  -- Only new, open reports merge. Seed data may insert old fixed reports that must stay on their own.
  if new.duplicate_of is null and new.status = 'received' then
    perform public.lock_category(new.category);
    select r.id into new.duplicate_of
    from public.reports r
    where r.category = new.category
      and r.status <> 'fixed'
      and r.withdrawn_at is null
      and not exists (select 1 from public.public_hidden_reports h where h.id = r.id)
      and r.duplicate_of is null  -- link to the original, never to another duplicate
      and extensions.st_dwithin(r.location, new.location, 30)
    order by r.created_at
    limit 1;
  end if;
  return new;
end
$$;

-- Staff cannot act on a report hidden as a whole. With only its photos hidden they still can.
create or replace function public.lock_held_report(p_report_id uuid)
returns public.reports language plpgsql security definer set search_path = '' as $$
declare
  report public.reports;
begin
  select r.* into report
  from public.reports r
  join public.active_profile() p
    on p.responder = r.responder
   -- Barangay staff are further limited to their own barangay.
   and (p.responder <> 'barangay' or p.barangay_id = r.barangay_id)
  where r.id = p_report_id
    and r.withdrawn_at is null
    and not exists (select 1 from public.public_hidden_reports h where h.id = r.id)
  for update of r;

  if not found then
    raise exception 'report not held by you' using errcode = '42501';
  end if;
  return report;
end
$$;

create or replace function public.office_category_stats()
returns table (category public.report_category, open_count int, fixed_count int, median_days numeric)
language sql stable security definer set search_path = '' as $$
  select r.category,
         (count(*) filter (where r.status <> 'fixed'))::int,
         (count(*) filter (where r.status = 'fixed'))::int,
         round((percentile_cont(0.5) within group (
           order by extract(epoch from coalesce(r.fixed_at, now()) - r.created_at) / 86400))::numeric, 1)
  from public.reports r
  join public.active_profile() p
    on p.responder = r.responder
   and (p.responder <> 'barangay' or p.barangay_id = r.barangay_id)
  -- A merged report is a confirmation of its original, not a second problem.
  where r.duplicate_of is null and r.withdrawn_at is null
    and not exists (select 1 from public.public_hidden_reports h where h.id = r.id)
  group by r.category
$$;

create or replace function public.office_weekly()
returns table (week_start date, filed int, closed int)
language sql stable security definer set search_path = '' as $$
  with held as (
    select r.created_at, r.fixed_at
    from public.reports r
    join public.active_profile() p
      on p.responder = r.responder
     and (p.responder <> 'barangay' or p.barangay_id = r.barangay_id)
    where r.duplicate_of is null and r.withdrawn_at is null
      and not exists (select 1 from public.public_hidden_reports h where h.id = r.id)
  ),
  weeks as (
    select (generate_series(
      date_trunc('week', now() at time zone 'Asia/Manila') - interval '7 weeks',
      date_trunc('week', now() at time zone 'Asia/Manila'),
      interval '1 week'))::date as w
  )
  select w,
         (select count(*)::int from held where date_trunc('week', created_at at time zone 'Asia/Manila')::date = w),
         (select count(*)::int from held where fixed_at is not null and date_trunc('week', fixed_at at time zone 'Asia/Manila')::date = w)
  from weeks
  order by w
$$;

create function public.hide_report(p_report_id uuid, p_scope public.hide_scope, p_reason public.hide_reason)
returns void language plpgsql security definer set search_path = '' as $$
declare
  report public.reports;
begin
  perform public.require_admin();
  -- A neighbour may be joining this report right now: take turns, as filing does.
  perform public.lock_category(r.category) from public.reports r where r.id = p_report_id;
  select r.* into report from public.reports r where r.id = p_report_id and r.withdrawn_at is null for update;
  if not found then
    raise exception 'report_not_found';
  end if;
  if p_scope = 'photos' and not exists (
    select 1 from public.reports r
    where (r.id = p_report_id or r.duplicate_of = p_report_id)
      and coalesce(r.before_photo, r.after_photo) is not null
  ) then
    raise exception 'no_photo';
  end if;
  -- Hiding photos again covers the ones added since.
  insert into public.report_hides (report_id, scope, reason) values (p_report_id, p_scope, p_reason)
  on conflict (report_id, scope) do update set reason = excluded.reason, created_at = now();
  insert into public.report_events (report_id, kind, hide_reason, actor_id)
  values (p_report_id, (p_scope::text || '_hidden')::public.report_event_kind, p_reason, auth.uid());
end
$$;

create function public.restore_report(p_report_id uuid, p_scope public.hide_scope)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_admin();
  delete from public.report_hides h where h.report_id = p_report_id and h.scope = p_scope;
  if not found then
    raise exception 'not_hidden';
  end if;
  insert into public.report_events (report_id, kind, actor_id)
  values (p_report_id, (p_scope::text || '_restored')::public.report_event_kind, auth.uid());
end
$$;

-- What the moderation page shows: one report by id, or every report with something hidden. The office
-- lists cannot serve it, because they show only what an office holds and never what is hidden.
create function public.moderation_reports(p_report_id uuid default null)
returns table (
  id uuid, category public.report_category, note text, barangay_name text, status public.report_status,
  created_at timestamptz, duplicate_of uuid, before_photo text, after_photo text,
  photos_reason public.hide_reason, report_reason public.hide_reason, hidden_with_original boolean, newer_photos boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_admin();
  return query
    select r.id, r.category, r.note, b.name, r.status, r.created_at, r.duplicate_of, r.before_photo, r.after_photo,
           p.reason, w.reason,
           exists (select 1 from public.report_hides o where o.report_id = r.duplicate_of),
           -- Photos are hidden here, yet one is public: it was added after. Hiding again covers it.
           p.report_id is not null and exists (
             select 1 from public.public_reports v
             where (v.id = r.id or v.duplicate_of = r.id) and coalesce(v.before_photo, v.after_photo) is not null)
    from public.reports r
    join public.barangays b on b.id = r.barangay_id
    left join public.report_hides p on p.report_id = r.id and p.scope = 'photos'
    left join public.report_hides w on w.report_id = r.id and w.scope = 'report'
    where r.withdrawn_at is null
      and case when p_report_id is null then p.report_id is not null or w.report_id is not null
               else r.id = p_report_id end
    order by greatest(p.created_at, w.created_at) desc nulls last;
end
$$;

-- Photo files that sit in the wrong bucket: hidden or withdrawn ones still public, restored ones still
-- private. Worked out from what is true now, so running the move again is always a safe retry. A file
-- that any visible report uses stays public (the demo reports share two photos).
create function public.photos_out_of_place()
returns table (path text, make_public boolean) language sql stable security definer set search_path = '' as $$
  with used as (
    select r.before_photo as path, v.before_photo is not null as shown
    from public.reports r left join public.public_reports v on v.id = r.id
    union all
    select r.after_photo, v.after_photo is not null
    from public.reports r left join public.public_reports v on v.id = r.id
  ),
  photo as (select u.path, bool_or(u.shown) as shown from used u where u.path is not null group by u.path)
  select photo.path, photo.shown
  from photo
  join storage.objects o
    on o.name = photo.path
   and o.bucket_id = case when photo.shown then 'hidden-photos' else 'report-photos' end
$$;

-- Access ---------------------------------------------------------------------------------
revoke execute on function
  public.active_profile(),
  public.require_admin(),
  public.staff_accounts(),
  public.set_staff_disabled(uuid, boolean),
  public.end_staff_sessions(uuid),
  public.hide_report(uuid, public.hide_scope, public.hide_reason),
  public.restore_report(uuid, public.hide_scope),
  public.moderation_reports(uuid),
  public.photos_out_of_place()
from public, anon, authenticated;
-- Each checks for an administrator itself; active_profile returns only the caller's own row.
grant execute on function
  public.active_profile(),
  public.staff_accounts(),
  public.set_staff_disabled(uuid, boolean),
  public.end_staff_sessions(uuid),
  public.hide_report(uuid, public.hide_scope, public.hide_reason),
  public.restore_report(uuid, public.hide_scope),
  public.moderation_reports(uuid)
to authenticated;
grant execute on function public.photos_out_of_place() to service_role;
