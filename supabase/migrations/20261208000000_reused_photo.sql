-- FEATURE: photos | OWNER: Alexander | STATUS: built
-- Takda: reused-photo detection (CLAUDE.md rule 15). The app server hashes every photo it stores
-- (a 64-bit difference hash, see src/lib/photos/photoHash.ts) and the database compares the hashes.
-- It only flags: photo_reused is a hint for staff and never blocks a report or a close.

alter table public.reports
  add column before_phash text check (before_phash ~ '^[0-9a-f]{16}$'),
  add column after_phash  text check (after_phash  ~ '^[0-9a-f]{16}$'),
  add column photo_reused boolean not null default false;

comment on column public.reports.photo_reused is
  'True when a photo of this report looks like one already used by any report (6 bits or fewer apart). Staff see a warning.';

-- True when p_hash is within 6 of 64 bits of any stored photo hash, before or after, of any report
-- except p_except. Closing passes no exception, so an after photo that repeats its own before photo
-- is caught too. Recompressed or resized copies differ by only a few bits; different photos by many.
create function public.photo_hash_seen(p_hash text, p_except uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_hash is not null and exists (
    select 1
    from public.reports r
    where r.id is distinct from p_except
      and ((r.before_phash is not null and bit_count(('x' || r.before_phash)::bit(64) # ('x' || p_hash)::bit(64)) <= 6)
        or (r.after_phash  is not null and bit_count(('x' || r.after_phash)::bit(64)  # ('x' || p_hash)::bit(64)) <= 6))
  )
$$;

create function public.flag_reused_before_photo()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.photo_reused := public.photo_hash_seen(new.before_phash, new.id);
  return new;
end
$$;

create trigger reports_c_reused_photo before insert on public.reports
  for each row execute function public.flag_reused_before_photo();

-- The hashes are set when the photo is: the before hash at filing (or at closing when the report
-- had none), the after hash and the flag only by close_report. Nothing else may rewrite them.
create or replace function public.guard_report_update()
returns trigger language plpgsql set search_path = '' as $$
begin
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

  -- The database clock stamps these. Any value sent by the caller is ignored.
  new.acknowledged_at := case
    when new.status = 'acknowledged' and old.status = 'received' then now()
    else old.acknowledged_at
  end;
  new.fixed_at := case when new.status = 'fixed' then now() else old.fixed_at end;
  return new;
end
$$;

-- close_report gains the photo hashes, so the same statement that fixes the report records and
-- flags them (a fixed report can no longer change). They may be null: a photo that could not be
-- hashed is simply not checked. p_before_photo and p_before_phash are used only when the report
-- was filed without a photo.
drop function public.close_report(uuid, text, text);

create function public.close_report(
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

-- Same pattern as the first migration: nobody calls these directly except through staff actions.
revoke execute on function
  public.photo_hash_seen(text, uuid),
  public.flag_reused_before_photo(),
  public.close_report(uuid, text, text, text, text)
from public, anon, authenticated;
grant execute on function public.close_report(uuid, text, text, text, text) to authenticated;

-- The flag reaches the staff screen through the view, at the end. The hashes stay private.
create or replace view public.public_reports as
  select id, category, note,
         extensions.st_y(location::extensions.geometry) as lat,
         extensions.st_x(location::extensions.geometry) as lng,
         barangay_id, responder, status, created_at, acknowledged_at, fixed_at,
         duplicate_of, before_photo, after_photo,
         floor(extract(epoch from coalesce(fixed_at, now()) - created_at))::int as age_seconds,
         far_from_pin, photo_in_app, photo_distance_m,
         photo_reused
  from public.reports;
