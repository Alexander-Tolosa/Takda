// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { List, Map as MapIcon, PlusCircle } from "lucide-react";
import { AutoRefresh } from "@/components/AutoRefresh";
import { BarangayFilter } from "@/components/BarangayFilter";
import { ReportMap, type MapPin } from "@/components/ReportMap";
import { ReportRow } from "@/components/ReportRow";
import { STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { getDemoStore } from "@/lib/demo/store";
import { getT } from "@/lib/i18n/server";
import { ReportStatus } from "@/lib/schemas/report";

type SearchParams = Promise<{ barangay?: string; status?: string; view?: string }>;

const STATUSES = ReportStatus.options;

export default async function PublicBoardPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const { t } = await getT();
  const store = getDemoStore();
  const barangays = store.listBarangays();

  // Unknown values in the address fall back to "no filter" rather than failing.
  const barangayId = barangays.some((b) => b.id === params.barangay) ? params.barangay : undefined;
  const parsedStatus = ReportStatus.safeParse(params.status);
  const status = parsedStatus.success ? parsedStatus.data : undefined;
  const view = params.view === "map" ? "map" : "list";

  const reports = store.listBoard({ barangayId, status });
  const counts = store.countByStatus(barangayId);

  const link = (change: { status?: string; view?: string }) => {
    const query = new URLSearchParams();
    if (barangayId) query.set("barangay", barangayId);
    const nextStatus = "status" in change ? change.status : status;
    const nextView = "view" in change ? change.view : view;
    if (nextStatus) query.set("status", nextStatus);
    if (nextView === "map") query.set("view", "map");
    const text = query.toString();
    return text ? `/board?${text}` : "/board";
  };

  const pins: MapPin[] = reports.map((report) => ({
    id: report.id,
    lat: report.lat,
    lng: report.lng,
    status: report.status,
    title: `${t(`category.${report.category}`)} · ${t(STATUS_LABEL_KEY[report.status])}`,
    href: `/reports/${report.id}`,
  }));

  return (
    <div className="space-y-6">
      <AutoRefresh />
      <header className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
        <h1 className="max-w-2xl text-3xl font-semibold md:text-5xl">{t("board.title")}</h1>
        <Link href="/report" className="btn btn-primary">
          <PlusCircle aria-hidden="true" size={20} />
          {t("nav.report")}
        </Link>
      </header>

      <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <BarangayFilter barangays={barangays} selected={barangayId} keep={{ status, view: view === "map" ? "map" : undefined }} />
        <nav aria-label={t("board.view")}>
          <ul className="flex gap-0.5 rounded-full bg-paper p-0.5">
            <li>
              <Link href={link({ view: "list" })} aria-current={view === "list" ? "true" : undefined} className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 font-semibold ${view === "list" ? "bg-ink text-paper" : "text-ink"}`}>
                <List aria-hidden="true" size={18} />
                <span className="sr-only sm:not-sr-only">{t("board.view.list")}</span>
              </Link>
            </li>
            <li>
              <Link href={link({ view: "map" })} aria-current={view === "map" ? "true" : undefined} className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 font-semibold ${view === "map" ? "bg-ink text-paper" : "text-ink"}`}>
                <MapIcon aria-hidden="true" size={18} />
                <span className="sr-only sm:not-sr-only">{t("board.view.map")}</span>
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div>
        <nav aria-label={t("board.counts")}>
          <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            <li>
              <Link href={link({ status: undefined })} aria-current={!status ? "true" : undefined} className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] px-4 font-bold ${!status ? "border-ink bg-ink text-paper" : "border-rule bg-transparent text-ink hover:bg-paper"}`}>
                {t("common.all")}
                <span className="clock-digits text-lg">{counts.received + counts.acknowledged + counts.fixed}</span>
              </Link>
            </li>
            {STATUSES.map((value) => (
              <li key={value}>
                <Link href={link({ status: value })} aria-current={status === value ? "true" : undefined} className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] px-4 font-bold ${status === value ? "border-ink bg-ink text-paper" : "border-rule bg-transparent text-ink hover:bg-paper"}`}>
                  {t(STATUS_LABEL_KEY[value])}
                  <span className="clock-digits text-lg">{counts[value]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      </div>

      {reports.length === 0 ? (
        <div className="border-2 border-dashed border-ink p-8 text-center">
          <p className="text-lg">{t("board.empty")}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {barangayId || status ? (
              <Link href="/board" className="btn btn-quiet">
                {t("board.clear")}
              </Link>
            ) : null}
            <Link href="/report" className="btn btn-primary">
              {t("board.emptyAction")}
            </Link>
          </div>
        </div>
      ) : view === "map" ? (
        <ReportMap pins={pins} />
      ) : (
        <div className="space-y-8">
          {[
            { key: "open", heading: t("board.group.open"), items: reports.filter((report) => report.status !== "fixed") },
            { key: "fixed", heading: t("board.group.fixed"), items: reports.filter((report) => report.status === "fixed") },
          ]
            .filter((group) => group.items.length > 0)
            .map((group) => (
              <section key={group.key} aria-labelledby={`group-${group.key}`}>
                <h2 id={`group-${group.key}`} className="mb-2 text-xl font-semibold">
                  {group.heading}
                  <span className="clock-digits ml-2 text-xl text-soft">{group.items.length}</span>
                </h2>
                <ul className="ledger">
                  {group.items.map((report) => (
                    <ReportRow key={`${report.id}:${report.age_seconds}`} report={report} t={t} href={`/reports/${report.id}`} />
                  ))}
                </ul>
              </section>
            ))}
        </div>
      )}
    </div>
  );
}
