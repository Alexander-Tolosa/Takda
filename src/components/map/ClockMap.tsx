"use client";
// FEATURE: public-board | OWNER: Nizon | STATUS: built
// The live clock map. The Leaflet map is created once and never rebuilt: a refresh of the page data
// only changes the pins that differ, so pan and zoom survive it. Every pin is a register (plain DOM,
// see pinDom.ts) and one shared timer rolls all their digits, so no pin is ever re-created per tick.
import { useEffect, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import { STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { liveAgeFromTick, subscribeTick } from "@/components/register/registerDom";
import { LoaderCover } from "@/components/loader/TakdaLoader";
import { useT } from "@/lib/i18n/client";
import { splitDuration } from "@/lib/rules/clock";
import { ReportStatus } from "@/lib/schemas/report";
import { createMap } from "./leafletBase";
import type { MapPin } from "./mapTypes";
import { createGroupElement, createPinElement, type GroupElement, type PinElement } from "./pinDom";

export type ClockMapProps = {
  pins: MapPin[];
  /** "city": every pin, selectable. "single": one pin, centred, not selectable. Fixed at mount. */
  mode?: "city" | "single";
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  /** The map frames the pins once, and again whenever this changes (a new filter), never on a refresh. */
  fitKey?: string;
  /** Space the page's own panels cover, so framing and panning keep pins clear of them. */
  insets?: () => { topLeft: [number, number]; bottomRight: [number, number] };
  className?: string;
};

type Entry = { marker: Leaflet.Marker; pin: PinElement; data: MapPin; arrivedMs: number; rank: number };
// Reports whose registers would overlap on screen, shown as one bigger register while they stay together.
type Group = { key: string; ids: string[]; marker: Leaflet.Marker; el: GroupElement; oldest: Entry };
type Ready = { L: typeof Leaflet; map: Leaflet.Map };
type T = ReturnType<typeof useT>;

// Below this zoom the registers show only their largest unit, so crowded pins stay readable.
const FULL_ZOOM = 15;
const NONE: [number, number] = [0, 0];

// Approximate pin boxes in px (width, height above the anchor), used only to decide what collides.
// A group register is the widest: three seals, the age and the count.
// From 640 px the register also shows minutes, so rows and groups are wider.
const BOXES = {
  phone: { compact: { w: 76, h: 46 }, row: { w: 100, h: 46 }, group: { w: 188, h: 50 } },
  wide: { compact: { w: 76, h: 46 }, row: { w: 100, h: 46 }, group: { w: 188, h: 50 } },
};
const GAP = 4;
type Box = { l: number; r: number; t: number; b: number };
const boxAt = (p: { x: number; y: number }, size: { w: number; h: number }): Box => ({ l: p.x - size.w / 2, r: p.x + size.w / 2, t: p.y - size.h, b: p.y + 4 });
const sameBox = (a: Box, b: Box) => a.l === b.l && a.r === b.r && a.t === b.t && a.b === b.b;
const hits = (a: Box, b: Box) => a.l < b.r + GAP && b.l < a.r + GAP && a.t < b.b + GAP && b.t < a.b + GAP;

// Leaflet orders markers by screen position plus this offset. Steps of 10000 let age beat position:
// the oldest open report is on top, fixed reports sit under every open one, the selected one over all.
const zOffset = (entry: Entry, selected: boolean) => (selected ? 1_000_000 : entry.data.status === "fixed" ? 0 : 20_000 + entry.rank * 10_000);

// Oldest open report first, fixed reports after every open one.
const weight = (entry: Entry) => (entry.data.status === "fixed" ? 0 : 1_000_000_000) + (entry.data.age_seconds ?? 0);

const motionAllowed = () =>
  window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

// The accessible name of a pin, built from dictionary strings. Rebuilt about once a minute.
function nameFor(tt: T, entry: Entry): string {
  const { data } = entry;
  const parts: string[] = [data.category ? tt(`category.${data.category}`) : data.title];
  if (data.category) {
    if (data.place) parts.push(data.place);
    parts.push(tt(STATUS_LABEL_KEY[data.status]));
  }
  if (data.age_seconds !== undefined) {
    const { days, hours } = splitDuration(liveAgeFromTick({ age_seconds: data.age_seconds, status: data.status }, entry.arrivedMs));
    parts.push(tt(data.status === "fixed" ? "map.pin.fixedIn" : "map.pin.waiting", { d: days, h: hours }));
  }
  if (data.confirmations) {
    parts.push(tt(data.confirmations === 1 ? "board.confirm.one" : "board.confirm.other", { n: data.confirmations }));
  }
  return parts.join(", ");
}

// The accessible name of a group register, from dictionary strings.
function groupNameFor(tt: T, group: Group): string {
  const { days, hours } = splitDuration(liveAgeFromTick({ age_seconds: group.oldest.data.age_seconds ?? 0, status: group.oldest.data.status }, group.oldest.arrivedMs));
  const vars = { n: group.ids.length, place: group.oldest.data.place ?? "", d: days, h: hours };
  if (group.oldest.data.status === "fixed") return tt("map.group.nameFixed", vars);
  return tt(group.oldest.data.place ? "map.group.name" : "map.group.nameNoPlace", vars);
}

export function ClockMap({ pins, mode = "city", selectedId = null, onSelect, fitKey, insets, className }: ClockMapProps) {
  const t = useT();
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState<Ready | null>(null);
  const [failed, setFailed] = useState(false);
  const entries = useRef(new Map<string, Entry>());
  const groups = useRef(new Map<string, Group>());
  // Re-runs the screen-space collision pass. Set once the map exists; called after every marker sync.
  const layout = useRef<(() => void) | null>(null);
  const compact = useRef(false);
  const fitted = useRef<string | null>(null);
  // Latest values for code that outlives a render (map events, the timer), updated in an effect.
  const latest = useRef({ t, onSelect, selectedId, insets });
  useEffect(() => {
    latest.current = { t, onSelect, selectedId, insets };
  });

  // Effect 1: create the map ONCE. Nothing here depends on the pins.
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    let cancelled = false;
    let teardown: (() => void) | undefined;
    const pinEntries = entries.current;
    const groupEntries = groups.current;

    createMap(element, () => cancelled).then((created) => {
      if (!created) return;
      const { L, map } = created;
      // Bottom right keeps the zoom buttons clear of the nameplate and the list.
      map.zoomControl.setPosition("bottomright");
      compact.current = mode === "city" && map.getZoom() < FULL_ZOOM;

      // The panels beside and over the map change its size, so Leaflet is told each time.
      const observer = new ResizeObserver(() => map.invalidateSize());
      observer.observe(element);

      let frame = 0;
      // The collision pass. Registers whose boxes would overlap on screen are grouped (the oldest open
      // report seeds a group) into ONE bigger register, never shrunk into dots. The oldest open report
      // and every group show days and hours; other solo pins show the largest unit unless the row fits.
      const runLayout = () => {
        compact.current = mode === "city" && map.getZoom() < FULL_ZOOM;
        if (mode !== "city") return;
        const BOX_COMPACT = (window.innerWidth >= 640 ? BOXES.wide : BOXES.phone).compact;
        const BOX_ROW = (window.innerWidth >= 640 ? BOXES.wide : BOXES.phone).row;
        const BOX_GROUP = (window.innerWidth >= 640 ? BOXES.wide : BOXES.phone).group;
        const selected = latest.current.selectedId;
        const sorted = [...pinEntries.entries()]
          .map(([id, entry]) => ({ id, entry, p: map.latLngToContainerPoint(entry.marker.getLatLng()) }))
          .sort((a, b) => weight(b.entry) - weight(a.entry));
        const featured = sorted.find((item) => item.entry.data.status !== "fixed")?.id ?? null;
        const baseBox = (id: string) => (id === featured || !compact.current ? BOX_ROW : BOX_COMPACT);

        const used = new Set<string>();
        const solos: typeof sorted = [];
        const grouped: (typeof sorted)[] = [];
        // The selected pin always stays on its own, so its card and ring are never hidden in a stack.
        const free = sorted.filter((item) => item.id !== selected);
        if (selected && pinEntries.has(selected)) solos.push(...sorted.filter((item) => item.id === selected));
        for (const seed of free) {
          if (used.has(seed.id)) continue;
          used.add(seed.id);
          const members = [seed];
          for (let grew = true; grew; ) {
            grew = false;
            const seedBox = boxAt(seed.p, members.length > 1 ? BOX_GROUP : baseBox(seed.id));
            for (const other of free) {
              if (used.has(other.id) || !hits(seedBox, boxAt(other.p, baseBox(other.id)))) continue;
              used.add(other.id);
              members.push(other);
              grew = true;
            }
          }
          if (members.length > 1) grouped.push(members);
          else solos.push(seed);
        }

        // Solo pins at low zoom start compact; each is upgraded to the row when the row clears every other box.
        const size = new Map<string, { w: number; h: number }>();
        for (const item of solos) size.set(item.id, item.id === selected || item.id === featured || !compact.current ? BOX_ROW : BOX_COMPACT);
        const obstacles = () => [
          ...grouped.map((members) => boxAt(members[0].p, BOX_GROUP)),
          ...solos.map((item) => boxAt(item.p, size.get(item.id) ?? BOX_ROW)),
        ];
        for (const item of solos) {
          if (size.get(item.id) !== BOX_COMPACT) continue;
          const row = boxAt(item.p, BOX_ROW);
          const own = boxAt(item.p, BOX_COMPACT);
          if (!obstacles().some((box) => !sameBox(box, own) && hits(row, box))) size.set(item.id, BOX_ROW);
        }

        for (const item of solos) {
          item.entry.marker.getElement()?.classList.remove("is-grouped");
          item.entry.pin.setCompact(size.get(item.id) === BOX_COMPACT);
        }

        // Groups: keep the register of an unchanged membership, build one for a new membership.
        const keep = new Set<string>();
        for (const members of grouped) {
          const key = members.map((item) => item.id).sort().join("|");
          keep.add(key);
          for (const item of members) item.entry.marker.getElement()?.classList.add("is-grouped");
          const open = members.filter((item) => item.entry.data.status !== "fixed");
          const oldest = (open[0] ?? members[0]).entry;
          const statuses = ReportStatus.options.filter((status) => members.some((item) => item.entry.data.status === status));
          let group = groupEntries.get(key);
          if (!group) {
            const { t: tt } = latest.current;
            const labels = { d: tt("clock.d"), h: tt("clock.h"), m: tt("clock.m"), s: tt("clock.s") };
            const el = createGroupElement({ status: oldest.data.status, ageSeconds: oldest.data.age_seconds ?? 0, labels });
            const icon = L.divIcon({ html: el.el, className: "takda-marker", iconSize: NONE, iconAnchor: NONE });
            const marker = L.marker(oldest.marker.getLatLng(), { icon, keyboard: true, interactive: true }).addTo(map);
            group = { key, ids: members.map((item) => item.id), marker, el, oldest };
            const made = group;
            groupEntries.set(key, made);
            marker.on("click", () => zoomIntoGroup(made));
            showClearOnFocus(map, marker, () => latest.current.insets);
            // Leaflet only turns Enter into a click for markers with a popup, so the keys are handled here.
            marker.getElement()?.addEventListener("keydown", (event) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              zoomIntoGroup(made);
            });
          }
          group.oldest = oldest;
          const at = group.marker.getLatLng();
          const seedAt = oldest.marker.getLatLng();
          if (at.lat !== seedAt.lat || at.lng !== seedAt.lng) group.marker.setLatLng(seedAt);
          group.marker.setZIndexOffset(25_000 + Math.max(...members.map((item) => item.entry.rank)) * 10_000);
          group.el.setState({
            status: oldest.data.status,
            statuses,
            count: members.length,
            countLabel: latest.current.t("map.group.count", { n: members.length }),
          });
          group.el.register.update(liveAgeFromTick({ age_seconds: oldest.data.age_seconds ?? 0, status: oldest.data.status }, oldest.arrivedMs));
          group.marker.getElement()?.setAttribute("aria-label", groupNameFor(latest.current.t, group));
          // A group stands for several places, so it may slide sideways to stay fully on the map.
          const half = group.el.el.offsetWidth / 2;
          const x = map.latLngToContainerPoint(seedAt).x;
          const room = map.getSize().x - 8;
          const dx = x - half < 8 ? 8 - (x - half) : x + half > room ? room - (x + half) : 0;
          group.el.el.style.translate = `${dx}px 0`;
        }
        for (const [key, group] of groupEntries) {
          if (keep.has(key)) continue;
          group.marker.remove();
          group.el.destroy();
          groupEntries.delete(key);
        }
      };

      // Tapping a group zooms until its members separate. Where they cannot (the same spot, or already
      // as close as the map goes), it selects the oldest instead so the report can still be reached.
      const zoomIntoGroup = (group: Group) => {
        const points = group.ids.flatMap((id) => {
          const entry = pinEntries.get(id);
          return entry ? [entry.marker.getLatLng()] : [];
        });
        const bounds = L.latLngBounds(points);
        const pad = latest.current.insets?.() ?? { topLeft: [24, 24] as [number, number], bottomRight: [24, 24] as [number, number] };
        // A register stands about 60 px above its anchor and is wide. The right side also keeps clear of
        // the zoom keys and the bottom of the attribution strip, so no member lands under the controls.
        const topLeft: [number, number] = [pad.topLeft[0] + 96, pad.topLeft[1] + 72];
        const bottomRight: [number, number] = [pad.bottomRight[0] + 96, pad.bottomRight[1] + 48];
        const same = bounds.getSouthWest().distanceTo(bounds.getNorthEast()) < 2;
        if (same || map.getZoom() >= map.getMaxZoom()) {
          const oldest = group.oldest;
          latest.current.onSelect?.([...pinEntries.entries()].find(([, entry]) => entry === oldest)?.[0] ?? null);
          return;
        }
        const fit = map.getBoundsZoom(bounds, false, L.point(topLeft[0] + bottomRight[0], topLeft[1] + bottomRight[1]));
        if (fit > map.getZoom()) {
          // Frame every member inside the clear area, the same way the first view is framed.
          map.fitBounds(bounds, {
            paddingTopLeft: topLeft,
            paddingBottomRight: bottomRight,
            maxZoom: map.getMaxZoom(),
            animate: motionAllowed(),
          });
          return;
        }
        // The members already fill the clear area: one level in still pulls their registers apart.
        map.setView(bounds.getCenter(), Math.min(map.getMaxZoom(), map.getZoom() + 1), { animate: motionAllowed() });
      };

      // Coalesced, so a burst of map events costs one pass. Never run per tick.
      const schedule = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(runLayout);
      };
      layout.current = runLayout;
      map.on("zoomend moveend resize", schedule);
      if (mode === "city") map.on("click", () => latest.current.onSelect?.(null));

      // One listener for every pin: it rolls the digits and renews the spoken names each minute.
      let seconds = 0;
      const unsubscribe = subscribeTick(() => {
        seconds += 1;
        for (const entry of pinEntries.values()) {
          const age = entry.data.age_seconds;
          if (age === undefined) continue;
          entry.pin.register?.update(liveAgeFromTick({ age_seconds: age, status: entry.data.status }, entry.arrivedMs));
          if (seconds % 60 === 0) entry.marker.getElement()?.setAttribute("aria-label", nameFor(latest.current.t, entry));
        }
        for (const group of groupEntries.values()) {
          const { oldest } = group;
          group.el.register.update(liveAgeFromTick({ age_seconds: oldest.data.age_seconds ?? 0, status: oldest.data.status }, oldest.arrivedMs));
          if (seconds % 60 === 0) group.marker.getElement()?.setAttribute("aria-label", groupNameFor(latest.current.t, group));
        }
      });

      teardown = () => {
        unsubscribe();
        observer.disconnect();
        cancelAnimationFrame(frame);
        layout.current = null;
        for (const entry of pinEntries.values()) entry.pin.destroy();
        for (const group of groupEntries.values()) group.el.destroy();
        pinEntries.clear();
        groupEntries.clear();
        fitted.current = null;
        map.remove();
        setReady(null);
      };
      setReady({ L, map });
    }).catch((error: unknown) => {
      // The panel and the list still work without the map, so the preloader must not stay over it.
      console.error("The map could not start", error);
      if (!cancelled) setFailed(true);
    });

    return () => {
      cancelled = true;
      teardown?.();
    };
    // The map is created once; mode is fixed for the life of the component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Effect 2: bring the markers in line with the pins, keyed by id. Add what is new, update what
  // changed, remove what is gone. The map itself is never touched except to frame the pins.
  useEffect(() => {
    if (!ready) return;
    const { L, map } = ready;
    const pinEntries = entries.current;
    const now = performance.now();
    const interactive = mode === "city";

    // Oldest open report gets the highest rank (and the top z-index).
    const openByAge = pins.filter((pin) => pin.status !== "fixed").sort((a, b) => (a.age_seconds ?? 0) - (b.age_seconds ?? 0));
    const rankOf = (pin: MapPin) => Math.max(0, openByAge.indexOf(pin));

    const seen = new Set<string>();
    pins.forEach((pin) => {
      seen.add(pin.id);
      const existing = pinEntries.get(pin.id);
      if (existing) {
        existing.data = pin;
        existing.arrivedMs = now;
        existing.rank = rankOf(pin);
        existing.pin.setStatus(pin.status);
        existing.pin.setCount(pin.confirmations ?? 0);
        const at = existing.marker.getLatLng();
        if (at.lat !== pin.lat || at.lng !== pin.lng) existing.marker.setLatLng([pin.lat, pin.lng]);
        if (pin.age_seconds !== undefined) existing.pin.register?.update(liveAgeFromTick({ age_seconds: pin.age_seconds, status: pin.status }, now));
        existing.marker.getElement()?.setAttribute("aria-label", nameFor(t, existing));
        return;
      }
      const labels = { d: t("clock.d"), h: t("clock.h"), m: t("clock.m"), s: t("clock.s") };
      const pinEl = createPinElement({ status: pin.status, ageSeconds: pin.age_seconds, count: pin.confirmations ?? 0, labels, compact: compact.current });
      const icon = L.divIcon({ html: pinEl.el, className: "takda-marker", iconSize: NONE, iconAnchor: NONE });
      const marker = L.marker([pin.lat, pin.lng], { icon, keyboard: interactive, interactive }).addTo(map);
      const entry: Entry = { marker, pin: pinEl, data: pin, arrivedMs: now, rank: rankOf(pin) };
      pinEntries.set(pin.id, entry);
      const outer = marker.getElement();
      if (outer) {
        outer.setAttribute("aria-label", nameFor(latest.current.t, entry));
        if (!interactive) outer.setAttribute("role", "img");
      }
      if (interactive) {
        marker.on("click", () => latest.current.onSelect?.(pin.id));
        showClearOnFocus(map, marker, () => latest.current.insets);
        // Leaflet only turns Enter into a click for markers with a popup, so the keys are handled here.
        outer?.addEventListener("keydown", (event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          latest.current.onSelect?.(pin.id);
        });
      }
    });
    for (const [id, entry] of pinEntries) {
      if (seen.has(id)) continue;
      entry.marker.remove();
      entry.pin.destroy();
      pinEntries.delete(id);
    }

    // Frame the pins: once on load, and again only when the filter changes, never on a refresh.
    if (pins.length > 0) {
      const key = mode === "single" ? `${pins[0].id}:${pins[0].lat},${pins[0].lng}` : (fitKey ?? "");
      if (fitted.current !== key) {
        fitted.current = key;
        map.invalidateSize();
        if (mode === "single") map.setView([pins[0].lat, pins[0].lng], 16, { animate: false });
        else {
          const pad = latest.current.insets?.() ?? { topLeft: [32, 32] as [number, number], bottomRight: [32, 32] as [number, number] };
          // Under a header a pin needs its own height as well: it stands about 48 px above its spot.
          const pinRoom = latest.current.insets ? 48 : 0;
          map.fitBounds(
            pins.map((pin) => [pin.lat, pin.lng] as [number, number]),
            { paddingTopLeft: [pad.topLeft[0], pad.topLeft[1] + pinRoom], paddingBottomRight: pad.bottomRight, maxZoom: 16, animate: false },
          );
        }
      }
    }
    paintSelection(entries.current, latest.current.selectedId);
    // New, moved or removed pins change what overlaps, so grouping is worked out again right away.
    layout.current?.();
  }, [ready, pins, mode, fitKey, t]);

  // Effect 3: the selected pin is raised, shown as a full row, and brought into view if it is not.
  useEffect(() => {
    if (!ready) return;
    paintSelection(entries.current, selectedId);
    // The selected pin leaves its group (or its place in the stack) and stands on its own.
    layout.current?.();
    const entry = selectedId ? entries.current.get(selectedId) : undefined;
    if (!entry) return;
    // The sheet or panel may have just changed the map's size; measure again before panning.
    ready.map.invalidateSize({ animate: false });
    showClear(ready.map, entry.marker, latest.current.insets);
  }, [ready, selectedId]);

  return (
    <>
      <div ref={containerRef} role="region" aria-label={t("board.mapLabel")} className={className ?? "h-full w-full"} />
      {/* The board only: the small maps are part of a page that is already readable. */}
      {insets ? <LoaderCover on={!ready && !failed} className="loader-map" /> : null}
    </>
  );
}

