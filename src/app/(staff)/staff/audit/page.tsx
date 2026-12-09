// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth/staff";
import { activity } from "@/lib/data/staffReports";
import { getT } from "@/lib/i18n/server";
import { AUDIT_KINDS, filterAudit, parseAuditFilters } from "@/lib/rules/auditFilter";
import { ReportCategory } from "@/lib/schemas/report";
import { dictionary } from "@/lib/i18n/dictionary";
import { Select } from "@/components/Select";

export const metadata: Metadata = { title: dictionary["audit.title"] };

const SHOWN = 100;

// The office's own audit trail, from the append-only events: nobody, not even the office, can edit
// it. It names the office, not a person, and it is never compared with other offices (rule 11).
export default async function StaffAuditPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const staff = await requireStaff();
  const { t } = await getT();
  const filters = parseAuditFilters(await searchParams);
  const items = filterAudit(await activity(staff, 5000), filters);
  const shown = items.slice(0, SHOWN);
  const format = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" });

  return (
    <div className="space-y-6">
      <header className="max-w-2xl">
        <h1 className="text-(length:--text-h1)">{t("audit.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("audit.lede")}</p>
      </header>

      <form method="get" aria-label={t("filter.title")} className="panel grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="a-kind" className="label">{t("audit.kind")}</label>
          <Select id="a-kind" name="kind" defaultValue={filters.kind ?? ""}>
            <option value="">{t("filter.any")}</option>
            {AUDIT_KINDS.map((kind) => (
              <option key={kind} value={kind}>{t(`audit.kind.${kind}`)}</option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="a-category" className="label">{t("filter.category")}</label>
          <Select id="a-category" name="category" defaultValue={filters.category ?? ""}>
            <option value="">{t("filter.any")}</option>
            {ReportCategory.options.map((category) => (
              <option key={category} value={category}>{t(`category.${category}`)}</option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="a-from" className="label">{t("audit.from")}</label>
          <input id="a-from" name="from" type="date" defaultValue={filters.from ?? ""} className="field" />
        </div>
        <div>
          <label htmlFor="a-to" className="label">{t("audit.to")}</label>
          <input id="a-to" name="to" type="date" defaultValue={filters.to ?? ""} className="field" />
        </div>
        <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-4">
          <button type="submit" className="btn btn-primary">{t("filter.apply")}</button>
          <a href="/staff/audit" className="btn btn-quiet">{t("filter.clear")}</a>
        </div>
      </form>

      <p role="status" className="font-bold">
        {t(items.length === 1 ? "audit.count.one" : "audit.count.other", { n: items.length })}
        {items.length > SHOWN ? ` · ${t("audit.shown", { n: SHOWN })}` : ""}
      </p>

      {shown.length === 0 ? (
        <p className="panel p-8 text-center text-lg">{t("audit.empty")}</p>
      ) : (
        <ol className="ledger panel px-5">
          {shown.map((item) => (
            <li key={item.id} className="py-3">
              <p className="font-bold">
                {t(`activity.${item.kind}`, { category: t(`category.${item.category}`), barangay: item.barangay_name, other: item.other ? t(`responder.${item.other}`) : "" })}
              </p>
              {/* Public notes are staff text: plain text only, never HTML. */}
              {item.public_note ? <p className="mt-1 rounded-field bg-acknowledged-tint px-3 py-1">{item.public_note}</p> : null}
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
