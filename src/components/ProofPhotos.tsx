// FEATURE: report-detail | OWNER: Nizon | STATUS: built
import { Camera, EyeOff, Hourglass } from "lucide-react";
import { photoUrl } from "@/lib/photos/photoUrl";
import type { DetailReport } from "@/lib/schemas/report";
import type { T } from "@/lib/i18n/server";

const EMPTY_ICON = { wait: Hourglass, none: Camera, hidden: EyeOff };

// The label sits on top of the picture, so a photo and its meaning can never be separated.
function Slot({ label, src, empty }: { label: string; src: string | null; empty: { icon: keyof typeof EMPTY_ICON; text: string } }) {
  const EmptyIcon = EMPTY_ICON[empty.icon];
  return (
    <figure className="proof-slot">
      <figcaption className="proof-label">{label}</figcaption>
      {src ? (
        <div className="proof-frame">
          {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs are not optimised by next/image */}
          <img src={photoUrl(src)} alt={label} loading="lazy" decoding="async" />
        </div>
      ) : (
        // An honest empty slot: it says why it is empty, so nobody mistakes it for a missing image.
        <div className="proof-empty">
          <EmptyIcon aria-hidden="true" size={28} />
          <p>{empty.text}</p>
        </div>
      )}
    </figure>
  );
}

// The seal panel: before and after, side by side. The clock stops only when the after slot is filled.
export function ProofPhotos({ report, t }: { report: DetailReport; t: T }) {
  const hidden = { icon: "hidden", text: t("detail.photo.hidden") } as const;
  return (
    <section aria-labelledby="photos" className="proof">
      <h2 id="photos" className="rd-h2 !mb-0">
        {t("detail.photos")}
      </h2>
      <div className="proof-slots">
        <Slot label={t("detail.photo.before")} src={report.before_photo} empty={report.photos_hidden ? hidden : { icon: "none", text: t("detail.photo.noBefore") }} />
        <Slot label={t("detail.photo.after")} src={report.after_photo} empty={report.status === "fixed" && report.photos_hidden ? hidden : { icon: "wait", text: t("detail.photo.waitingAfter") }} />
      </div>
    </section>
  );
}
