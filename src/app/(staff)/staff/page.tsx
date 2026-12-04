// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { Eye, History, LogOut } from "lucide-react";
import { ReferForm } from "@/components/ReferForm";
import { ReportRow } from "@/components/ReportRow";
import { SubmitButton } from "@/components/SubmitButton";
import { getDemoStore } from "@/lib/demo/store";
import { requireStaff } from "@/lib/demo/session";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";
import { flashMessage } from "./act";
import { acknowledgeReport, logout } from "./actions";

type Tab = "todo" | "referred" | "done";

const TABS: { value: Tab; label: DictionaryKey }[] = [
  { value: "todo", label: "staff.tab.todo" },
  { value: "referred", label: "staff.tab.referred" },
  { value: "done", label: "staff.tab.done" },
];

// Counts for this office only. Takda never compares offices with each other (CLAUDE.md rule 11).
const SUMMARY: { key: "needsAction" | "open" | "closedThisWeek" | "passedOnThisWeek"; label: DictionaryKey }[] = [
  { key: "needsAction", label: "staff.sum.needs" },
  { key: "open", label: "staff.sum.open" },
  { key: "closedThisWeek", label: "staff.sum.closed" },
  { key: "passedOnThisWeek", label: "staff.sum.passed" },
];

export default async function StaffDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; flash?: string }>;
}) {
  const staff = await requireStaff();
  const { t } = await getT();
  const params = await searchParams;
  // An unknown tab falls back to the to-do list.
  const tab: Tab = params.tab === "referred" || params.tab === "done" ? params.tab : "todo";
  const flash = flashMessage(params.flash);
  const store = getDemoStore();
  const summary = store.officeSummary(staff);
  const referredIn = store.listReferredIn(staff);
  const held = store.listHeld(staff);
  const reports = tab === "referred" ? referredIn : tab === "done" ? held.filter((r) => r.status === "fixed") : held.filter((r) => r.status !== "fixed");

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl font-semibold md:text-5xl">{t("staff.title")}</h1>
          <p className="mt-1 text-soft">
            {t("staff.signedIn", { name: staff.name })} · {t("staff.oldest")}
          </p>
          <p className="mt-1 max-w-prose text-soft">{t(`staff.scope.${staff.responder}`, { name: staff.name })}</p>
        </div>
        <form action={logout}>
          <button type="submit" className="btn btn-quiet">
            <LogOut aria-hidden="true" size={18} />
            {t("staff.signOut")}
          </button>
        </form>
      </header>

      {flash ? (
        <p
          role={flash.isError ? "alert" : "status"}
          className={`border-2 p-3 font-semibold ${flash.isError ? "border-brick bg-brick-tint" : "border-moss-deep bg-moss-tint"}`}
        >
          {t(flash.key)}
        </p>
      ) : null}

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-y-2 border-ink py-3 md:grid-cols-4">
        {SUMMARY.map(({ key, label }) => (
          <div key={key}>
            <dt className="text-sm font-bold text-soft">{t(label)}</dt>
            <dd className="clock-digits text-3xl">{summary[key]}</dd>
          </div>
        ))}
      </dl>

      <nav aria-label={t("staff.tabs")}>
        <ul className="flex flex-wrap gap-2">
          {TABS.map(({ value, label }) => (
            <li key={value}>
              <Link href={value === "todo" ? "/staff" : `/staff?tab=${value}`} aria-current={tab === value ? "true" : undefined} className={`btn ${tab === value ? "btn-selected" : "btn-quiet"}`}>
                {t(label)}
                {value === "referred" ? <span className="clock-digits text-lg">{referredIn.length}</span> : null}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/staff/activity" className="btn btn-quiet">
              <History aria-hidden="true" size={18} />
              {t("staff.tab.activity")}
            </Link>
          </li>
        </ul>
      </nav>

      {reports.length === 0 ? (
        <p className="border-2 border-dashed border-ink p-8 text-center text-lg">{t(tab === "referred" ? "staff.empty.referred" : "staff.empty")}</p>
      ) : (
        <ul className="ledger">
          {reports.map((report) => (
            <ReportRow key={`${report.id}:${report.age_seconds}`} report={report} t={t} href={`/staff/reports/${report.id}`}>
              {/* The first job is one tap here; closing needs photos, so it stays on the report page. */}
              {report.status === "received" ? (
                <form action={acknowledgeReport} className="px-1 pb-2 sm:px-3">
                  <input type="hidden" name="id" value={report.id} />
                  <input type="hidden" name="back" value="dashboard" />
                  <SubmitButton className="btn btn-primary" pendingLabel={t("action.sending")}>
                    <Eye aria-hidden="true" size={20} />
                    {t("staff.ack")}
                  </SubmitButton>
                </form>
              ) : null}
              {/* Passing a report on is the less common step, so it stays folded under the row. */}
              {report.status !== "fixed" ? (
                <details className="px-1 pb-4 sm:px-3">
                  <summary className="flex min-h-11 cursor-pointer items-center font-bold">
                    {t("action.referDetails")}
                  </summary>
                  <div className="pt-3">
                    <ReferForm id={report.id} responder={report.responder} back="dashboard" t={t} />
                  </div>
                </details>
              ) : null}
            </ReportRow>
          ))}
        </ul>
      )}
    </div>
  );
}
