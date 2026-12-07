// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from "lucide-react";

// One message slip for flash messages and warnings. Colour is never alone: every tone has its own
// icon. Brick is only for errors. Warnings (location checks) never block anything.
export type NoticeTone = "ok" | "error" | "warn" | "info";

const ICON: Record<NoticeTone, LucideIcon> = { ok: CircleCheck, error: CircleAlert, warn: TriangleAlert, info: Info };

export function Notice({ tone, children }: { tone: NoticeTone; children: ReactNode }) {
  const Icon = ICON[tone];
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`notice notice-${tone}`}>
      <Icon aria-hidden="true" size={20} />
      <span className="min-w-0">{children}</span>
    </p>
  );
}
