// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import type { Metadata } from "next";
import Link from "next/link";
import { Download, Eye } from "lucide-react";
import { ReferForm } from "@/components/ReferForm";
import { ReportFilterForm } from "@/components/ReportFilterForm";
import { Notice } from "@/components/Notice";
import { ReportRow } from "@/components/ReportRow";
import { SubmitButton } from "@/components/SubmitButton";
import { requireStaff } from "@/lib/auth/staff";
import { listStillBroken } from "@/lib/data/fixFlags";
import { listBarangays } from "@/lib/data/publicReports";
import { listHeld, listReferredIn } from "@/lib/data/staffReports";
import { dictionary, type DictionaryKey } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";
import { filterReports, parseReportFilters } from "@/lib/rules/reportFilter";
import { flashMessage } from "../act";
import { acknowledgeReport } from "../actions";

export const metadata: Metadata = { title: dictionary["reports.title"] };

type Tab = "todo" | "referred" | "done";

const TABS: { value: Tab; label: DictionaryKey }[] = [
  { value: "todo", label: "staff.tab.todo" },
  { value: "referred", label: "staff.tab.referred" },
  { value: "done", label: "staff.tab.done" },
];

// The full list an office works from. The filters only narrow what is listed; the database still
// decides what the office may change.
export default async function StaffReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const staff = await requireStaff();
  const { t } = await getT();
  const params = await searchParams;
  const tab: Tab = params.tab === "referred" || params.tab === "done" ? params.tab : "todo";
  const filters = parseReportFilters(params);
  const flash = flashMessage(params.flash);
  const [held, referredIn, barangays, stillBroken] = await Promise.all([
    listHeld(staff),
    listReferredIn(staff),
    // Barangay staff only see their own barangay, so a barangay filter would be pointless.
    staff.responder === "barangay" ? Promise.resolve(null) : listBarangays(),
    listStillBroken(),
  ]);
  const base = tab === "referred" ? referredIn : tab === "done" ? held.filter((r) => r.status === "fixed") : held.filter((r) => r.status !== "fixed");
  const reports = filterReports(base, filters);
  // The status filter would fight the tabs, so it is offered only on the tab that mixes statuses.
  const filtering = Boolean(filters.status || filters.category || filters.barangayId || filters.q);
  const keepQuery = new URLSearchParams(Object.entries({ ...params, tab: undefined, flash: undefined }).flatMap(([k, v]) => (v ? [[k, v]] : [])));
  const exportQuery = keepQuery.toString();
  const tabHref = (value: Tab) => {
    const query = new URLSearchParams(keepQuery);
    if (value !== "todo") query.set("tab", value);
    const text = query.toString();
    return `/staff/reports${text ? `?${text}` : ""}`;
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-(length:--text-h1)">{t("reports.title")}</h1>
          <p className="mt-2 text-lg text-soft">{t("reports.lede")}</p>
        </div>
        {/* The export carries the same filters, so the file matches the list on screen. */}
        <a href={`/staff/export${exportQuery ? `?${exportQuery}` : ""}`} className="btn btn-quiet" download>
          <Download aria-hidden="true" size={18} />
          {t("export.button")}
        </a>
      </header>

      {flash ? (
        <Notice tone={flash.isError ? "error" : "ok"}>{t(flash.key)}</Notice>
      ) : null}

      <nav aria-label={t("staff.tabs")}>
        <ul className="flex flex-wrap gap-2">
          {TABS.map(({ value, label }) => (
            <li key={value}>
              <Link href={tabHref(value)} aria-current={tab === value ? "true" : undefined} className={`btn ${tab === value ? "btn-selected" : "btn-quiet"}`}>
                {t(label)}
                {value === "referred" ? <span className="clock-digits text-lg">{referredIn.length}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <ReportFilterForm
        t={t}
        filters={filters}
        barangays={barangays}
        keep={{ tab: tab === "todo" ? undefined : tab }}
        action="/staff/reports"
        clearHref={tab === "todo" ? "/staff/reports" : `/staff/reports?tab=${tab}`}
        showStatus={tab === "referred"}
      />

      <p role="status" className="font-bold">{t(reports.length === 1 ? "filter.count.one" : "filter.count.other", { n: reports.length })}</p>

      {reports.length === 0 ? (
        <p className="panel p-8 text-center text-lg">{t(filtering ? "filter.none" : tab === "referred" ? "staff.empty.referred" : "staff.empty")}</p>
      ) : (
        <>
          {/* The row forms carry h3s, so the list needs an h2 above them to keep the heading order. */}
          <h2 className="sr-only">{t(TABS.find((x) => x.value === tab)?.label ?? "staff.tabs")}</h2>
          <ul className="ledger panel overflow-hidden">
            {reports.map((report) => (
              <ReportRow key={`${report.id}:${report.age_seconds}`} report={report} t={t} href={`/staff/reports/${report.id}`}>
                {report.status === "received" ? (
                  <form action={acknowledgeReport}>
                    <input type="hidden" name="id" value={report.id} />
                    <input type="hidden" name="back" value="reports" />
                    <SubmitButton className="btn btn-primary" pendingLabel={t("action.sending")}>
                      <Eye aria-hidden="true" size={20} />
                      {t("staff.ack")}
                    </SubmitButton>
                  </form>
                ) : null}
                {report.status !== "fixed" ? (
                  <details className="open:basis-full">
                    <summary className="flex min-h-11 cursor-pointer items-center font-bold">{t("action.referDetails")}</summary>
                    <div className="pt-3">
                      <ReferForm id={report.id} responder={report.responder} back="reports" t={t} />
                    </div>
                  </details>
                ) : null}
                {stillBroken.has(report.id) ? (
                  <p className="font-bold">{t("detail.stillBroken.count", { n: stillBroken.get(report.id) ?? 0 })}</p>
                ) : null}
              </ReportRow>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
