-- FEATURE: database | OWNER: Alexander | STATUS: built
-- Takda: rules a public pilot needs that the demo could do without.
--  1. A report closes only with a photo that is really in the bucket and that no report uses yet.
--  2. Two reports of one problem sent at the same moment can no longer both become originals.
--  3. A phone that files the same problem twice does not count as its own neighbour, and can still
--     withdraw its report.

-- 1. Proof must exist --------------------------------------------------------------
-- Staff can call close_report through the API without the app, so a made-up path has to be refused
-- here. An empty path is left to the table's own constraints, which already refuse it.
create function public.check_new_photo(p_path text)
returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if p_path is null or p_path = '' then
    return;
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'report-photos' and o.name = p_path)
     or exists (select 1 from public.reports r where p_path in (r.before_photo, r.after_photo)) then
    raise exception 'photo_not_stored';
  end if;
end
$$;

create or replace function public.close_report(
  p_report_id uuid, p_after_photo text, p_before_photo text default null,
  p_after_phash text default null, p_before_phash text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  report public.reports := public.lock_held_report(p_report_id);
  new_before_phash text := coalesce(report.before_phash, p_before_phash);
begin
  if not public.can_move(report.status, 'fixed') then
    raise exception 'a report cannot move from % to fixed', report.status;
  end if;
  perform public.check_new_photo(p_after_photo);
  -- Ignored when the resident already gave a before photo, so it is only checked when it is used.
  if report.before_photo is null then
    perform public.check_new_photo(p_before_photo);
    if p_before_photo = p_after_photo then
      raise exception 'photo_not_stored';
    end if;
  end if;
  update public.reports
  set status = 'fixed',
      before_photo = coalesce(before_photo, p_before_photo),
      before_phash = new_before_phash,
      after_photo = p_after_photo,
      after_phash = p_after_phash,
      photo_reused = photo_reused
        or public.photo_hash_seen(p_after_phash, null)
        or (report.before_phash is null and public.photo_hash_seen(p_before_phash, p_report_id))
  where id = p_report_id;
end
$$;

-- 2. One original per problem --------------------------------------------------------
-- Filing and withdrawing take turns within a category, so each one sees what the other did.
create function public.lock_category(p_category public.report_category)
returns void language sql volatile set search_path = '' as $$
  select pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('takda.category.' || p_category::text))
$$;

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
      and r.duplicate_of is null  -- link to the original, never to another duplicate
      and extensions.st_dwithin(r.location, new.location, 30)
    order by r.created_at
    limit 1;
  end if;
  return new;
end
$$;

-- 3. A repeat is not a neighbour ---------------------------------------------------------
-- Confirmations count other phones, each once.
create or replace view public.public_board as
  select pr.id, pr.category, pr.note, pr.lat, pr.lng, pr.barangay_id, b.name as barangay_name,
         pr.responder, pr.status, pr.created_at, pr.acknowledged_at, pr.fixed_at, pr.age_seconds,
         pr.duplicate_of, pr.far_from_pin, pr.photo_in_app, pr.photo_distance_m,
         (select count(distinct d.device_hash)
          from public.reports o
          join public.reports d on d.duplicate_of = o.id
          where o.id = pr.id and d.withdrawn_at is null and d.device_hash <> o.device_hash)::int as confirmations
  from public.public_reports pr
  join public.barangays b on b.id = pr.barangay_id
  where pr.duplicate_of is null;

create or replace function public.withdraw_state(p_report_id uuid, p_device_hash text)
returns text language sql stable security definer set search_path = '' as $$
  select case
    -- Its own original: still Received, and no other phone has confirmed it.
    when exists (
      select 1 from public.reports r
      where r.id = p_report_id and r.device_hash = p_device_hash and r.duplicate_of is null
        and r.status = 'received' and r.withdrawn_at is null
        and not exists (
          select 1 from public.reports d
          where d.duplicate_of = r.id and d.withdrawn_at is null and d.device_hash <> r.device_hash)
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

create or replace function public.withdraw_report(p_report_id uuid, p_device_hash text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  -- A neighbour may be confirming this report right now: wait, then decide with their row in view.
  perform public.lock_category(r.category) from public.reports r where r.id = p_report_id;
  if public.withdraw_state(p_report_id, p_device_hash) = 'unavailable' then
    raise exception 'not_eligible';
  end if;
  -- Everything this phone sent about the problem: its original with its own repeats, or its
  -- confirmations of someone else's original.
  update public.reports r
  set withdrawn_at = now()
  where r.device_hash = p_device_hash
    and r.withdrawn_at is null
    and (r.id = p_report_id or r.duplicate_of = p_report_id);
end
$$;

revoke execute on function
  public.check_new_photo(text),
  public.lock_category(public.report_category)
from public, anon, authenticated;
-- The filing trigger runs as the app server, not as the owner.
grant execute on function public.lock_category(public.report_category) to service_role;
