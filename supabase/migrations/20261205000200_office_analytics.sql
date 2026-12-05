-- Numbers for the office dashboard. They count only the reports the caller's office holds, using
-- the same holder rule as lock_held_report. The median is calculated here, never in the app
-- (CLAUDE.md). The functions return nothing for an anonymous caller or a login with no profile,
-- and no row names another office, so nothing here can rank offices (rule 11).

create function public.office_category_stats()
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
  where r.duplicate_of is null
  group by r.category
$$;

-- Reports filed and closed in each of the last 8 weeks (weeks start on Monday, Philippine time).
create function public.office_weekly()
returns table (week_start date, filed int, closed int)
language sql stable security definer set search_path = '' as $$
  with held as (
    select r.created_at, r.fixed_at
    from public.reports r
    join public.profiles p
      on p.id = auth.uid()
     and p.responder = r.responder
     and (p.responder <> 'barangay' or p.barangay_id = r.barangay_id)
    where r.duplicate_of is null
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

revoke execute on function public.office_category_stats(), public.office_weekly() from public, anon;
grant execute on function public.office_category_stats(), public.office_weekly() to authenticated;
