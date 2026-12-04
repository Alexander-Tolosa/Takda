// FEATURE: resident-dashboard | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { LogOut, PlusCircle } from "lucide-react";
import { ReportRow } from "@/components/ReportRow";
import { getDemoStore } from "@/lib/demo/store";
import { existingDeviceHash, requireResident } from "@/lib/demo/session";
import { getT } from "@/lib/i18n/server";
import { logout } from "@/app/(staff)/staff/actions";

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
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-semibold md:text-5xl">{t("me.title")}</h1>
          <p className="mt-2 text-lg text-soft">{t("me.lede")}</p>
        </div>
        <form action={logout}>
          <button type="submit" className="btn btn-quiet">
            <LogOut aria-hidden="true" size={18} />
            {t("staff.signOut")}
          </button>
        </form>
      </header>

      <dl className="grid grid-cols-2 gap-x-4 border-y-2 border-ink py-3 md:max-w-md">
        <div>
          <dt className="text-sm font-bold text-soft">{t("me.sum.filed")}</dt>
          <dd className="clock-digits text-3xl">{reports.length}</dd>
        </div>
        <div>
          <dt className="text-sm font-bold text-soft">{t("me.sum.open")}</dt>
          <dd className="clock-digits text-3xl">{open}</dd>
        </div>
      </dl>

      {reports.length === 0 ? (
        <div className="border-2 border-dashed border-ink p-8 text-center">
          <p className="text-lg">{t("me.empty")}</p>
          <Link href="/report" className="btn btn-primary mt-4">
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
