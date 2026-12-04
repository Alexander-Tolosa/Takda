// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { LogOut } from "lucide-react";
import { ReferForm } from "@/components/ReferForm";
import { ReportRow } from "@/components/ReportRow";
import { STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { getDemoStore } from "@/lib/demo/store";
import { requireStaff } from "@/lib/demo/session";
import { getT } from "@/lib/i18n/server";
import { ReportStatus } from "@/lib/schemas/report";
import { flashMessage } from "./act";
import { logout } from "./actions";

export default async function StaffDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; flash?: string }>;
}) {
  const staff = await requireStaff();
  const { t } = await getT();
  const params = await searchParams;
  const parsed = ReportStatus.safeParse(params.status);
  const status = parsed.success ? parsed.data : undefined;
  const flash = flashMessage(params.flash);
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

      {flash ? (
        <p
          role={flash.isError ? "alert" : "status"}
          className={`border-2 p-3 font-semibold ${flash.isError ? "border-brick bg-brick-tint" : "border-moss-deep bg-moss-tint"}`}
        >
          {t(flash.key)}
        </p>
      ) : null}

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
            <ReportRow key={`${report.id}:${report.age_seconds}`} report={report} t={t} href={`/staff/reports/${report.id}`}>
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
