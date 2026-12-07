"use client";
// FEATURE: report-filing | OWNER: Nizon | STATUS: built
import { TriangleAlert } from "lucide-react";
import { useT } from "@/lib/i18n/client";

// CLAUDE.md rule 12: Takda is not an emergency line. Shown on the form and on electrical reports.
// Brick is for hazards only: the colour always comes with the icon and the words.
export function ElectricalWarning() {
  const t = useT();
  return (
    <div role="note" className="hazard-note">
      <TriangleAlert aria-hidden="true" size={28} />
      <div>
        <p className="font-display text-xl font-bold uppercase tracking-wide">{t("report.warn.electrical.title")}</p>
        <p>{t("report.warn.electrical.body")}</p>
      </div>
    </div>
  );
}
