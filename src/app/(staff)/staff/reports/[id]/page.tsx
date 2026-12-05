// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ElectricalWarning } from "@/components/ElectricalWarning";
import { LiveClock } from "@/components/LiveClock";
import { ProofPhotos } from "@/components/ProofPhotos";
import { ReferForm } from "@/components/ReferForm";
import { ReportMap } from "@/components/ReportMap";
import { SubmitButton } from "@/components/SubmitButton";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { Timeline } from "@/components/Timeline";
import { getDemoStore } from "@/lib/demo/store";
import { requireStaff } from "@/lib/demo/session";
import { getT } from "@/lib/i18n/server";
import { PHOTO_NEAR_PIN_METERS } from "@/lib/rules/geo";
import { acknowledgeReport } from "../../actions";
import { flashMessage } from "../../act";
import { CloseForm } from "./CloseForm";

export default async function StaffReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ flash?: string }>;
}) {
  const staff = await requireStaff();
  const { id } = await params;
  const { flash } = await searchParams;
  const { t, lang } = await getT();
  const store = getDemoStore();
  const report = store.getReport(id);
  if (!report) notFound();

  // Staff see only what their responder holds (CLAUDE.md rule 10).
  const holds =
    report.responder === staff.responder && (staff.responder !== "barangay" || staff.barangay_id === report.barangay_id);
  if (!holds && report.status !== "fixed") notFound();

  const events = store.getEvents(id);
  const fixed = report.status === "fixed";
  const message = flashMessage(flash);
  // Where the camera was when the resident took the photo, compared with the pin. A hint only:
  // the report is never held back, and a fix that is missing or too coarse says nothing.
  const photoLocation =
    report.photo_distance_m === null
      ? t("detail.photoNoLocation")
      : report.photo_distance_m <= PHOTO_NEAR_PIN_METERS
        ? t("detail.photoNearPin", { n: report.photo_distance_m })
        : t("detail.photoFarFromPin", { n: report.photo_distance_m });

  return (
    <article className="space-y-8">
      <Link href="/staff" className="inline-flex min-h-11 items-center gap-1 font-bold">
        <ArrowLeft aria-hidden="true" size={18} />
        {t("staff.back")}
      </Link>

      {message ? (
        <p role={message.isError ? "alert" : "status"} className={`border-2 p-3 font-semibold ${message.isError ? "border-brick bg-brick-tint" : "border-moss-deep bg-moss-tint"}`}>
          {t(message.key)}
        </p>
      ) : null}

      <header className="space-y-3">
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <CategoryIcon category={report.category} size={24} />
          {t(`category.${report.category}`)}
        </h1>
        {/* Same label as the public page, so a stopped clock reads as stopped. */}
        <p className="text-sm font-bold uppercase tracking-wide text-soft">{report.status === "fixed" ? t("clock.fixedIn") : t("clock.waiting")}</p>
        <LiveClock report={report} size="large" />
        <div className="flex flex-wrap items-center gap-3">
          <StatusStamp status={report.status} label={t(STATUS_LABEL_KEY[report.status])} />
          <span className="text-soft">
            {report.barangay_name} · {t("board.heldBy", { responder: t(`responder.${report.responder}`) })}
          </span>
        </div>
        {report.note ? <p className="max-w-prose">{report.note}</p> : null}
      </header>

      {report.category === "electrical" && !fixed ? <ElectricalWarning /> : null}

      {/* Warnings, never blocks: the resident was not stopped when the report was filed. */}
      {report.far_from_pin ? (
        <p role="status" className="border-2 border-ink bg-paper p-3">{t("detail.farFromPin")}</p>
      ) : null}
      {!report.photo_in_app && report.before_photo ? (
        <p role="status" className="border-2 border-ink bg-paper p-3">{t("detail.photoNotInApp")}</p>
      ) : null}
      {report.before_photo ? (
        <p role="status" className="border-2 border-ink bg-paper p-3">{photoLocation}</p>
      ) : null}

      {fixed || !holds ? (
        <p className="border-2 border-ink bg-paper p-3">{t("staff.readonly")}</p>
      ) : (
        <section aria-labelledby="action" className="space-y-8">
          <h2 id="action" className="text-2xl font-semibold">{t("action.title")}</h2>

          {report.status === "received" ? (
            <form action={acknowledgeReport} className="space-y-2">
              <input type="hidden" name="id" value={id} />
              <p className="help">{t("action.ack.help")}</p>
              <SubmitButton className="btn btn-primary" pendingLabel={t("action.sending")}>
                <Eye aria-hidden="true" size={20} />
                {t("staff.ack")}
              </SubmitButton>
            </form>
          ) : (
            <div className="space-y-2">
              <h3 className="text-xl font-semibold">{t("action.close.title")}</h3>
              <CloseForm id={id} needsBefore={!report.before_photo} />
            </div>
          )}

          {/* Passing a report on is the less common step, so it stays folded away. */}
          <details className="border-t-2 border-ink pt-4">
            <summary className="flex min-h-11 items-center text-xl font-semibold">{t("action.referDetails")}</summary>
            <div className="pt-3">
              <ReferForm id={id} responder={report.responder} back="report" t={t} />
            </div>
          </details>
        </section>
      )}

      {/* The next step comes first on a phone; where it is and what the resident sent follow it. */}
      {!fixed ? (
        <section aria-labelledby="where" className="space-y-2">
          <h2 id="where" className="text-xl font-semibold">{t("detail.location")}</h2>
          <ReportMap
            height="h-56"
            pins={[{ id: report.id, lat: report.lat, lng: report.lng, status: report.status, title: t(`category.${report.category}`), href: `/staff/reports/${report.id}` }]}
          />
        </section>
      ) : null}
      <ProofPhotos report={report} t={t} />

      <section aria-labelledby="timeline" className="space-y-2">
        <h2 id="timeline" className="text-xl font-semibold">{t("detail.timeline")}</h2>
        <Timeline events={events} t={t} lang={lang} />
      </section>
    </article>
  );
}
