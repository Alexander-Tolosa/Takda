// FEATURE: resident-dashboard | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { Readout } from "@/components/Readout";
import { ReadoutStrip } from "@/components/ReadoutStrip";
import { ReportRow } from "@/components/ReportRow";
import { getDemoStore } from "@/lib/demo/store";
import { existingDeviceHash, requireResident } from "@/lib/demo/session";
import { getT } from "@/lib/i18n/server";

// The resident's own page. It lists reports filed from this phone by its scrambled device code, so
// Takda still keeps no name, number or account details (CLAUDE.md rule 5).
export default async function ResidentDashboardPage() {
  await requireResident();
  const { t } = await getT();
  const hash = await existingDeviceHash();
  const reports = hash ? getDemoStore().listByDevice(hash) : [];
  const open = reports.filter((report) => report.status !== "fixed").length;

  return (
    <div className="space-y-6">
      <header className="max-w-2xl">
        <h1 className="text-(length:--text-h1)">{t("me.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("me.lede")}</p>
      </header>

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
          <Readout groups={[{ value: 0, digits: 2 }]} spoken="" />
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
