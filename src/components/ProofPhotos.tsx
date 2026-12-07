// FEATURE: report-detail | OWNER: Nizon | STATUS: built
import { Camera, Hourglass } from "lucide-react";
import { photoUrl } from "@/lib/photos/photoUrl";
import type { DetailReport } from "@/lib/schemas/report";
import type { T } from "@/lib/i18n/server";

// The label sits on top of the picture, so a photo and its meaning can never be separated.
function Slot({ label, src, empty }: { label: string; src: string | null; empty?: { icon: "wait" | "none"; text: string } }) {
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
          {empty?.icon === "wait" ? <Hourglass aria-hidden="true" size={28} /> : <Camera aria-hidden="true" size={28} />}
          <p>{empty?.text}</p>
        </div>
      )}
    </figure>
  );
}

// The seal panel: before and after, side by side. The clock stops only when the after slot is filled.
export function ProofPhotos({ report, t }: { report: DetailReport; t: T }) {
  return (
    <section aria-labelledby="photos" className="proof">
      <h2 id="photos" className="rd-h2 !mb-0">
        {t("detail.photos")}
      </h2>
      <div className="proof-slots">
        <Slot label={t("detail.photo.before")} src={report.before_photo} empty={{ icon: "none", text: t("detail.photo.noBefore") }} />
        <Slot label={t("detail.photo.after")} src={report.after_photo} empty={{ icon: "wait", text: t("detail.photo.waitingAfter") }} />
      </div>
    </section>
  );
}
