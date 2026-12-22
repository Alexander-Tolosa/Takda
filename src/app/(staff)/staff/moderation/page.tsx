// FEATURE: moderation | OWNER: Alexander | STATUS: built
import type { Metadata } from "next";
import { Search } from "lucide-react";
import { Notice } from "@/components/Notice";
import { SubmitButton } from "@/components/SubmitButton";
import { requireAdmin } from "@/lib/auth/staff";
import { moderationReports } from "@/lib/data/moderation";
import { dictionary } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";
import { countMisplacedPhotos } from "@/lib/photos/hiddenPhotos";
import { reportIdFrom } from "@/lib/rules/reportId";
import { flashMessage } from "../act";
import { retryMove } from "./actions";
import { ModerationCard } from "./ModerationCard";

export const metadata: Metadata = { title: dictionary["moderation.title"] };

export default async function ModerationPage({ searchParams }: { searchParams: Promise<{ id?: string; flash?: string }> }) {
  await requireAdmin();
  const { id: typed = "", flash } = await searchParams;
  const { t } = await getT();
  const id = reportIdFrom(typed);
  const [found, hidden, waiting] = await Promise.all([id ? moderationReports(id) : [], moderationReports(), countMisplacedPhotos()]);
  const message = flashMessage(flash);
  const others = hidden.filter((report) => report.id !== id);

  return (
    <div className="space-y-6">
      <header className="max-w-2xl">
        <h1 className="text-(length:--text-h1)">{t("moderation.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("moderation.lede")}</p>
      </header>

      {message ? <Notice tone={message.isError ? "error" : "ok"}>{t(message.key)}</Notice> : null}
      {waiting > 0 ? (
        <form action={retryMove} className="space-y-3">
          <Notice tone="warn">{t(waiting === 1 ? "moderation.waiting.one" : "moderation.waiting.other", { n: waiting })}</Notice>
          <SubmitButton className="btn btn-quiet" pendingLabel={t("action.sending")}>{t("moderation.retry")}</SubmitButton>
        </form>
      ) : null}

      <form method="get" role="search" className="max-w-xl space-y-2">
        <label htmlFor="moderation-id" className="label">{t("moderation.find")}</label>
        <div className="flex flex-wrap gap-2">
          <input id="moderation-id" name="id" required maxLength={300} defaultValue={typed} autoComplete="off" className="field min-w-0 flex-1 basis-56" aria-describedby="moderation-id-help" />
          <button type="submit" className="btn btn-primary">
            <Search aria-hidden="true" size={20} />
            {t("moderation.find.button")}
          </button>
        </div>
        <p id="moderation-id-help" className="help">{t("moderation.find.help")}</p>
      </form>

      {typed ? (
        <section aria-labelledby="found" className="space-y-3">
          <h2 id="found" className="text-(length:--text-h2)">{t("moderation.found")}</h2>
          {found.length > 0 ? found.map((report) => <ModerationCard key={report.id} report={report} t={t} />) : <Notice tone="error">{t("error.not_found")}</Notice>}
        </section>
      ) : null}

      <section aria-labelledby="hidden" className="space-y-3">
        <h2 id="hidden" className="text-(length:--text-h2)">{t("moderation.list")}</h2>
        {others.length > 0 ? others.map((report) => <ModerationCard key={report.id} report={report} t={t} />) : <p className="panel p-6">{t("moderation.empty")}</p>}
      </section>
    </div>
  );
}
