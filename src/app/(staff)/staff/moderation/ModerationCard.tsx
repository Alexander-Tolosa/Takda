// FEATURE: moderation | OWNER: Alexander | STATUS: built
import { Eye, EyeOff } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Notice } from "@/components/Notice";
import { Select } from "@/components/Select";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { SubmitButton } from "@/components/SubmitButton";
import type { ModerationReport } from "@/lib/data/moderation";
import type { T } from "@/lib/i18n/server";
import { privatePhotoUrl } from "@/lib/photos/hiddenPhotos";
import { HideReason, HideScope } from "@/lib/schemas/report";
import { hide, restore } from "./actions";

async function Photo({ path, label, t }: { path: string; label: string; t: T }) {
  const src = await privatePhotoUrl(path);
  if (!src) return <p className="help">{t("moderation.photoMissing")}</p>;
  // eslint-disable-next-line @next/next/no-img-element -- storage URLs are not optimised by next/image
  return <img src={src} alt={label} loading="lazy" decoding="async" className="max-h-64 rounded-field border border-line" />;
}

// One report as an administrator sees it, hidden or not. The photos stay folded away, because some
// are here precisely because nobody should come across them by surprise.
export async function ModerationCard({ report, t }: { report: ModerationReport; t: T }) {
  const reasons = { photos: report.photos_reason, report: report.report_reason };
  const filed = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" }).format(new Date(report.created_at));
  const photos = [
    { path: report.before_photo, label: t("detail.photo.before") },
    { path: report.after_photo, label: t("detail.photo.after") },
  ].flatMap(({ path, label }) => (path ? [{ path, label }] : []));

  return (
    <article className="panel space-y-4 p-4 md:p-6">
      <header className="space-y-1">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="flex items-center gap-2.5 text-xl">
            <CategoryIcon category={report.category} size={22} />
            {t(`category.${report.category}`)}
          </h3>
          <StatusStamp status={report.status} label={t(STATUS_LABEL_KEY[report.status])} />
        </div>
        <p className="text-soft">{report.barangay_name} · {filed}</p>
        <p className="text-sm text-soft [overflow-wrap:anywhere]">{report.id}</p>
      </header>
      {report.note ? <p className="max-w-prose [overflow-wrap:anywhere]">{report.note}</p> : null}
      {report.hidden_with_original ? <Notice tone="info">{t("moderation.withOriginal")}</Notice> : null}
      {photos.length > 0 ? (
        <details>
          <summary className="flex min-h-11 items-center font-bold">{t("moderation.showPhotos")}</summary>
          <div className="flex flex-wrap gap-3 pt-2">
            {photos.map(({ path, label }) => <Photo key={path} path={path} label={label} t={t} />)}
          </div>
        </details>
      ) : null}

      <div className="grid gap-4 border-t border-line pt-4 md:grid-cols-2">
        {HideScope.options.map((scope) => {
          const reason = reasons[scope];
          const field = `reason-${scope}-${report.id}`;
          const canHide = scope === "photos" ? photos.length > 0 && (!reason || report.newer_photos) : !reason;
          return (
            <div key={scope} className="space-y-4">
              {reason ? (
                <form action={restore} className="space-y-3">
                  <input type="hidden" name="id" value={report.id} />
                  <input type="hidden" name="scope" value={scope} />
                  <p>
                    <strong>{t(`moderation.${scope}.hidden`)}</strong> {t(`hide.reason.${reason}`)}
                  </p>
                  <SubmitButton className="btn btn-quiet" pendingLabel={t("action.sending")}>
                    <Eye aria-hidden="true" size={20} />
                    {t(`moderation.${scope}.restore`)}
                  </SubmitButton>
                </form>
              ) : null}
              {canHide ? (
                <form action={hide} className="space-y-3">
                  <input type="hidden" name="id" value={report.id} />
                  <input type="hidden" name="scope" value={scope} />
                  {reason ? <Notice tone="warn">{t("moderation.photos.newer")}</Notice> : null}
                  <div>
                    <label htmlFor={field} className="label">{t(`moderation.${scope}.reason`)}</label>
                    <Select id={field} name="reason" defaultValue={reason ?? ""} required aria-describedby={`${field}-help`}>
                      <option value="" disabled>{t("moderation.pickReason")}</option>
                      {HideReason.options.map((option) => <option key={option} value={option}>{t(`hide.reason.${option}`)}</option>)}
                    </Select>
                    <p id={`${field}-help`} className="help mt-1">{t(`moderation.${scope}.help`)}</p>
                  </div>
                  <SubmitButton className="btn btn-primary" pendingLabel={t("action.sending")}>
                    <EyeOff aria-hidden="true" size={20} />
                    {t(reason ? "moderation.photos.hideNewer" : `moderation.${scope}.hide`)}
                  </SubmitButton>
                </form>
              ) : null}
            </div>
          );
        })}
      </div>
    </article>
  );
}
