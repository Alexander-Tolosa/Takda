// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye, Forward } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ElectricalWarning } from "@/components/ElectricalWarning";
import { LiveClock } from "@/components/LiveClock";
import { ProofPhotos } from "@/components/ProofPhotos";
import { ReportMap } from "@/components/ReportMap";
import { SubmitButton } from "@/components/SubmitButton";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { Timeline } from "@/components/Timeline";
import { getDemoStore } from "@/lib/demo/store";
import { requireStaff } from "@/lib/demo/session";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";
import { Responder } from "@/lib/schemas/report";
import { acknowledgeReport } from "../../actions";
import { referReport } from "../../referActions";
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
  // The address carries only a short code; the words come from the dictionary.
  const MESSAGES: Record<string, DictionaryKey> = {
    acknowledged: "flash.acknowledged",
    fixed: "flash.fixed",
    referred: "flash.referred",
    "error.not_found": "error.not_found",
    "error.not_held": "error.not_held",
    "error.bad_transition": "error.bad_transition",
    "error.photo_required": "error.photo_required",
    "error.note_required": "error.note_required",
    "error.same_responder": "error.same_responder",
    "error.fixed": "error.fixed",
  };
  const flashText = flash ? t(MESSAGES[flash] ?? "error.generic") : null;
  const isError = Boolean(flash?.startsWith("error."));

  return (
    <article className="space-y-8">
      <Link href="/staff" className="inline-flex min-h-11 items-center gap-1 font-bold">
        <ArrowLeft aria-hidden="true" size={18} />
        {t("staff.back")}
      </Link>

      {flashText ? (
        <p role={isError ? "alert" : "status"} className={`border-2 p-3 font-semibold ${isError ? "border-brick bg-brick-tint" : "border-moss-deep bg-moss-tint"}`}>
          {flashText}
        </p>
      ) : null}

      <header className="space-y-3">
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <CategoryIcon category={report.category} size={24} />
          {t(`category.${report.category}`)}
        </h1>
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
          <form action={referReport} className="space-y-3 pt-3">
            <input type="hidden" name="id" value={id} />
            <h3 className="sr-only">{t("action.refer.title")}</h3>
            <div>
              <label htmlFor="to" className="label">{t("action.refer.to")}</label>
              <select id="to" name="to" className="field" defaultValue="">
                <option value="" disabled>—</option>
                {Responder.options
                  .filter((option) => option !== report.responder)
                  .map((option) => (
                    <option key={option} value={option}>{t(`responder.${option}`)}</option>
                  ))}
              </select>
            </div>
            <div>
              <label htmlFor="note" className="label">{t("action.refer.note")}</label>
              <textarea id="note" name="note" rows={2} maxLength={280} required className="field" aria-describedby="refer-help" />
              <p id="refer-help" className="help">{t("action.refer.help")}</p>
            </div>
            <SubmitButton className="btn btn-quiet" pendingLabel={t("action.sending")}>
              <Forward aria-hidden="true" size={20} />
              {t("action.refer.submit")}
            </SubmitButton>
          </form>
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
