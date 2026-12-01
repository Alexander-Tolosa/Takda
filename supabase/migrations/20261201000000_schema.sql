-- Takda: tables, security rules, status rules and the clock.
-- Every rule lives here so that no screen, and no bug in the app server, can skip it.

-- PostGIS stays out of the public schema, so its own tables are not exposed through the API.
create schema if not exists extensions;
create extension if not exists postgis with schema extensions;

create type public.report_status as enum ('received', 'acknowledged', 'fixed');
create type public.report_category as enum
  ('pothole', 'streetlight', 'drainage', 'garbage', 'electrical', 'water', 'other');
create type public.responder_kind as enum ('barangay', 'city_office', 'electric_utility', 'water_utility');
create type public.report_event_kind as enum ('filed', 'merged', 'acknowledged', 'referred', 'fixed');

-- Tables ---------------------------------------------------------------------

create table public.barangays (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique
);

-- One row per staff login. Only the service role creates these, so signing up alone grants nothing.
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  responder   public.responder_kind not null,
  barangay_id uuid references public.barangays (id),
  -- Barangay staff belong to exactly one barangay. Other responders belong to none.
  check ((responder = 'barangay') = (barangay_id is not null))
);

-- There is no age column on purpose: the clock is calculated from created_at.
create table public.reports (
  id              uuid primary key default gen_random_uuid(),
  category        public.report_category not null,
  note            text check (char_length(note) <= 280),
  location        extensions.geography(point, 4326) not null,
  barangay_id     uuid not null references public.barangays (id),  -- picked by the resident
  responder       public.responder_kind not null,                  -- who holds the report now
  status          public.report_status not null default 'received',
  created_at      timestamptz not null default now(),              -- the clock starts here
  acknowledged_at timestamptz,
  fixed_at        timestamptz,                                     -- the clock stops here
  duplicate_of    uuid references public.reports (id),
  before_photo    text check (before_photo <> ''),
  after_photo     text check (after_photo <> ''),
  device_hash     text not null,                                   -- rate limits only, never exposed
  constraint fixed_needs_photos
    check (status <> 'fixed' or (before_photo is not null and after_photo is not null)),
  constraint acknowledged_at_matches_status check ((status = 'received') = (acknowledged_at is null)),
  constraint fixed_at_matches_status check ((status = 'fixed') = (fixed_at is not null)),
  constraint times_in_order check (acknowledged_at >= created_at and fixed_at >= acknowledged_at)
);

create index reports_barangay on public.reports (barangay_id);
create index reports_location on public.reports using gist (location);

create table public.report_events (
  id             bigint generated always as identity primary key,
  report_id      uuid not null references public.reports (id),
  kind           public.report_event_kind not null,
  from_responder public.responder_kind,
  to_responder   public.responder_kind,
  public_note    text check (char_length(public_note) between 1 and 280),
  actor_id       uuid,  -- the staff login that acted, never exposed publicly
  created_at     timestamptz not null default now(),
  constraint referral_is_explained check (
    kind <> 'referred'
    or (from_responder is not null and to_responder is not null and public_note is not null)
  )
);

create index report_events_report on public.report_events (report_id);

-- Rules ------------------------------------------------------------------------

-- Mirrors src/lib/rules/responder.ts. A test keeps the two the same.
create function public.default_responder(category public.report_category)
returns public.responder_kind language sql immutable set search_path = '' as $$
  select case category
    when 'electrical' then 'electric_utility'
    when 'water' then 'water_utility'
    else 'barangay'
  end::public.responder_kind
$$;

-- Mirrors src/lib/rules/status.ts: forward one step only.
create function public.can_move(from_status public.report_status, to_status public.report_status)
returns boolean language sql immutable set search_path = '' as $$
  select (from_status = 'received' and to_status = 'acknowledged')
      or (from_status = 'acknowledged' and to_status = 'fixed')
$$;

create function public.set_default_responder()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.responder := coalesce(new.responder, public.default_responder(new.category));
  return new;
end
$$;

create trigger reports_default_responder before insert on public.reports
  for each row execute function public.set_default_responder();

-- Applies to every update, including ones made with the service role.
create function public.guard_report_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.status = 'fixed' then
    raise exception 'a fixed report cannot be changed';
  end if;

  if row(new.id, new.category, new.note, new.location::text, new.barangay_id,
         new.created_at, new.duplicate_of, new.device_hash)
     is distinct from
     row(old.id, old.category, old.note, old.location::text, old.barangay_id,
         old.created_at, old.duplicate_of, old.device_hash)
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

create trigger reports_guard before update on public.reports
  for each row execute function public.guard_report_update();

