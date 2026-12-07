// FEATURE: staff-login | OWNER: Alexander | STATUS: built (demo data)
import { LoginForm } from "@/components/LoginForm";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, DEMO_RESIDENT } from "@/lib/demo/store";
import { getT } from "@/lib/i18n/server";

// One door for residents and offices. Each account lands on its own dashboard.
export default async function SignInPage() {
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="max-w-2xl space-y-2">
        <h1 className="text-(length:--text-h1)">{t("signin.title")}</h1>
        <p className="text-lg text-soft">{t("signin.lede")}</p>
      </header>
      <LoginForm
        residents={[{ email: DEMO_RESIDENT.email, name: DEMO_RESIDENT.name }]}
        offices={DEMO_ACCOUNTS.map(({ email, name, responder }) => ({ email, name, responder }))}
        password={DEMO_PASSWORD}
      />
    </div>
  );
}
