// FEATURE: resident-dashboard | OWNER: Nizon | STATUS: built
import type { Metadata } from "next";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { Notice } from "@/components/Notice";
import { ReadoutStrip } from "@/components/ReadoutStrip";
import { ReportRow } from "@/components/ReportRow";
import { listByDevice } from "@/lib/data/residentReports";
import { existingDeviceHash } from "@/lib/reports/device";
import { getT } from "@/lib/i18n/server";
import { dictionary } from "@/lib/i18n/dictionary";

export const metadata: Metadata = { title: dictionary["me.title"] };

// The resident's own page. There is no sign-in: it lists reports filed from this phone by its
// scrambled device code, so Takda keeps no name, number or account (CLAUDE.md rule 5).
export default async function ResidentDashboardPage({ searchParams }: { searchParams: Promise<{ withdrawn?: string }> }) {
  const { withdrawn } = await searchParams;
  const { t } = await getT();
  const hash = await existingDeviceHash();
  const reports = hash ? await listByDevice(hash) : [];
  const open = reports.filter((report) => report.status !== "fixed").length;

  return (
    <div className="space-y-6">
      <header className="max-w-2xl">
        <h1 className="text-(length:--text-h1)">{t("me.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("me.lede")}</p>
      </header>

      {withdrawn === "1" ? <Notice tone="ok">{t("me.withdrawn")}</Notice> : null}

      <div className="md:max-w-md">
        <ReadoutStrip
          items={[
            { label: t("me.sum.filed"), value: reports.length },
            { label: t("me.sum.open"), value: open },
          ]}
        />
      </div>

      {reports.length === 0 ? (
        <div className="panel flex flex-col items-center gap-4 p-8 text-center">
          <p className="text-lg">{t("me.empty")}</p>
          <Link href="/report" className="btn btn-primary">
            <PlusCircle aria-hidden="true" size={20} />
            {t("nav.report")}
          </Link>
        </div>
      ) : (
        <>
          <ul className="ledger">
            {reports.map((report) => (
              <ReportRow key={`${report.id}:${report.age_seconds}`} report={report} t={t} href={`/reports/${report.id}`} />
            ))}
          </ul>
          <Link href="/report" className="btn btn-primary">
            <PlusCircle aria-hidden="true" size={20} />
            {t("nav.report")}
          </Link>
        </>
      )}
      <p className="max-w-prose text-sm text-soft">{t("me.privacy")}</p>
    </div>
  );
}
