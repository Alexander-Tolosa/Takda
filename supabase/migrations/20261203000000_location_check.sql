-- FEATURE: location-check | OWNER: Nizon | STATUS: built
-- Takda: the location check (S2.4) and the in-app camera flag (S2.2).
-- Both are stored, never enforced: a pin far from the barangay centre and a photo taken with the
-- file picker are still accepted. Staff see a warning; the resident is never blocked.

alter table public.reports
  add column far_from_pin boolean not null default false,
  add column photo_in_app boolean not null default false;

comment on column public.reports.far_from_pin is
  'Pin more than 500 m from the centre of the barangay the resident chose. Written by the app server at filing, never a block.';
comment on column public.reports.photo_in_app is
  'False when the in-app camera did not open and the resident used the file picker. Staff see a warning.';

-- The two new details are set when the report is filed, like the note and the first photo:
-- a later update cannot rewrite them (it can still fill in the before photo of a report without one).
create or replace function public.guard_report_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.status = 'fixed' then
    raise exception 'a fixed report cannot be changed';
  end if;

  if row(new.id, new.category, new.note, new.location::text, new.barangay_id,
         new.created_at, new.duplicate_of, new.device_hash,
         new.far_from_pin, new.photo_in_app)
     is distinct from
     row(old.id, old.category, old.note, old.location::text, old.barangay_id,
         old.created_at, old.duplicate_of, old.device_hash,
         old.far_from_pin, old.photo_in_app)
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

-- The public view carries the two flags to the screens. Columns keep their order: an existing
-- view can only gain columns at the end.
create or replace view public.public_reports as
  select id, category, note,
         extensions.st_y(location::extensions.geometry) as lat,
         extensions.st_x(location::extensions.geometry) as lng,
         barangay_id, responder, status, created_at, acknowledged_at, fixed_at,
         duplicate_of, before_photo, after_photo,
         -- The clock, calculated on every read. It stops at fixed_at.
         floor(extract(epoch from coalesce(fixed_at, now()) - created_at))::int as age_seconds,
         far_from_pin, photo_in_app
  from public.reports;
