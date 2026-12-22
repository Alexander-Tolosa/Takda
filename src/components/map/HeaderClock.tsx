"use client";
// FEATURE: public-board | OWNER: Deghne | STATUS: built
import { createPortal } from "react-dom";
import { Register } from "@/components/register/Register";
import { useT } from "@/lib/i18n/client";
import type { MapPin } from "./mapTypes";

const header = () => document.querySelector<HTMLElement>(".map-header");

/** Lifts the header into a floating bar, or settles it back. The header belongs to SiteShell, so it is marked here and CSS does the rest. */
export const liftHeader = (lifted: boolean) => header()?.toggleAttribute("data-lifted", lifted);

/** How much of the map's top edge the header covers. */
export const headerHeight = () => header()?.offsetHeight ?? 0;

// The longest wait, carried on in the header while its big clock is out of sight. Only shown after
// something changed on the page, never in the first render, so the slot always exists by then.
export function HeaderClock({ pin, arrivedAt, onOpen }: { pin: MapPin; arrivedAt: number; onOpen: () => void }) {
  const t = useT();
  const slot = document.getElementById("map-header-slot");
  if (!slot) return null;
  return createPortal(
    <button type="button" className="map-header-clock" data-status={pin.status} onClick={onOpen}>
      <span className="map-header-dot" aria-hidden="true" />
      <span className="max-lg:sr-only">{t("map.longest")}</span>
      <Register report={{ age_seconds: pin.age_seconds ?? 0, status: pin.status }} size="live" arrivedAt={arrivedAt} />
    </button>,
    slot,
  );
}
