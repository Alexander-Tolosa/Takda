"use client";
// FEATURE: public-board | OWNER: Nizon | STATUS: built
// The map app shell for / and /board: the live clock map and one list panel
// (floating on the left on a PC, a bottom sheet on a phone). It holds only what the visitor changes here:
// which pin is selected and whether the list is open. The list and filters arrive as server-rendered
// slots, so they exist in the HTML before any script runs.
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { ChevronDown, ChevronUp, PanelLeftClose, PanelLeftOpen, PlusCircle } from "lucide-react";
import { Register } from "@/components/register/Register";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { useT } from "@/lib/i18n/client";
import type { ReportStatus } from "@/lib/schemas/report";
import { ClockMap } from "./ClockMap";
import { HeaderClock, headerHeight, liftHeader } from "./HeaderClock";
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
  // When these ages came from the server, for the clocks that appear and disappear below.
  const [arrival, setArrival] = useState(() => ({ pins, at: performance.now() }));
  if (arrival.pins !== pins) setArrival(() => ({ pins, at: performance.now() }));
  const panel = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const listBox = useRef<HTMLDivElement>(null);
  const bigClock = useRef<HTMLButtonElement>(null);
  const [bigClockSeen, setBigClockSeen] = useState(true);
  const focusCard = useRef(false);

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

  // Frame the pins clear of the header and of the panel that floats over the left of the map on a PC.
  const insets = () => {
    const card = panel.current?.getBoundingClientRect();
    const box = stage.current?.getBoundingClientRect();
    const left = !isPhoneLayout() && card && box ? Math.max(24, card.right - box.left + 16) : 24;
    return { topLeft: [left, headerHeight() + 24] as [number, number], bottomRight: [24, 24] as [number, number] };
  };

  // The open report that has waited longest, from the server ages.
  const longest = pins
    .filter((pin) => pin.status !== "fixed" && pin.age_seconds !== undefined)
    .sort((a, b) => (b.age_seconds ?? 0) - (a.age_seconds ?? 0))[0];

  // The big clock goes when the panel is folded, when a card takes its place, and on a sideways phone.
  // Watching the clock itself covers all of them, and the wait then carries on in the header.
  useEffect(() => {
    const clock = bigClock.current;
    if (!clock) return;
    const watcher = new IntersectionObserver(([entry]) => setBigClockSeen(entry.isIntersecting));
    watcher.observe(clock);
    return () => watcher.disconnect();
  }, [longest?.id, selected?.id, listOnly]);
  // Not for the longest wait's own card: that shows the same clock large.
  const clockInHeader = longest && !listOnly && (selected ? selected.id !== longest.id : !bigClockSeen);

  // Opening a card from the longest wait removes the button that was pressed, so focus moves to the card.
  const openLongest = () => {
    if (!longest) return;
    focusCard.current = true;
    setCollapsed(false);
    setSelectedId(longest.id);
  };
  useEffect(() => {
    if (!focusCard.current || !selected) return;
    focusCard.current = false;
    panel.current?.querySelector<HTMLElement>(".map-card-close")?.focus({ preventScroll: true });
  }, [selected]);

  // Each view starts with the header at rest. The map lifts it when first touched, the list when scrolled.
  useEffect(() => {
    liftHeader(false);
  }, [listOnly]);

  const fileButton = (
    <Link href="/report" className="btn btn-primary">
      <PlusCircle aria-hidden="true" size={20} />
      {t("nav.report")}
    </Link>
  );

  if (listOnly) {
    return (
      <div className="map-listview" onScroll={(event) => liftHeader(event.currentTarget.scrollTop > 8)}>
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
      {clockInHeader ? <HeaderClock pin={longest} arrivedAt={arrival.at} onOpen={openLongest} /> : null}

      <noscript>
        <p className="map-noscript">
          {t("map.noscript")} <Link href={listHref}>{t("map.listOnly")}</Link>
        </p>
      </noscript>

      <aside ref={panel} className="map-aside" aria-label={t("map.panel")}>
        {/* PC: folds the list away so the map can take the space. */}
        <button
          type="button"
          className="map-tab"
          aria-expanded={!collapsed}
          aria-controls="map-body"
          aria-label={collapsed ? t("map.show") : t("map.hide")}
          onClick={() => setCollapsed((value) => !value)}
        >
          {collapsed ? <PanelLeftOpen aria-hidden="true" size={22} /> : <PanelLeftClose aria-hidden="true" size={22} />}
        </button>

        {/* Phone: the sheet's peek is the one-line promise, the main action and the longest wait. */}
        <p className="map-peek-line">{t("brand.tagline")}</p>
        <div className="map-head">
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
        {selected ? <ReportCard pin={selected} arrivedAt={arrival.at} onClose={() => setSelectedId(null)} /> : null}

        {longest && !selected ? (
          <button type="button" ref={bigClock} className="map-longest text-start" onClick={openLongest}>
            <span className="map-card-caption">{t("map.longest")}</span>
            <Register report={{ age_seconds: longest.age_seconds ?? 0, status: longest.status }} size="large" arrivedAt={arrival.at} />
            <span className="flex flex-wrap items-center gap-x-3 font-semibold">
              {longest.category ? t(`category.${longest.category}`) : longest.title} <span className="font-normal text-soft">{longest.place}</span>
              <StatusStamp status={longest.status} label={t(STATUS_LABEL_KEY[longest.status])} />
            </span>
                        </button>
        ) : null}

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

      {/* After the panel in the document, so Tab reaches "File a report" before every pin. */}
      <div
        ref={stage}
        className="map-stage"
        onPointerDownCapture={() => liftHeader(true)}
        onWheelCapture={() => liftHeader(true)}
        onKeyDownCapture={(event) => {
          if (event.key !== "Tab") liftHeader(true);
        }}
      >
        <ClockMap pins={pins} selectedId={selected?.id ?? null} onSelect={setSelectedId} fitKey={fitKey} insets={insets} className="h-full w-full" />
      </div>
    </div>
  );
}
