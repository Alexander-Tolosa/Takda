// FEATURE: staff-login | OWNER: Alexander | STATUS: built (demo data)
import { redirect } from "next/navigation";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/demo/store";
import { getStaff } from "@/lib/demo/session";
import { getT } from "@/lib/i18n/server";
import { LoginForm } from "./LoginForm";

export default async function StaffLoginPage() {
  if (await getStaff()) redirect("/staff");
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-4xl font-semibold md:text-5xl">{t("login.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("login.lede")}</p>
      </header>
      <LoginForm accounts={DEMO_ACCOUNTS.map(({ email, name }) => ({ email, name }))} password={DEMO_PASSWORD} />
    </div>
  );
}
