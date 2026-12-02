"use client";
// FEATURE: staff-login | OWNER: Alexander | STATUS: built (demo data)
import { useActionState, useState } from "react";
import { LogIn } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { login, type LoginState } from "../actions";

type DemoAccount = { email: string; name: string };

export function LoginForm({ accounts, password }: { accounts: DemoAccount[]; password: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { error: false });
  const [email, setEmail] = useState("");
  const [typed, setTyped] = useState("");

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <form action={action} className="space-y-4">
        {state.error ? (
          <p role="alert" className="border-2 border-brick bg-brick-tint p-3 font-semibold">
            {t("login.error")}
          </p>
        ) : null}
        <div>
          <label htmlFor="email" className="label">{t("login.email")}</label>
          <input id="email" name="email" type="email" autoComplete="username" required className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="password" className="label">{t("login.password")}</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required className="field" value={typed} onChange={(e) => setTyped(e.target.value)} />
        </div>
        <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
          <LogIn aria-hidden="true" size={20} />
          {pending ? t("login.submitting") : t("login.submit")}
        </button>
      </form>

      <section aria-labelledby="demo" className="border-2 border-ink bg-paper p-4">
        <h2 id="demo" className="text-xl font-semibold">{t("login.demo.title")}</h2>
        <p className="help">{t("login.demo.help")}</p>
        <ul className="mt-3 space-y-2">
          {accounts.map((account) => (
            <li key={account.email} className="flex items-center justify-between gap-3">
              <span className="min-w-0">
                <span className="block font-bold">{account.name}</span>
                <span className="block truncate text-sm text-soft">{account.email}</span>
              </span>
              <button
                type="button"
                className="btn btn-quiet"
                aria-label={`${t("login.demo.use")}: ${account.name}`}
                onClick={() => {
                  setEmail(account.email);
                  setTyped(password);
                }}
              >
                {t("login.demo.use")}
              </button>
            </li>
          ))}
        </ul>
        <p className="help mt-3">{t("login.demo.password", { password })}</p>
      </section>
    </div>
  );
}
