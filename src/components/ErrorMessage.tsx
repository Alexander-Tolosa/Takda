"use client";
// FEATURE: public-board | OWNER: Nizon | STATUS: built
// The body of an error page: something broke or the network dropped. The error itself is only
// logged, because its text means nothing to a resident.
import { useEffect } from "react";
import Link from "next/link";
import { RotateCw } from "lucide-react";
import { useT } from "@/lib/i18n/client";

export type ErrorPageProps = { error: unknown; retry: () => void };

export function ErrorMessage({ error, retry, href }: ErrorPageProps & { href: string }) {
  const t = useT();
  useEffect(() => console.error(error), [error]);
  return (
    <div role="alert" className="mx-auto max-w-xl space-y-5 px-4 py-8">
      <h1 className="text-(length:--text-h1)">{t("errorpage.title")}</h1>
      <p className="text-lg text-soft">{t("errorpage.body")}</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" onClick={() => retry()}>
          <RotateCw aria-hidden="true" size={20} />
          {t("errorpage.retry")}
        </button>
        <Link href={href} className="btn btn-quiet">
          {t("errorpage.leave")}
        </Link>
      </div>
      <p className="font-semibold">{t("footer.emergency")}</p>
    </div>
  );
}
