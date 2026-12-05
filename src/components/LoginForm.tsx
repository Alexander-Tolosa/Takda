"use client";
// FEATURE: staff-login | OWNER: Alexander | STATUS: built
import { useActionState, useState } from "react";
import { LogIn } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { login, type LoginState } from "@/app/(staff)/staff/actions";

export type DemoAccount = { email: string; name: string };

// One sign-in for everyone. The demo accounts sign in with one tap: the server fills in the
// demo password, so it is never typed or sent from the page.
export function LoginForm({ offices, password }: { offices: DemoAccount[]; password: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { error: false });
  // Which demo button was tapped, so only that one shows it is working (null: the main button).
  const [tapped, setTapped] = useState<string | null>(null);

  const group = (title: DictionaryKey, accounts: DemoAccount[]) => (
    <div>
      <h3 className="text-lg font-bold">{t(title)}</h3>
      <ul className="ledger mt-1">
        {accounts.map((account) => (
          <li key={account.email} className="flex items-center justify-between gap-3 py-3">
            <span className="min-w-0">
              <span className="block font-bold">{account.name}</span>
              <span className="block truncate text-sm text-soft">{account.email}</span>
            </span>
            <button
              type="submit"
              name="demo"
              value={account.email}
              disabled={pending}
              onClick={() => setTapped(account.email)}
              className="btn btn-quiet shrink-0"
              aria-label={`${t("login.demo.use")}: ${account.name}`}
            >
              {/* Only the tapped button shows the ring; the others are just disabled. */}
              {pending && tapped === account.email ? <span aria-hidden="true" className="spinner" /> : null}
              {pending && tapped === account.email ? t("login.submitting") : t("login.demo.use")}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <form action={action} className="grid gap-10 md:grid-cols-[1fr_1.1fr]">
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">{t("signin.form")}</h2>
        {state.error ? (
          <p role="alert" className="border-2 border-brick bg-brick-tint p-3 font-semibold">
            {t("login.error")}
          </p>
        ) : null}
        <div>
          <label htmlFor="email" className="label">{t("login.email")}</label>
          <input id="email" name="email" type="email" autoComplete="username" className="field" />
        </div>
        <div>
          <label htmlFor="password" className="label">{t("login.password")}</label>
          <input id="password" name="password" type="password" autoComplete="current-password" className="field" />
        </div>
        <button type="submit" disabled={pending} onClick={() => setTapped(null)} className="btn btn-primary w-full sm:w-auto">
          {pending && tapped === null ? <span aria-hidden="true" className="spinner" /> : <LogIn aria-hidden="true" size={20} />}
          {pending && tapped === null ? t("login.submitting") : t("login.submit")}
        </button>
      </div>

      <section aria-labelledby="demo" className="space-y-5 border-2 border-ink bg-paper p-4 md:p-6">
        <div>
          <h2 id="demo" className="text-2xl font-semibold">{t("login.demo.title")}</h2>
          <p className="help">{t("signin.demo.help")}</p>
        </div>
        {group("signin.offices", offices)}
        <p className="help">{t("login.demo.password", { password })}</p>
      </section>
    </form>
  );
}
