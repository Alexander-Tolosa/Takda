"use client";
// FEATURE: report-filing | OWNER: Nizon | STATUS: built
import { TriangleAlert } from "lucide-react";
import { useT } from "@/lib/i18n/client";

// CLAUDE.md rule 12: Takda is not an emergency line. Shown on the form and on electrical reports.
export function ElectricalWarning() {
  const t = useT();
  return (
    <div role="note" className="flex gap-3 border-2 border-ink bg-marigold-tint p-4">
      <TriangleAlert aria-hidden="true" size={28} className="mt-0.5 shrink-0" />
      <div>
        <p className="font-display text-xl font-semibold">{t("report.warn.electrical.title")}</p>
        <p>{t("report.warn.electrical.body")}</p>
      </div>
    </div>
  );
}
