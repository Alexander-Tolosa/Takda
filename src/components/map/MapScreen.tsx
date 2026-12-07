// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
// The server half of the map screens: reads the board, builds the filters, the list and the pins, and
// hands them to MapApp. Both / (map leads) and /board (list open) use it, so they never drift apart.
import Link from "next/link";
import { AutoRefresh } from "@/components/AutoRefresh";
import { BarangayFilter } from "@/components/BarangayFilter";
import { ReportRow } from "@/components/ReportRow";
import { STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { getDemoStore } from "@/lib/demo/store";
import { getT } from "@/lib/i18n/server";
import { ReportStatus } from "@/lib/schemas/report";
import { MapApp } from "./MapApp";
import { MapRow } from "./MapRow";
import type { MapPin } from "./mapTypes";

type SearchParams = Promise<{ barangay?: string; status?: string; view?: string }>;

const STATUSES = ReportStatus.options;

export async function MapScreen({ searchParams, basePath, home }: { searchParams: SearchParams; basePath: "/" | "/board"; home: boolean }) {
  const params = await searchParams;
  const { t } = await getT();
  const store = getDemoStore();
  const barangays = store.listBarangays();

  // Unknown values in the address fall back to "no filter" rather than failing.
  const barangayId = barangays.some((b) => b.id === params.barangay) ? params.barangay : undefined;
  const parsedStatus = ReportStatus.safeParse(params.status);
  const status = parsedStatus.success ? parsedStatus.data : undefined;
  const listOnly = params.view === "list";

  const reports = store.listBoard({ barangayId, status });
  const counts = store.countByStatus(barangayId);

  // An address on this page or on the plain list, keeping the filters that are not being changed.
  const address = (path: string, change: { status?: string; list?: boolean }) => {
    const query = new URLSearchParams();
    if (barangayId) query.set("barangay", barangayId);
    const nextStatus = "status" in change ? change.status : status;
    if (nextStatus) query.set("status", nextStatus);
    if (change.list) query.set("view", "list");
    const text = query.toString();
    return text ? `${path}?${text}` : path;
  };
  const here = (change: { status?: string }) => address(basePath, { ...change, list: listOnly });

  const pins: MapPin[] = reports.map((report) => ({
    id: report.id,
    lat: report.lat,
    lng: report.lng,
    status: report.status,
    title: `${t(`category.${report.category}`)} · ${t(STATUS_LABEL_KEY[report.status])}`,
    href: `/reports/${report.id}`,
    age_seconds: report.age_seconds,
    category: report.category,
    place: report.barangay_name,
    holder: t("board.heldBy", { responder: t(`responder.${report.responder}`) }),
    confirmations: report.confirmations,
  }));

  const filters = (
    <div className="map-filters">
      <BarangayFilter barangays={barangays} selected={barangayId} keep={{ status, view: listOnly ? "list" : undefined }} />
      <nav aria-label={t("map.filters")}>
        <ul className="map-chips">
          <li>
            <Link href={here({ status: undefined })} aria-current={!status ? "true" : undefined} className={`btn map-chip ${!status ? "btn-selected" : "btn-quiet"}`}>
              {t("common.all")}
              <span className="clock-digits">{counts.received + counts.acknowledged + counts.fixed}</span>
            </Link>
          </li>
          {STATUSES.map((value) => (
            <li key={value}>
              <Link href={here({ status: value })} aria-current={status === value ? "true" : undefined} className={`btn map-chip ${status === value ? "btn-selected" : "btn-quiet"}`}>
                {t(STATUS_LABEL_KEY[value])}
                <span className="clock-digits">{counts[value]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );

  const Row = listOnly ? ReportRow : MapRow;
  const groups = [
    { key: "open", heading: t("board.group.open"), items: reports.filter((report) => report.status !== "fixed") },
    { key: "fixed", heading: t("board.group.fixed"), items: reports.filter((report) => report.status === "fixed") },
  ].filter((group) => group.items.length > 0);

  const list =
    reports.length === 0 ? (
      <div className="map-empty">
        <p>{t("map.empty")}</p>
        {barangayId || status ? (
          <Link href={address(basePath, { list: listOnly })} className="btn btn-quiet">
            {t("board.clear")}
          </Link>
        ) : (
          <Link href="/report" className="btn btn-quiet">
            {t("board.emptyAction")}
          </Link>
        )}
      </div>
    ) : (
      <div className="map-groups">
        {groups.map((group) => (
          <section key={group.key} aria-labelledby={`group-${group.key}`}>
            <h2 id={`group-${group.key}`} className="map-group-title">
              {group.heading}
              <span className="clock-digits">{group.items.length}</span>
            </h2>
            <ul className="ledger map-list">
              {group.items.map((report) => (
                <Row key={`${report.id}:${report.age_seconds}`} report={report} t={t} href={`/reports/${report.id}`} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    );

  return (
    <>
      <AutoRefresh />
      <MapApp
        pins={pins}
        counts={counts}
        heading={home ? t("brand.name") : t("board.title")}
        lede={home ? t("brand.tagline") : t("board.lede")}
        filters={filters}
        list={list}
        initialSheetOpen={!home}
        listOnly={listOnly}
        fitKey={`${barangayId ?? ""}|${status ?? ""}`}
        listHref={address("/board", { list: true })}
        mapHref={address(basePath, {})}
      />
    </>
  );
}
