"use client";
// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
// The map app shell for / and /board: the live clock map, the nameplate panel, and the list panel
// (a side panel on a PC, a bottom sheet on a phone). It holds only what the visitor changes here:
// which pin is selected and whether the list is open. The list and filters arrive as server-rendered
// slots, so they exist in the HTML before any script runs.
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { ChevronDown, ChevronUp, PanelRightClose, PanelRightOpen, PlusCircle } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { ReportStatus } from "@/lib/schemas/report";
import { ClockMap } from "./ClockMap";
import type { MapPin } from "./mapTypes";
import { ReportCard } from "./ReportCard";
import { StatusCounters } from "./StatusCounters";

export type MapAppProps = {
  pins: MapPin[];
  counts: Record<ReportStatus, number>;
  heading: string;
  lede: string;
  /** Barangay and status filters (server-rendered). */
  filters: ReactNode;
  /** The grouped list, or the empty state (server-rendered). */
  list: ReactNode;
  /** The list sheet starts open (the board) or peeking (the home map). */
  initialSheetOpen: boolean;
  /** No map at all: a plain full-width list for slow networks and old computers. */
  listOnly: boolean;
  fitKey: string;
  /** Where the plain list and the map live, with the current filters kept. */
  listHref: string;
  mapHref: string;
};

const isPhoneLayout = () => window.matchMedia("(max-width: 63.99rem)").matches;

export function MapApp({ pins, counts, heading, lede, filters, list, initialSheetOpen, listOnly, fitKey, listHref, mapHref }: MapAppProps) {
  const t = useT();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(initialSheetOpen);
  const [collapsed, setCollapsed] = useState(false);
  const nameplate = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const listBox = useRef<HTMLDivElement>(null);

  // A selection that the current filter no longer shows simply is not one.
  const selected = pins.find((pin) => pin.id === selectedId) ?? null;

  // Escape clears the selection first; on a phone a second Escape folds the sheet down.
  useEffect(() => {
    if (listOnly) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (selected) setSelectedId(null);
      else if (sheetOpen && isPhoneLayout()) setSheetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [listOnly, selected, sheetOpen]);

  // The selected pin's row is marked in the list and scrolled into view.
  useEffect(() => {
    const box = listBox.current;
    if (!box) return;
    for (const row of box.querySelectorAll<HTMLElement>("[data-report-id]")) {
      row.dataset.selected = String(row.dataset.reportId === selected?.id);
      if (row.dataset.reportId === selected?.id) row.scrollIntoView({ block: "nearest" });
    }
  }, [selected?.id, pins, list]);

  // A plain click on a row selects its pin instead of leaving the map. Modified clicks still open the
  // report in a new tab, and "Open report" on the card is the way in.
  const onListClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const row = (event.target as HTMLElement).closest<HTMLElement>("[data-report-id]");
    if (!row?.dataset.reportId) return;
    event.preventDefault();
    setSelectedId(row.dataset.reportId);
    if (isPhoneLayout()) setSheetOpen(false);
  };

  // Frame the pins clear of the nameplate that floats over the left of the map.
  const insets = () => {
    const plate = nameplate.current?.getBoundingClientRect();
    const box = stage.current?.getBoundingClientRect();
    const left = plate && box && plate.width > 0 ? Math.max(24, plate.right - box.left + 16) : 24;
    return { topLeft: [left, 24] as [number, number], bottomRight: [24, 24] as [number, number] };
  };

  const fileButton = (
    <Link href="/report" className="btn btn-primary">
      <PlusCircle aria-hidden="true" size={20} />
      {t("nav.report")}
    </Link>
  );

  if (listOnly) {
    return (
      <div className="map-listview">
        <div className="map-listview-inner">
          <h1 className="map-listview-title">{heading}</h1>
          <p className="map-lede">{lede}</p>
          <StatusCounters counts={counts} />
          <div className="map-actions">
            {fileButton}
            <Link href={mapHref} className="btn btn-quiet">
              {t("map.backToMap")}
            </Link>
          </div>
          {filters}
          {list}
          <p className="map-emergency">{t("footer.emergency")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="map-app" data-sheet={sheetOpen ? "open" : "peek"} data-collapsed={collapsed} data-card={selected ? "true" : "false"}>
      <h1 className="sr-only">{heading}</h1>

      {/* PC only: the nameplate floats over the left of the map. */}
      <section ref={nameplate} className="map-nameplate housing" aria-label={t("brand.name")}>
        <p aria-hidden="true" className="map-wordmark">
          {heading}
        </p>
        <p className="map-lede">{lede}</p>
        <StatusCounters counts={counts} />
        <div className="map-actions">
          {fileButton}
          <Link href="/about" className="map-link">
            {t("landing.how")}
          </Link>
        </div>
        <p className="map-emergency">{t("footer.emergency")}</p>
      </section>

      <div ref={stage} className="map-stage">
        <ClockMap pins={pins} selectedId={selected?.id ?? null} onSelect={setSelectedId} fitKey={fitKey} insets={insets} className="h-full w-full" />
      </div>

      <noscript>
        <p className="map-noscript">
          {t("map.noscript")} <Link href={listHref}>{t("map.listOnly")}</Link>
        </p>
      </noscript>

      <aside className="map-aside" aria-label={t("map.panel")}>
        {/* PC: folds the list away so the map can take the space. */}
        <button
          type="button"
          className="map-tab"
          aria-expanded={!collapsed}
          aria-controls="map-body"
          aria-label={collapsed ? t("map.show") : t("map.hide")}
          onClick={() => setCollapsed((value) => !value)}
        >
          {collapsed ? <PanelRightOpen aria-hidden="true" size={22} /> : <PanelRightClose aria-hidden="true" size={22} />}
        </button>

        {/* Phone: the sheet's peek is the one-line promise, the three counters and the handle, then the one main action. */}
        <p className="map-peek-line">{t("brand.tagline")}</p>
        <div className="map-head">
          <StatusCounters counts={counts} />
          <button
            type="button"
            className="map-handle"
            aria-expanded={sheetOpen}
            aria-controls="map-body"
            aria-label={sheetOpen ? t("map.hide") : t("map.show")}
            onClick={() => setSheetOpen((value) => !value)}
          >
            {sheetOpen ? <ChevronDown aria-hidden="true" size={22} /> : <ChevronUp aria-hidden="true" size={22} />}
          </button>
        </div>
        {selected ? null : <div className="map-cta">{fileButton}</div>}
        {selected ? <ReportCard pin={selected} onClose={() => setSelectedId(null)} /> : null}

        <div id="map-body" className="map-body">
          {filters}
          <div ref={listBox} onClick={onListClick}>
            {list}
          </div>
          <div className="map-foot">
            <Link href={listHref} className="map-link">
              {t("map.listOnly")}
            </Link>
            <Link href="/about" className="map-link map-foot-phone">
              {t("landing.how")}
            </Link>
            <p className="map-emergency map-foot-phone">{t("footer.emergency")}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
