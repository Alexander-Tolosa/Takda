// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import type { Metadata } from "next";
import { ReportFilterForm } from "@/components/ReportFilterForm";
import { ReportMap } from "@/components/ReportMap";
import { requireStaff } from "@/lib/auth/staff";
import { listBarangays } from "@/lib/data/publicReports";
import { listHeld } from "@/lib/data/staffReports";
import { getT } from "@/lib/i18n/server";
import { filterReports, parseReportFilters } from "@/lib/rules/reportFilter";
import { dictionary } from "@/lib/i18n/dictionary";

export const metadata: Metadata = { title: dictionary["map.title"] };

// Where the reports are, for planning a round. Fixed reports stay off unless asked for, so the map
// shows work still to do.
export default async function StaffMapPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const staff = await requireStaff();
  const { t } = await getT();
  const params = await searchParams;
  const filters = parseReportFilters(params);
  const [held, barangays] = await Promise.all([listHeld(staff), staff.responder === "barangay" ? Promise.resolve(null) : listBarangays()]);
  const shown = filterReports(filters.status ? held : held.filter((report) => report.status !== "fixed"), filters);

  return (
    <div className="space-y-6">
      <header className="max-w-2xl">
        <h1 className="text-(length:--text-h1)">{t("map.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("map.lede")}</p>
      </header>
      <ReportFilterForm t={t} filters={filters} barangays={barangays} keep={{}} action="/staff/map" clearHref="/staff/map" />
      <p role="status" className="font-bold">{t(shown.length === 1 ? "filter.count.one" : "filter.count.other", { n: shown.length })}</p>
      {shown.length === 0 ? (
        <p className="panel p-8 text-center text-lg">{t("dash.map.empty")}</p>
      ) : (
        <ReportMap
          key={shown.map((r) => r.id).join()}
          pins={shown.map((report) => ({
            id: report.id,
            lat: report.lat,
            lng: report.lng,
            status: report.status,
            title: `${t(`category.${report.category}`)}, ${report.barangay_name}`,
            href: `/staff/reports/${report.id}`,
            age_seconds: report.age_seconds,
          }))}
        />
      )}
    </div>
  );
}
