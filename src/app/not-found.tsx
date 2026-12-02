// FEATURE: public-board | OWNER: Nizon | STATUS: built
import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-xl space-y-4 py-8">
      <h1 className="text-4xl font-semibold">{t("notfound.title")}</h1>
      <p className="text-lg text-soft">{t("detail.notFound")}</p>
      <Link href="/" className="btn btn-primary">
        {t("detail.back")}
      </Link>
    </div>
  );
}