// Pans only as far as needed to bring a pin out from under the header and the panels.
function showClear(map: Leaflet.Map, marker: Leaflet.Marker, insets: ClockMapProps["insets"]) {
  const pad = insets?.() ?? { topLeft: [24, 24] as [number, number], bottomRight: [24, 24] as [number, number] };
  // Leave room above the pin for its register, which grows upward from the stem.
  map.panInside(marker.getLatLng(), {
    paddingTopLeft: [pad.topLeft[0] + 24, pad.topLeft[1] + 72],
    paddingBottomRight: [pad.bottomRight[0] + 24, pad.bottomRight[1] + 24],
    animate: motionAllowed(),
  });
}

// Leaflet pans a focused pin onto the map, but knows nothing of what lies over the map. Keyboard only:
// a press also gives focus, and the map must not move under the finger.
function showClearOnFocus(map: Leaflet.Map, marker: Leaflet.Marker, insets: () => ClockMapProps["insets"]) {
  const element = marker.getElement();
  element?.addEventListener("focus", () => {
    const covered = insets();
    if (covered && element.matches(":focus-visible")) showClear(map, marker, covered);
  });
}

function paintSelection(entries: Map<string, Entry>, selectedId: string | null) {
  for (const [id, entry] of entries) {
    const selected = id === selectedId;
    entry.pin.setSelected(selected);
    entry.marker.setZIndexOffset(zOffset(entry, selected));
  }
}
