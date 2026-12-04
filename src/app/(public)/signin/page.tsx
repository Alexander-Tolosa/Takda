// FEATURE: staff-login | OWNER: Alexander | STATUS: built (demo data)
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, DEMO_RESIDENT } from "@/lib/demo/store";
import { getRole } from "@/lib/demo/session";
import { getT } from "@/lib/i18n/server";

// One door for residents and offices. Each account lands on its own dashboard.
export default async function SignInPage() {
  const role = await getRole();
  if (role === "staff") redirect("/staff");
  if (role === "resident") redirect("/me");
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="max-w-2xl space-y-2">
        <h1 className="text-4xl font-semibold md:text-5xl">{t("signin.title")}</h1>
        <p className="text-lg text-soft">{t("signin.lede")}</p>
      </header>
      <LoginForm
        residents={[{ email: DEMO_RESIDENT.email, name: DEMO_RESIDENT.name }]}
        offices={DEMO_ACCOUNTS.map(({ email, name }) => ({ email, name }))}
        password={DEMO_PASSWORD}
      />
    </div>
  );
}
