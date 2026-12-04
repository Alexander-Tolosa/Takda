-- FEATURE: photos | OWNER: Nizon | STATUS: built
-- Takda: the camera's own position when the resident took the report photo (S2.2), kept as the
-- distance to the pin. It is a hint for staff, never a block, and the camera's coordinates are
-- never stored: the app server compares them and writes only the distance.

alter table public.reports
  add column photo_distance_m integer,
  add constraint photo_distance_not_negative check (photo_distance_m >= 0);

comment on column public.reports.photo_distance_m is
  'Metres between the camera position at the shutter and the pin. Null when the browser gave no usable fix. Staff see a hint.';

-- The distance is set when the report is filed, like the note and the first photo: a later
-- update cannot rewrite it, and no camera coordinates are kept anywhere.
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

-- The public view carries the distance to the screens, in whole metres. Columns keep their order:
-- an existing view can only gain columns at the end.
create or replace view public.public_reports as
  select id, category, note,
         extensions.st_y(location::extensions.geometry) as lat,
         extensions.st_x(location::extensions.geometry) as lng,
         barangay_id, responder, status, created_at, acknowledged_at, fixed_at,
         duplicate_of, before_photo, after_photo,
         -- The clock, calculated on every read. It stops at fixed_at.
         floor(extract(epoch from coalesce(fixed_at, now()) - created_at))::int as age_seconds,
         far_from_pin, photo_in_app, photo_distance_m
  from public.reports;
