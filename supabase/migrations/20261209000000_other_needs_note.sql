-- FEATURE: database | OWNER: Alexander | STATUS: built
-- Takda: a report in the "other" category must say what the problem is. The report form already
-- asks for it; this makes the database refuse it too, for anyone who posts to the API by hand.
-- A trigger on insert rather than a CHECK constraint: the note cannot change after filing, so
-- insert is the only moment that matters, and a constraint would also reject updates (acknowledge,
-- close) to older "other" reports that were filed without a note.

create function public.require_note_for_other()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.category = 'other' and nullif(btrim(new.note), '') is null then
    raise exception 'note_required' using errcode = 'check_violation';
  end if;
  return new;
end
$$;

-- Sorts before reports_a_rate_limit, so a refused report is not counted against the spam limit.
create trigger reports_a_other_needs_note before insert on public.reports
  for each row execute function public.require_note_for_other();
