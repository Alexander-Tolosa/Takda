"use client";
// FEATURE: public-board | OWNER: Nizon | STATUS: built
// The card for the selected pin: the live register, the seal, what and where, and the way into the
// full report. Opens in the list panel on a PC and in the bottom sheet on a phone.
import Link from "next/link";
import { Users, X } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Register } from "@/components/register/Register";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { useT } from "@/lib/i18n/client";
import type { MapPin } from "./mapTypes";

export function ReportCard({ pin, arrivedAt, onClose }: { pin: MapPin; arrivedAt: number; onClose: () => void }) {
  const t = useT();
  const fixed = pin.status === "fixed";
  const name = pin.category ? t(`category.${pin.category}`) : pin.title;
  const confirmations = pin.confirmations ?? 0;
  const confirmed = t(confirmations === 1 ? "board.confirm.one" : "board.confirm.other", { n: confirmations });
  return (
    <section aria-label={t("map.card")} className="map-card">
      <div className="map-card-head">
        <h2 className="map-card-title">
          {pin.category ? <CategoryIcon category={pin.category} size={22} /> : null}
          {name}
        </h2>
        <button type="button" onClick={onClose} className="map-card-close" aria-label={t("map.card.close")}>
          <X aria-hidden="true" size={20} />
        </button>
      </div>
      <div className="map-card-meta">
        <StatusStamp status={pin.status} label={t(STATUS_LABEL_KEY[pin.status])} />
        <span>{[pin.place, pin.holder].filter(Boolean).join(" · ")}</span>
        {confirmations > 0 ? (
          <span className="inline-flex items-center gap-1" title={confirmed}>
            <Users aria-hidden="true" size={16} />
            {confirmations}
            <span className="sr-only">{confirmed}</span>
          </span>
        ) : null}
      </div>
      <div className="map-card-foot">
        <div>
          <p className="map-card-caption">{fixed ? t("clock.fixedIn") : t("clock.waiting")}</p>
          {pin.age_seconds !== undefined ? <Register report={{ age_seconds: pin.age_seconds, status: pin.status }} size="large" arrivedAt={arrivedAt} /> : null}
        </div>
        <Link href={pin.href} className="btn btn-primary">
          {t("map.card.open")}
        </Link>
      </div>
    </section>
  );
}
