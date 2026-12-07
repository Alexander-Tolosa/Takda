// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
import { BadgeCheck, Eye, Inbox, type LucideIcon } from "lucide-react";
import type { ReportStatus } from "@/lib/schemas/report";
import type { DictionaryKey } from "@/lib/i18n/dictionary";

const STYLE: Record<ReportStatus, { icon: LucideIcon; className: string; label: DictionaryKey }> = {
  received: { icon: Inbox, className: "stamp-received", label: "status.received" },
  acknowledged: { icon: Eye, className: "stamp-acknowledged", label: "status.acknowledged" },
  fixed: { icon: BadgeCheck, className: "stamp-fixed", label: "status.fixed" },
};

// A seal tag. Colour is never the only signal: every status has its own icon and its exact word.
// "bare" drops the icon in dense lists, where the written word already carries the meaning.
export function StatusStamp({ status, label, bare = false }: { status: ReportStatus; label: string; bare?: boolean }) {
  const { icon: Icon, className } = STYLE[status];
  return (
    <span className={`stamp ${className}`}>
      {bare ? null : <Icon aria-hidden="true" size={16} strokeWidth={2.25} />}
      {label}
    </span>
  );
}

export const STATUS_LABEL_KEY: Record<ReportStatus, DictionaryKey> = {
  received: "status.received",
  acknowledged: "status.acknowledged",
  fixed: "status.fixed",
};
