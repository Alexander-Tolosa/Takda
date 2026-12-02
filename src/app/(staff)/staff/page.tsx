// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { LogOut } from "lucide-react";
import { ReportRow } from "@/components/ReportRow";
import { STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { getDemoStore } from "@/lib/demo/store";
import { requireStaff } from "@/lib/demo/session";
import { getT } from "@/lib/i18n/server";
import { ReportStatus } from "@/lib/schemas/report";
import { logout } from "./actions";

export default async function StaffDashboardPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const staff = await requireStaff();
  const { t } = await getT();
  const parsed = ReportStatus.safeParse((await searchParams).status);
  const status = parsed.success ? parsed.data : undefined;
  const reports = getDemoStore().listHeld(staff, status);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl font-semibold md:text-5xl">{t("staff.title")}</h1>
          <p className="mt-1 text-soft">
            {t("staff.signedIn", { name: staff.name })} · {t("staff.oldest")}
          </p>
        </div>
        <form action={logout}>
          <button type="submit" className="btn btn-quiet">
            <LogOut aria-hidden="true" size={18} />
            {t("staff.signOut")}
          </button>
        </form>
      </header>

      <nav aria-label={t("board.counts")}>
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link href="/staff" aria-current={!status ? "true" : undefined} className={`btn ${!status ? "btn-selected" : "btn-quiet"}`}>
              {t("common.all")}
            </Link>
          </li>
          {ReportStatus.options.map((value) => (
            <li key={value}>
              <Link href={`/staff?status=${value}`} aria-current={status === value ? "true" : undefined} className={`btn ${status === value ? "btn-selected" : "btn-quiet"}`}>
                {t(STATUS_LABEL_KEY[value])}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {reports.length === 0 ? (
        <p className="border-2 border-dashed border-ink p-8 text-center text-lg">{t("staff.empty")}</p>
      ) : (
        <ul className="ledger">
          {reports.map((report) => (
            <ReportRow key={`${report.id}:${report.age_seconds}`} report={report} t={t} href={`/staff/reports/${report.id}`} />
          ))}
        </ul>
      )}
    </div>
  );
}
