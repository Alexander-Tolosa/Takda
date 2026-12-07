// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Readout } from "@/components/Readout";
import { getDemoStore } from "@/lib/demo/store";
import { requireStaff } from "@/lib/demo/session";
import { getT } from "@/lib/i18n/server";

// The office's own history, from the append-only events. It is a record, not a score:
// no response times, no ranking, no other office (CLAUDE.md rule 11).
export default async function StaffActivityPage() {
  const staff = await requireStaff();
  const { t } = await getT();
  const items = getDemoStore().activity(staff);
  const format = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" });

  return (
    <div className="space-y-6">
      <Link href="/staff" className="back-link">
        <ArrowLeft aria-hidden="true" size={18} />
        {t("staff.back")}
      </Link>
      <header className="max-w-2xl">
        <h1 className="text-(length:--text-h1)">{t("activity.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("activity.lede")}</p>
      </header>

      {items.length === 0 ? (
        <div className="panel flex flex-col items-center gap-4 p-8 text-center">
          <Readout groups={[{ value: 0, digits: 2 }]} spoken="" />
          <p className="text-lg">{t("activity.empty")}</p>
        </div>
      ) : (
        <ol className="ledger">
          {items.map((item) => (
            <li key={item.id} className="grid gap-x-6 gap-y-1 py-3 sm:px-3 md:grid-cols-[11rem_minmax(0,1fr)]">
              <time dateTime={item.created_at} className="ledger-time md:pt-0.5">
                {format.format(new Date(item.created_at))}
              </time>
              <div>
                <p className="font-bold">
                  {t(`activity.${item.kind}`, {
                    category: t(`category.${item.category}`),
                    barangay: item.barangay_name,
                    other: item.other ? t(`responder.${item.other}`) : "",
                  })}
                </p>
                {/* Public notes are staff text: plain text only, never HTML. */}
                {item.public_note ? <p className="mt-1 rounded-control border border-bakelite bg-acknowledged-tint px-3 py-1">{item.public_note}</p> : null}
                <Link href={`/staff/reports/${item.report_id}`} className="inline-flex min-h-11 items-center font-semibold">
                  {t("activity.open")}
                </Link>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
