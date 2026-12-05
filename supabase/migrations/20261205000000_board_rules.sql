-- Spam limit and duplicate merging run inside the database, so no request can skip them.
-- Postgres runs triggers of the same kind in name order: a_ (spam limit) before b_ (duplicates),
-- and both before reports_default_responder.

-- Rule 7: at most 5 reports per device per hour.
create function public.enforce_rate_limit()
returns trigger language plpgsql set search_path = '' as $$
begin
  -- Two reports from one device at the same moment wait for each other here, so they cannot
  -- both count "4 so far" and both get in.
  perform pg_advisory_xact_lock(hashtext(new.device_hash));
  if (select count(*) from public.reports
      where device_hash = new.device_hash
        and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'rate_limited';
  end if;
  return new;
end
$$;

create trigger reports_a_rate_limit before insert on public.reports
  for each row execute function public.enforce_rate_limit();

-- Rule 6: same category, still open, within 30 m. Both columns are geography, so the distance is
-- in metres. The pin was stored longitude first, so no axis swap can happen here.
create function public.merge_duplicate()
returns trigger language plpgsql set search_path = '' as $$
begin
  -- Only new, open reports merge. Seed data may insert old fixed reports that must stay on their own.
  if new.duplicate_of is null and new.status = 'received' then
    select r.id into new.duplicate_of
    from public.reports r
    where r.category = new.category
      and r.status <> 'fixed'
      and r.duplicate_of is null  -- link to the original, never to another duplicate
      and extensions.st_dwithin(r.location, new.location, 30)
    order by r.created_at
    limit 1;
  end if;
  return new;
end
$$;

create trigger reports_b_merge_duplicate before insert on public.reports
  for each row execute function public.merge_duplicate();

-- The board: original reports only, with the barangay name and a confirmation count, and no
-- photos (keeps the page small). Built on public_reports, so it never exposes device_hash.
create view public.public_board as
  select pr.id, pr.category, pr.note, pr.lat, pr.lng, pr.barangay_id, b.name as barangay_name,
         pr.responder, pr.status, pr.created_at, pr.acknowledged_at, pr.fixed_at, pr.age_seconds,
         pr.duplicate_of, pr.far_from_pin, pr.photo_in_app, pr.photo_distance_m,
         (select count(*) from public.reports d where d.duplicate_of = pr.id)::int as confirmations
  from public.public_reports pr
  join public.barangays b on b.id = pr.barangay_id
  where pr.duplicate_of is null;

-- Rule 11: median days open by category only, calculated here and never in the app.
-- Fixed reports count filing to fixed; open ones count their age so far.
create view public.public_category_stats as
  select category,
         round((percentile_cont(0.5) within group (
           order by extract(epoch from coalesce(fixed_at, now()) - created_at) / 86400))::numeric, 1)
           as median_days,
         count(*)::int as reports
  from public.reports
  where duplicate_of is null
  group by category;

-- Same pattern as the first migration: take back Supabase's default grants, then allow reads.
revoke all on public.public_board, public.public_category_stats from anon, authenticated;
grant select on public.public_board, public.public_category_stats to anon, authenticated;
revoke execute on function public.enforce_rate_limit(), public.merge_duplicate()
  from public, anon, authenticated;
