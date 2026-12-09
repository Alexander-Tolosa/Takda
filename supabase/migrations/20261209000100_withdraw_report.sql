-- FEATURE: withdraw | OWNER: Alexander | STATUS: built
-- Takda: a resident can withdraw a report they filed by mistake. It is a withdrawal, not a delete:
-- the row and its events stay (rule 4), and the report leaves every public and staff list. The
-- status words do not change (rule 8) and nothing reopens or restarts a clock.
--
-- Who may withdraw, checked here so no screen can get it wrong:
--  * an original report: only the phone that filed it, only while it is still Received, and only
--    while nobody has confirmed it (a confirmation is someone else relying on it);
--  * a confirmation: the phone that sent it, while the original is not Fixed. This takes that
--    phone's confirmations of the original back, and the original is left alone.
-- A withdrawn report still counts toward the spam limit, so withdrawing is not a way around it.

alter type public.report_event_kind add value 'withdrawn';

alter table public.reports add column withdrawn_at timestamptz;

-- Only unresolved reports may be withdrawn, and a withdrawal is final.
create or replace function public.guard_report_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.withdrawn_at is not null then
    raise exception 'a withdrawn report cannot be changed';
  end if;
  if old.status = 'fixed' then
    raise exception 'a fixed report cannot be changed';
  end if;

  if row(new.id, new.category, new.note, new.location::text, new.barangay_id,
         new.created_at, new.duplicate_of, new.device_hash,
         new.far_from_pin, new.photo_in_app, new.photo_distance_m)
     is distinct from
     row(old.id, old.category, old.note, old.location::text, old.barangay_id,
         old.created_at, old.duplicate_of, old.device_hash,
         old.far_from_pin, old.photo_in_app, old.photo_distance_m)
     or (old.before_photo is not null and new.before_photo is distinct from old.before_photo)
     or (old.before_phash is not null and new.before_phash is distinct from old.before_phash)
     or (new.status = old.status
         and (new.after_phash, new.photo_reused) is distinct from (old.after_phash, old.photo_reused))
  then
    raise exception 'details given when the report was filed cannot be changed';
  end if;

  if new.status <> old.status and not public.can_move(old.status, new.status) then
    raise exception 'a report cannot move from % to %', old.status, new.status;
  end if;
  if new.withdrawn_at is not null and old.status <> 'received' then
    raise exception 'only a received report can be withdrawn';
  end if;

  -- The database clock stamps these. Any value sent by the caller is ignored.
  new.acknowledged_at := case
    when new.status = 'acknowledged' and old.status = 'received' then now()
    else old.acknowledged_at
  end;
  new.fixed_at := case when new.status = 'fixed' then now() else old.fixed_at end;
  new.withdrawn_at := case when new.withdrawn_at is not null then now() else null end;
  return new;
end
$$;

create or replace function public.log_report_update()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.withdrawn_at is not null and old.withdrawn_at is null then
    insert into public.report_events (report_id, kind) values (new.id, 'withdrawn');
  end if;
  if new.status <> old.status then
    insert into public.report_events (report_id, kind, actor_id)
    values (new.id, new.status::text::public.report_event_kind, auth.uid());
  end if;
  if new.responder <> old.responder then
    -- refer_report passes the note in a transaction-local setting. Without one,
    -- the referral_is_explained constraint rejects the whole change.
    insert into public.report_events (report_id, kind, from_responder, to_responder, public_note, actor_id)
    values (new.id, 'referred', old.responder, new.responder,
            nullif(current_setting('takda.public_note', true), ''), auth.uid());
    perform set_config('takda.public_note', '', true);
  end if;
  return null;
end
$$;

-- Staff can never act on a withdrawn report.
create or replace function public.lock_held_report(p_report_id uuid)
returns public.reports language plpgsql security definer set search_path = '' as $$
declare
  report public.reports;
begin
  select r.* into report
  from public.reports r
  join public.profiles p
    on p.id = auth.uid()
   and p.responder = r.responder
   -- Barangay staff are further limited to their own barangay.
   and (p.responder <> 'barangay' or p.barangay_id = r.barangay_id)
  where r.id = p_report_id
    and r.withdrawn_at is null
  for update of r;

  if not found then
    raise exception 'report not held by you' using errcode = '42501';
  end if;
  return report;
end
$$;

-- A withdrawn report is not a candidate for a new report to join.
create or replace function public.merge_duplicate()
returns trigger language plpgsql set search_path = '' as $$
begin
  -- Only new, open reports merge. Seed data may insert old fixed reports that must stay on their own.
  if new.duplicate_of is null and new.status = 'received' then
    select r.id into new.duplicate_of
    from public.reports r
    where r.category = new.category
      and r.status <> 'fixed'
      and r.withdrawn_at is null
      and r.duplicate_of is null  -- link to the original, never to another duplicate
      and extensions.st_dwithin(r.location, new.location, 30)
    order by r.created_at
    limit 1;
  end if;
  return new;
end
$$;

