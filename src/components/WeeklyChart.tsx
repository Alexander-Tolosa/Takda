// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import type { OfficeWeek } from "@/lib/data/officeStats";
import type { T } from "@/lib/i18n/server";

const W = 480;
const H = 200;
const TOP = 20;
const BOTTOM = 24;
const BAR = 18;

// Filed and closed reports for the last weeks, as columns. The numbers sit on the bars and the same
// data is in a table for screen readers, so colour is never the only way to read it.
export function WeeklyChart({ weeks, t }: { weeks: OfficeWeek[]; t: T }) {
  // Bare gridlines read as a chart that failed to load.
  if (weeks.every((week) => week.filed === 0 && week.closed === 0)) return <p className="text-soft">{t("analytics.weekly.empty")}</p>;
  const busiest = Math.max(1, ...weeks.flatMap((week) => [week.filed, week.closed]));
  const plot = H - TOP - BOTTOM;
  const slot = W / Math.max(1, weeks.length);
  const height = (n: number) => (n / busiest) * plot;
  const label = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", timeZone: "UTC" });
  const day = (week: OfficeWeek) => label.format(new Date(`${week.weekStart}T00:00:00Z`));

  return (
    <figure className="space-y-2">
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold">
        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="inline-block size-3 bg-acknowledged" />{t("analytics.weekly.filed")}</span>
        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="inline-block size-3 bg-fixed" />{t("analytics.weekly.closed")}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="h-auto w-full max-w-xl [&_text]:text-[23px] sm:[&_text]:text-[17px]">
        {[0, 0.5, 1].map((step) => (
          <line key={step} x1="0" x2={W} y1={TOP + plot * (1 - step)} y2={TOP + plot * (1 - step)} stroke="var(--color-line)" strokeWidth="1" />
        ))}
        {weeks.map((week, index) => {
          const x = index * slot + slot / 2;
          return (
            <g key={week.weekStart}>
              <rect x={x - BAR - 1} y={TOP + plot - height(week.filed)} width={BAR} height={height(week.filed)} fill="var(--color-acknowledged)" />
              <rect x={x + 1} y={TOP + plot - height(week.closed)} width={BAR} height={height(week.closed)} fill="var(--color-fixed)" />
              {week.filed > 0 ? <text x={x - BAR / 2 - 1} y={TOP + plot - height(week.filed) - 3} textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--color-ink)">{week.filed}</text> : null}
              {week.closed > 0 ? <text x={x + BAR / 2 + 1} y={TOP + plot - height(week.closed) - 3} textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--color-ink)">{week.closed}</text> : null}
              {index % 2 === weeks.length % 2 ? <text x={x} y={H - 6} textAnchor="middle" fontSize="17" fill="var(--color-soft)">{day(week)}</text> : null}
            </g>
          );
        })}
      </svg>
      <table className="sr-only">
        <caption>{t("analytics.weekly")}</caption>
        <thead>
          <tr><th scope="col">{t("analytics.col.week")}</th><th scope="col">{t("analytics.weekly.filed")}</th><th scope="col">{t("analytics.weekly.closed")}</th></tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.weekStart}><th scope="row">{day(week)}</th><td>{week.filed}</td><td>{week.closed}</td></tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
