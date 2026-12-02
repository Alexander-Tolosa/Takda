// FEATURE: report-detail | OWNER: Nizon | STATUS: built (demo data)
import type { PublicReportEvent } from "@/lib/schemas/report";
import type { T } from "@/lib/i18n/server";

// The report's history, oldest first. Events are append-only, so this list only ever grows.
export function Timeline({ events, t, lang }: { events: PublicReportEvent[]; t: T; lang: string }) {
  const format = new Intl.DateTimeFormat(lang === "hil" ? "en-PH" : "en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Manila",
  });
  return (
    <ol className="ledger">
      {events.map((event) => (
        <li key={event.id} className="py-3">
          <p className="font-bold">
            {event.kind === "referred" && event.from_responder && event.to_responder
              ? t("event.referred", { from: t(`responder.${event.from_responder}`), to: t(`responder.${event.to_responder}`) })
              : t(`event.${event.kind}`)}
          </p>
          {/* Public notes are citizen/staff text: rendered as plain text only, never as HTML. */}
          {event.public_note ? <p className="mt-1 border-2 border-cobalt bg-cobalt-tint px-3 py-1">{event.public_note}</p> : null}
          <p className="text-sm text-soft">
            <time dateTime={event.created_at}>{format.format(new Date(event.created_at))}</time>
          </p>
        </li>
      ))}
    </ol>
  );
}
