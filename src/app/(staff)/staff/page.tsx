// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { Eye } from "lucide-react";
import { ReferForm } from "@/components/ReferForm";
import { ReportRow } from "@/components/ReportRow";
import { SubmitButton } from "@/components/SubmitButton";
import { getDemoStore } from "@/lib/demo/store";
import { requireStaff } from "@/lib/demo/session";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";
import { flashMessage } from "./act";
import { acknowledgeReport } from "./actions";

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
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-5xl">{t("staff.title")}</h1>
          <p className="mt-1 max-w-prose text-soft">
            {t(`staff.scope.${staff.responder}`, { name: staff.name })} · {t("staff.oldest")}
          </p>
        </div>
        {/* The two numbers that need a decision are big; the weekly counts are one quiet line. */}
        <dl className="flex gap-8">
          {SUMMARY.slice(0, 2).map(({ key, label }) => (
            <div key={key}>
              <dd className="clock-digits text-4xl">{summary[key]}</dd>
              <dt className="mt-1 text-sm font-bold text-soft">{t(label)}</dt>
            </div>
          ))}
        </dl>
      </header>

      {flash ? (
        <p
          role={flash.isError ? "alert" : "status"}
          className={`border-2 p-3 font-semibold ${flash.isError ? "border-brick bg-brick-tint" : "border-moss-deep bg-moss-tint"}`}
        >
          {t(flash.key)}
        </p>
      ) : null}

      <p className="text-sm text-soft">
        {SUMMARY.slice(2)
          .map(({ key, label }) => `${t(label)}: ${summary[key]}`)
          .join(" · ")}
      </p>

      <nav aria-label={t("staff.tabs")}>
        <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {TABS.map(({ value, label }) => (
            <li key={value}>
              <Link href={value === "todo" ? "/staff" : `/staff?tab=${value}`} aria-current={tab === value ? "true" : undefined} className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] px-4 font-bold ${tab === value ? "border-ink bg-ink text-paper" : "border-rule bg-transparent text-ink hover:bg-paper"}`}>
                {t(label)}
                {value === "referred" ? <span className="clock-digits text-lg">{referredIn.length}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {reports.length === 0 ? (
        <p className="border-2 border-dashed border-ink p-8 text-center text-lg">{t(tab === "referred" ? "staff.empty.referred" : "staff.empty")}</p>
      ) : (
        <>
        {/* The row forms carry h3s, so the list needs an h2 above them to keep the heading order. */}
        <h2 className="sr-only">{t(TABS.find((x) => x.value === tab)?.label ?? "staff.tabs")}</h2>
        <ul className="ledger">
          {reports.map((report) => (
            <ReportRow key={`${report.id}:${report.age_seconds}`} report={report} t={t} href={`/staff/reports/${report.id}`}>
              {/* The first job is one tap here; closing needs photos, so it stays on the report page. */}
              {report.status === "received" ? (
                <form action={acknowledgeReport}>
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
                <details className="open:basis-full">
                  <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-river">
                    <span className="underline underline-offset-4">{t("action.referShort")}</span>
                  </summary>
                  <div className="pt-3">
                    <ReferForm id={report.id} responder={report.responder} back="dashboard" t={t} />
                  </div>
                </details>
              ) : null}
            </ReportRow>
          ))}
        </ul>
        </>
      )}
    </div>
  );
}
