// FEATURE: report-detail | OWNER: Nizon | STATUS: built
import { photoUrl } from "@/lib/photos/photoUrl";
import type { DetailReport } from "@/lib/schemas/report";
import type { T } from "@/lib/i18n/server";

// The label sits on the picture, so a photo and its meaning can never be separated.
function Photo({ src, label }: { src: string; label: string }) {
  return (
    <figure className="relative min-w-0">
      <div className="aspect-[4/3] w-full overflow-hidden border-2 border-ink bg-paper">
        {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs are not optimised by next/image */}
        <img src={photoUrl(src)} alt={label} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      </div>
      <figcaption className="absolute left-0 top-0 bg-ink px-3 py-1 text-sm font-bold uppercase tracking-wide text-paper">
        {label}
      </figcaption>
    </figure>
  );
}

// A missing photo is one calm line, not an empty box, so proof is the thing that takes up room.
function Missing({ label, text }: { label: string; text: string }) {
  return (
    <p className="border-2 border-ink bg-paper px-3 py-2">
      <span className="font-bold">{label}: </span>
      {text}
    </p>
  );
}

export function ProofPhotos({ report, t }: { report: DetailReport; t: T }) {
  const before = report.before_photo;
  const after = report.after_photo;
  return (
    <section aria-labelledby="photos" className="space-y-3">
      <h2 id="photos" className="text-xl font-semibold">
        {t("detail.photos")}
      </h2>
      {before && after ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Photo src={before} label={t("detail.photo.before")} />
          <Photo src={after} label={t("detail.photo.after")} />
        </div>
      ) : (
        <div className="max-w-md space-y-3">
          {before ? <Photo src={before} label={t("detail.photo.before")} /> : <Missing label={t("detail.photo.before")} text={t("detail.photo.noBefore")} />}
          <Missing label={t("detail.photo.after")} text={t("detail.photo.waitingAfter")} />
        </div>
      )}
    </section>
  );
}