-- Every public and staff list reads these, so filtering here removes a withdrawn report everywhere.
create or replace view public.public_reports as
  select id, category, note,
         extensions.st_y(location::extensions.geometry) as lat,
         extensions.st_x(location::extensions.geometry) as lng,
         barangay_id, responder, status, created_at, acknowledged_at, fixed_at,
         duplicate_of, before_photo, after_photo,
         floor(extract(epoch from coalesce(fixed_at, now()) - created_at))::int as age_seconds,
         far_from_pin, photo_in_app, photo_distance_m,
         photo_reused
  from public.reports
  where withdrawn_at is null;

create or replace view public.public_report_events as
  select id, report_id, kind, from_responder, to_responder, public_note, created_at
  from public.report_events e
  where not exists (select 1 from public.reports r where r.id = e.report_id and r.withdrawn_at is not null);

create or replace view public.public_board as
  select pr.id, pr.category, pr.note, pr.lat, pr.lng, pr.barangay_id, b.name as barangay_name,
         pr.responder, pr.status, pr.created_at, pr.acknowledged_at, pr.fixed_at, pr.age_seconds,
         pr.duplicate_of, pr.far_from_pin, pr.photo_in_app, pr.photo_distance_m,
         (select count(*) from public.reports d
          where d.duplicate_of = pr.id and d.withdrawn_at is null)::int as confirmations
  from public.public_reports pr
  join public.barangays b on b.id = pr.barangay_id
  where pr.duplicate_of is null;

create or replace view public.public_category_stats as
  select category,
         round((percentile_cont(0.5) within group (
           order by extract(epoch from coalesce(fixed_at, now()) - created_at) / 86400))::numeric, 1)
           as median_days,
         count(*)::int as reports
  from public.reports
  where duplicate_of is null and withdrawn_at is null
  group by category;

create or replace function public.office_category_stats()
returns table (category public.report_category, open_count int, fixed_count int, median_days numeric)
language sql stable security definer set search_path = '' as $$
  select r.category,
         (count(*) filter (where r.status <> 'fixed'))::int,
         (count(*) filter (where r.status = 'fixed'))::int,
         round((percentile_cont(0.5) within group (
           order by extract(epoch from coalesce(r.fixed_at, now()) - r.created_at) / 86400))::numeric, 1)
  from public.reports r
  join public.profiles p
    on p.id = auth.uid()
   and p.responder = r.responder
   and (p.responder <> 'barangay' or p.barangay_id = r.barangay_id)
  -- A merged report is a confirmation of its original, not a second problem.
  where r.duplicate_of is null and r.withdrawn_at is null
  group by r.category
$$;

create or replace function public.office_weekly()
returns table (week_start date, filed int, closed int)
language sql stable security definer set search_path = '' as $$
  with held as (
    select r.created_at, r.fixed_at
    from public.reports r
    join public.profiles p
      on p.id = auth.uid()
     and p.responder = r.responder
     and (p.responder <> 'barangay' or p.barangay_id = r.barangay_id)
    where r.duplicate_of is null and r.withdrawn_at is null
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

-- The state of one phone toward one report:
--   withdraw_report:       this phone filed it and may withdraw it now
--   withdraw_confirmation: this phone confirmed it and may take its confirmation back
--   unavailable:           anything else (not its report, already answered, confirmed by others, fixed)
create function public.withdraw_state(p_report_id uuid, p_device_hash text)
returns text language sql stable security definer set search_path = '' as $$
  select case
    -- Its own original: still Received, and nobody has confirmed it.
    when exists (
      select 1 from public.reports r
      where r.id = p_report_id and r.device_hash = p_device_hash and r.duplicate_of is null
        and r.status = 'received' and r.withdrawn_at is null
        and not exists (select 1 from public.reports d where d.duplicate_of = r.id and d.withdrawn_at is null)
    ) then 'withdraw_report'
    -- A confirmation of someone else's original, which has not been fixed.
    when exists (
      select 1 from public.reports d
      join public.reports o on o.id = d.duplicate_of
      where d.duplicate_of = p_report_id and d.device_hash = p_device_hash and d.withdrawn_at is null
        and o.device_hash <> p_device_hash and o.status <> 'fixed' and o.withdrawn_at is null
    ) then 'withdraw_confirmation'
    else 'unavailable'
  end
$$;

create function public.withdraw_report(p_report_id uuid, p_device_hash text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if public.withdraw_state(p_report_id, p_device_hash) = 'unavailable' then
    raise exception 'not_eligible';
  end if;
  -- Its own original, or else its own confirmations of the original.
  update public.reports r
  set withdrawn_at = now()
  where r.device_hash = p_device_hash
    and r.withdrawn_at is null
    and (r.id = p_report_id
         or (r.duplicate_of = p_report_id
             and not exists (select 1 from public.reports o where o.id = p_report_id and o.device_hash = p_device_hash)));
end
$$;

-- Only the app server calls these, with the hash it computed from the device cookie.
revoke execute on function
  public.withdraw_state(uuid, text),
  public.withdraw_report(uuid, text)
from public, anon, authenticated;
grant execute on function
  public.withdraw_state(uuid, text),
  public.withdraw_report(uuid, text)
to service_role;
