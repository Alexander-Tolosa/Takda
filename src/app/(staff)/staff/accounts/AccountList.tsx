"use client";
// FEATURE: staff-login | OWNER: Alexander | STATUS: built
import { useActionState } from "react";
import { Notice } from "@/components/Notice";
import type { BarangayLogin } from "@/lib/data/staffAccounts";
import { useT } from "@/lib/i18n/client";
import { changeStaffLogin, type LoginChange } from "./actions";

function LoginRow({ login }: { login: BarangayLogin }) {
  const t = useT();
  const [state, action, pending] = useActionState<LoginChange, FormData>(changeStaffLogin, { status: "idle" });
  const field = `password-${login.id}`;
  return (
    <li className="space-y-3 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold">{login.barangay}</p>
          <p className="text-soft [overflow-wrap:anywhere]">{login.email}</p>
          {login.disabled ? <p className="font-bold">{t("accounts.disabled")}</p> : null}
        </div>
        <form action={action}>
          <input type="hidden" name="id" value={login.id} />
          <button type="submit" name="change" value={login.disabled ? "enable" : "disable"} disabled={pending} className="btn btn-quiet">
            {t(login.disabled ? "accounts.enable" : "accounts.disable")}
            {/* The rows repeat the same words, so a screen reader hears which login each button is for. */}
            <span className="sr-only">: {login.email}</span>
          </button>
        </form>
      </div>
      <details>
        <summary className="flex min-h-11 items-center font-bold">{t("accounts.reset")}</summary>
        <form action={action} className="max-w-md space-y-3 pt-2">
          <input type="hidden" name="id" value={login.id} />
          <div>
            <label htmlFor={field} className="label">{t("accounts.password")}</label>
            <input id={field} name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" aria-describedby={`${field}-help`} className="field" />
            <p id={`${field}-help`} className="help mt-1">{t("accounts.reset.help")}</p>
          </div>
          <button type="submit" name="change" value="password" disabled={pending} className="btn btn-primary">{t("accounts.reset.button")}</button>
        </form>
      </details>
      {state.status === "idle" ? null : <Notice tone={state.status === "done" ? "ok" : "error"}>{t(state.message)}</Notice>}
    </li>
  );
}

export function AccountList({ logins }: { logins: BarangayLogin[] }) {
  const t = useT();
  return (
    <section aria-labelledby="logins" className="max-w-2xl space-y-3">
      <h2 id="logins" className="text-(length:--text-h2)">{t("accounts.list")}</h2>
      {logins.length === 0 ? <p className="panel p-6">{t("accounts.list.empty")}</p> : <ul className="ledger">{logins.map((login) => <LoginRow key={login.id} login={login} />)}</ul>}
    </section>
  );
}
