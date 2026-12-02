// FEATURE: report-filing | OWNER: Nizon | STATUS: built (demo data)
import { getDemoStore } from "@/lib/demo/store";
import { getT } from "@/lib/i18n/server";
import { ReportForm } from "./ReportForm";

export default async function ReportPage() {
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-4xl font-semibold md:text-5xl">{t("report.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("report.lede")}</p>
      </header>
      <ReportForm barangays={getDemoStore().listBarangays()} />
    </div>
  );
}
