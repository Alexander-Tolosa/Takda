"use client";
// FEATURE: staff-login | OWNER: Alexander | STATUS: built
import { useActionState, useState } from "react";
import { LogIn } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import type { Responder } from "@/lib/schemas/report";
import { login, type LoginState } from "@/app/(staff)/staff/actions";
import { Notice } from "./Notice";

// responder is set for office accounts, so each choice says who it signs in as.
export type DemoAccount = { email: string; name: string; responder?: Responder };

// One sign-in for the offices. The demo accounts sign in with one tap: the server fills in the
// demo password, so it is never typed or sent from the page.
// `demo` is null on a site where the demo logins are switched off (DEMO_LOGINS).
export function LoginForm({ demo }: { demo: { offices: DemoAccount[]; password: string } | null }) {
  const t = useT();
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { error: false });
  // Which demo button was tapped, so only that one shows it is working (null: the main button).
  const [tapped, setTapped] = useState<string | null>(null);

  const group = (title: DictionaryKey, accounts: DemoAccount[]) => (
    <div>
      <h3 className="px-4 text-lg">{t(title)}</h3>
      <ul className="ledger mt-1">
        {accounts.map((account) => (
          <li key={account.email}>
            <button
              type="submit"
              name="demo"
              value={account.email}
              disabled={pending}
              onClick={() => setTapped(account.email)}
              className="choice"
              aria-label={`${t("login.demo.use")}: ${account.name}`}
            >
              <span className="min-w-0">
                <span className="block font-bold">{account.name}</span>
                {account.responder && t(`responder.${account.responder}`) !== account.name ? <span className="block text-sm text-soft">{t(`responder.${account.responder}`)}</span> : null}
                <span className="block truncate text-sm text-soft">{account.email}</span>
              </span>
              <span className="choice-key" aria-hidden="true">
                {/* Only the tapped button shows the ring; the others are just disabled. */}
                {pending && tapped === account.email ? <span className="spinner" /> : <LogIn size={18} />}
                {pending && tapped === account.email ? t("login.submitting") : t("login.demo.use")}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <form action={action} className={demo ? "grid items-start gap-6 md:grid-cols-[1fr_1.1fr]" : "grid max-w-xl items-start gap-6"}>
      <section aria-labelledby="signin-form" className="panel panel-lift overflow-hidden">
        <h2 id="signin-form" className="px-4 pt-4 pb-1 text-(length:--text-nameplate)">{t("signin.form")}</h2>
        <div className="space-y-4 p-4 md:p-6">
          {state.error ? <Notice tone="error">{t("login.error")}</Notice> : null}
          <div>
            <label htmlFor="email" className="label">{t("login.email")}</label>
            <input id="email" name="email" type="email" autoComplete="username" className="field" aria-invalid={state.error || undefined} />
          </div>
          <div>
            <label htmlFor="password" className="label">{t("login.password")}</label>
            <input id="password" name="password" type="password" autoComplete="current-password" className="field" aria-invalid={state.error || undefined} />
          </div>
          <button type="submit" disabled={pending} onClick={() => setTapped(null)} className="btn btn-primary w-full sm:w-auto">
            {pending && tapped === null ? <span aria-hidden="true" className="spinner" /> : <LogIn aria-hidden="true" size={20} />}
            {pending && tapped === null ? t("login.submitting") : t("login.submit")}
          </button>
        </div>
      </section>

      {demo ? (
        <section aria-labelledby="demo" className="panel panel-lift overflow-hidden">
          <h2 id="demo" className="px-4 pt-4 pb-1 text-(length:--text-nameplate)">{t("login.demo.title")}</h2>
          <div className="space-y-5 pb-4 pt-4">
            <p className="help px-4">{t("signin.demo.help")}</p>
            {group("signin.offices", demo.offices)}
            <p className="help px-4">{t("login.demo.password", { password: demo.password })}</p>
          </div>
        </section>
      ) : null}
    </form>
  );
}
