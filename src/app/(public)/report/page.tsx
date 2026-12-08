// FEATURE: report-filing | OWNER: Nizon | STATUS: built
import type { Metadata } from "next";
import { listBarangays } from "@/lib/data/publicReports";
import { getT } from "@/lib/i18n/server";
import { ReportForm } from "./ReportForm";
import { dictionary } from "@/lib/i18n/dictionary";

export const metadata: Metadata = { title: dictionary["report.title"] };

export default async function ReportPage() {
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header>
        <h1 className="text-[length:var(--text-h1)]">{t("report.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("report.lede")}</p>
      </header>
      <div className="wo panel panel-lift">
        <ReportForm barangays={await listBarangays()} />
      </div>
    </div>
  );
}
