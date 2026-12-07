// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { Eye } from "lucide-react";
import { Notice } from "@/components/Notice";
import { Readout } from "@/components/Readout";
import { ReadoutStrip } from "@/components/ReadoutStrip";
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
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-(length:--text-h1)">{t("staff.title")}</h1>
        <p className="max-w-prose text-soft">
          {t(`staff.scope.${staff.responder}`, { name: staff.name })} · {t("staff.oldest")}
        </p>
      </header>

      {/* One small strip: the two counts that need a decision first, then the weekly counts. */}
      <ReadoutStrip
        items={SUMMARY.map(({ key, label }) => ({ label: t(label), value: summary[key] }))}
      />

      {flash ? <Notice tone={flash.isError ? "error" : "ok"}>{t(flash.key)}</Notice> : null}

      <nav aria-label={t("staff.tabs")}>
        <ul className="seg">
          {TABS.map(({ value, label }) => (
            <li key={value}>
              <Link href={value === "todo" ? "/staff" : `/staff?tab=${value}`} aria-current={tab === value ? "true" : undefined} className="seg-item">
                {t(label)}
                {value === "referred" ? <span className="clock-digits text-lg">{referredIn.length}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {reports.length === 0 ? (
        <div className="panel flex flex-col items-center gap-4 p-8 text-center">
          <Readout groups={[{ value: 0, digits: 2 }]} spoken="" />
          <p className="text-lg">{t(tab === "referred" ? "staff.empty.referred" : "staff.empty")}</p>
        </div>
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
                    <summary className="btn btn-quiet">{t("action.referShort")}</summary>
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
