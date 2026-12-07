// FEATURE: report-detail | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, MapPin, Users } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ElectricalWarning } from "@/components/ElectricalWarning";
import { LiveClock } from "@/components/LiveClock";
import { ProofPhotos } from "@/components/ProofPhotos";
import { ReportMap } from "@/components/ReportMap";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { Timeline } from "@/components/Timeline";
import { getDemoStore } from "@/lib/demo/store";
import { getT } from "@/lib/i18n/server";

export default async function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { t, lang } = await getT();
  const store = getDemoStore();
  const report = store.getReport(id);
  if (!report) notFound();
  const events = store.getEvents(id);
  const fixed = report.status === "fixed";
  const confirmed = t(report.confirmations === 1 ? "board.confirm.one" : "board.confirm.other", { n: report.confirmations });

  return (
    <article className="rd">
      <Link href="/board" className="inline-flex min-h-11 items-center gap-1 justify-self-start font-bold">
        <ArrowLeft aria-hidden="true" size={18} />
        {t("detail.back")}
      </Link>

      <div className="rd-cols">
        <div className="rd-col">
          {/* The clock face: the register leads, its seal clunked onto it. */}
          <section aria-labelledby="report-title" className="rd-clock panel panel-lift">
            <h1 id="report-title" className="rd-plate">
              <CategoryIcon category={report.category} size={28} />
              {t(`category.${report.category}`)}
            </h1>
            <div className="rd-face-wrap">
              <p className="rd-caption">{fixed ? t("clock.fixedIn") : t("clock.waiting")}</p>
              <div className="rd-face">
                <LiveClock report={report} size="large" />
                <span className="rd-seal">
                  <StatusStamp status={report.status} label={t(STATUS_LABEL_KEY[report.status])} />
                </span>
              </div>
              <p className="rd-meta">
                <span className="rd-meta-item">
                  <MapPin aria-hidden="true" size={16} />
                  {report.barangay_name}
                </span>
                <span>{t("board.heldBy", { responder: t(`responder.${report.responder}`) })}</span>
                {report.confirmations > 0 ? (
                  <span className="rd-meta-item">
                    <Users aria-hidden="true" size={16} />
                    {confirmed}
                  </span>
                ) : null}
              </p>
            </div>
          </section>

          {report.category === "electrical" && !fixed ? <ElectricalWarning /> : null}

          {fixed && report.fixed_at ? (
            <p className="rd-closed">
              <BadgeCheck aria-hidden="true" size={22} className="mt-0.5 shrink-0 text-fixed" />
              {t("detail.closed", {
                date: new Intl.DateTimeFormat("en-PH", { dateStyle: "long", timeZone: "Asia/Manila" }).format(new Date(report.fixed_at)),
              })}
            </p>
          ) : null}

          <ProofPhotos report={report} t={t} />

          {report.note ? (
            <section aria-labelledby="note">
              <h2 id="note" className="rd-h2">
                {t("detail.note")}
              </h2>
              {/* Plain text only: a resident's note is never rendered as HTML. */}
              <p className="panel max-w-prose p-3 [overflow-wrap:anywhere]">{report.note}</p>
            </section>
          ) : null}
        </div>

        <div className="rd-col">
          <section aria-labelledby="where">
            <h2 id="where" className="rd-h2">
              {t("detail.location")}
            </h2>
            <ReportMap
              height="h-64"
              pins={[
                {
                  id: report.id,
                  lat: report.lat,
                  lng: report.lng,
                  status: report.status,
                  title: t(`category.${report.category}`),
                  href: `/reports/${report.id}`,
                  age_seconds: report.age_seconds,
                },
              ]}
            />
          </section>

          <section aria-labelledby="timeline">
            <h2 id="timeline" className="rd-h2">
              {t("detail.timeline")}
            </h2>
            <Timeline events={events} t={t} lang={lang} />
          </section>
        </div>
      </div>
    </article>
  );
}
