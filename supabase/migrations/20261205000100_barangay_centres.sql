-- The report form drops the pin at the centre of the chosen barangay, and the server compares a
-- pin with that centre (rule 14). Both need the centre, so it lives with the barangay.
-- Nullable so a barangay can exist before its centre is known; the check keeps the pair together.
alter table public.barangays
  add column lat double precision check (lat between -90 and 90),
  add column lng double precision check (lng between -180 and 180),
  add constraint barangay_centre_is_a_pair check ((lat is null) = (lng is null));
