-- FEATURE: moderation | OWNER: Alexander | STATUS: built
-- New event kinds for hiding. Alone in this file because Postgres cannot use a new enum value in the
-- same transaction that adds it, and the next migration does.
alter type public.report_event_kind add value 'photos_hidden';
alter type public.report_event_kind add value 'photos_restored';
alter type public.report_event_kind add value 'report_hidden';
alter type public.report_event_kind add value 'report_restored';