-- History is written by trigger, so a change cannot happen without its event.
-- Security definer: callers have no insert privilege on report_events.
create function public.log_report_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.report_events (report_id, kind, created_at)
  values (new.id, 'filed', new.created_at);
  if new.duplicate_of is not null then
    insert into public.report_events (report_id, kind, created_at)
    values (new.id, 'merged', new.created_at);
  end if;
  -- Seed data may insert reports that already have a past.
  if new.acknowledged_at is not null then
    insert into public.report_events (report_id, kind, created_at)
    values (new.id, 'acknowledged', new.acknowledged_at);
  end if;
  if new.fixed_at is not null then
    insert into public.report_events (report_id, kind, created_at)
    values (new.id, 'fixed', new.fixed_at);
  end if;
  return null;
end
$$;

create trigger reports_log_insert after insert on public.reports
  for each row execute function public.log_report_insert();

create function public.log_report_update()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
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

create trigger reports_log_update after update on public.reports
  for each row execute function public.log_report_update();

create function public.refuse_event_change()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'report_events is append-only';
end
$$;

create trigger report_events_append_only before update or delete or truncate on public.report_events
  for each statement execute function public.refuse_event_change();

-- Staff actions ----------------------------------------------------------------
-- Staff have no direct write access. These functions are the only way to change a report,
-- and each one checks that the caller's responder holds it.

-- Locks the row so two staff acting at once are handled one after the other.
create function public.lock_held_report(p_report_id uuid)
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
  for update of r;

  if not found then
    raise exception 'report not held by you' using errcode = '42501';
  end if;
  return report;
end
$$;

create function public.acknowledge_report(p_report_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  report public.reports := public.lock_held_report(p_report_id);
begin
  if not public.can_move(report.status, 'acknowledged') then
    raise exception 'a report cannot move from % to acknowledged', report.status;
  end if;
  update public.reports set status = 'acknowledged' where id = p_report_id;
end
$$;

-- p_before_photo is used only when the report was filed without one.
create function public.close_report(p_report_id uuid, p_after_photo text, p_before_photo text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  report public.reports := public.lock_held_report(p_report_id);
begin
  if not public.can_move(report.status, 'fixed') then
    raise exception 'a report cannot move from % to fixed', report.status;
  end if;
  update public.reports
  set status = 'fixed',
      before_photo = coalesce(before_photo, p_before_photo),
      after_photo = p_after_photo
  where id = p_report_id;
end
$$;

-- A referral changes who holds the report. Status and created_at stay, so the clock never resets.
create function public.refer_report(p_report_id uuid, p_to public.responder_kind, p_note text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  report public.reports := public.lock_held_report(p_report_id);
begin
  if report.responder = p_to then
    raise exception 'report is already held by %', p_to;
  end if;
  perform set_config('takda.public_note',
                     coalesce(regexp_replace(p_note, '^\s+|\s+$', '', 'g'), ''), true);
  update public.reports set responder = p_to where id = p_report_id;
end
$$;

-- Public views -----------------------------------------------------------------
-- These run with their owner's rights on purpose: they publish chosen columns of
-- tables that the API roles cannot read.

create view public.public_reports as
  select id, category, note,
         extensions.st_y(location::extensions.geometry) as lat,
         extensions.st_x(location::extensions.geometry) as lng,
         barangay_id, responder, status, created_at, acknowledged_at, fixed_at,
         duplicate_of, before_photo, after_photo,
         -- The clock, calculated on every read. It stops at fixed_at.
         floor(extract(epoch from coalesce(fixed_at, now()) - created_at))::int as age_seconds
  from public.reports;

create view public.public_report_events as
  select id, report_id, kind, from_responder, to_responder, public_note, created_at
  from public.report_events;

-- Access -----------------------------------------------------------------------
-- Supabase grants the API roles everything on new objects, so start by taking it back.
-- This matters for the views too: a simple view accepts writes and would pass them on.

alter table public.barangays enable row level security;
alter table public.profiles enable row level security;
alter table public.reports enable row level security;        -- no policies: no direct access
alter table public.report_events enable row level security;  -- no policies: no direct access

revoke all on public.barangays, public.profiles, public.reports, public.report_events,
              public.public_reports, public.public_report_events
  from anon, authenticated;
revoke all on sequence public.report_events_id_seq from anon, authenticated;
-- The app server may read history but only the triggers write it.
revoke insert, update, delete, truncate on public.report_events from service_role;

grant select on public.public_reports, public.public_report_events, public.barangays to anon, authenticated;
grant select on public.profiles to authenticated;

create policy "anyone reads barangay names" on public.barangays
  for select to anon, authenticated using (true);

create policy "staff read their own profile" on public.profiles
  for select to authenticated using (id = auth.uid());

revoke execute on function
  public.default_responder(public.report_category),
  public.can_move(public.report_status, public.report_status),
  public.set_default_responder(),
  public.guard_report_update(),
  public.log_report_insert(),
  public.log_report_update(),
  public.refuse_event_change(),
  public.lock_held_report(uuid),
  public.acknowledge_report(uuid),
  public.close_report(uuid, text, text),
  public.refer_report(uuid, public.responder_kind, text)
from public, anon, authenticated;

grant execute on function
  public.acknowledge_report(uuid),
  public.close_report(uuid, text, text),
  public.refer_report(uuid, public.responder_kind, text)
to authenticated;
