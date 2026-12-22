// FEATURE: staff-login | OWNER: Alexander | STATUS: built
import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/auth/demoAccounts";
import { demoLoginsOn } from "@/lib/rules/demoLogins";
import { getT } from "@/lib/i18n/server";
import { dictionary } from "@/lib/i18n/dictionary";

export const metadata: Metadata = { title: dictionary["signin.title"] };

// One door for the offices. Residents do not sign in: they file anonymously.
export default async function SignInPage() {
  const { t } = await getT();
  const demo = demoLoginsOn(process.env.DEMO_LOGINS);
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="max-w-2xl space-y-2">
        <h1 className="text-(length:--text-h1)">{t("signin.title")}</h1>
        <p className="text-lg text-soft">{t("signin.lede")}</p>
      </header>
      <LoginForm
        demo={demo ? { offices: DEMO_ACCOUNTS.map(({ email, name, responder }) => ({ email, name, responder })), password: DEMO_PASSWORD } : null}
      />
    </div>
  );
}
