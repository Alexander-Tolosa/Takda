// FEATURE: report-detail | OWNER: Nizon | STATUS: built (demo data)
import { ArrowRightLeft, BadgeCheck, Eye, Inbox, Link2, type LucideIcon } from "lucide-react";
import type { PublicReportEvent } from "@/lib/schemas/report";
import type { T } from "@/lib/i18n/server";

// Status events carry the same icon as their seal tag; the word is always written beside it.
const ICON: Record<PublicReportEvent["kind"], LucideIcon> = {
  filed: Inbox,
  merged: Link2,
  acknowledged: Eye,
  referred: ArrowRightLeft,
  fixed: BadgeCheck,
};

// The report's history, oldest first. Events are append-only, so this list only ever grows.
export function Timeline({ events, t }: { events: PublicReportEvent[]; t: T; lang: string }) {
  const day = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeZone: "Asia/Manila" });
  const clock = new Intl.DateTimeFormat("en-PH", { timeStyle: "short", timeZone: "Asia/Manila" });
  return (
    <ol className="ledger panel tl">
      {events.map((event) => {
        const Icon = ICON[event.kind];
        const when = new Date(event.created_at);
        return (
          <li key={event.id}>
            <time dateTime={event.created_at} className="tl-time">
              <span>{day.format(when)}</span>
              <span>{clock.format(when)}</span>
            </time>
            <div className="min-w-0">
              <p className="tl-what">
                <Icon aria-hidden="true" size={20} />
                {event.kind === "referred" && event.from_responder && event.to_responder
                  ? t("event.referred", { from: t(`responder.${event.from_responder}`), to: t(`responder.${event.to_responder}`) })
                  : t(`event.${event.kind}`)}
              </p>
              {/* Public notes are citizen/staff text: rendered as plain text only, never as HTML. */}
              {event.public_note ? <p className="tl-note">{event.public_note}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
