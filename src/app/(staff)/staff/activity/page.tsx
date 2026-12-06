// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
      <Link href="/staff" className="inline-flex min-h-11 items-center gap-1 font-bold">
        <ArrowLeft aria-hidden="true" size={18} />
        {t("staff.back")}
      </Link>
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold md:text-5xl">{t("activity.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("activity.lede")}</p>
      </header>

      {items.length === 0 ? (
        <p className="border-2 border-dashed border-ink p-8 text-center text-lg">{t("activity.empty")}</p>
      ) : (
        <ol className="ledger">
          {items.map((item) => (
            <li key={item.id} className="py-3">
              <p className="font-bold">
                {t(`activity.${item.kind}`, {
                  category: t(`category.${item.category}`),
                  barangay: item.barangay_name,
                  other: item.other ? t(`responder.${item.other}`) : "",
                })}
              </p>
              {/* Public notes are staff text: plain text only, never HTML. */}
              {item.public_note ? <p className="mt-1 border-2 border-cobalt bg-cobalt-tint px-3 py-1">{item.public_note}</p> : null}
              <p className="text-sm text-soft">
                <time dateTime={item.created_at}>{format.format(new Date(item.created_at))}</time>
                {" · "}
                <Link href={`/staff/reports/${item.report_id}`} className="inline-flex min-h-11 items-center">{t("activity.open")}</Link>
              </p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
