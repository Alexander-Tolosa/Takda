"use client";
// FEATURE: staff-login | OWNER: Alexander | STATUS: built
import { useActionState } from "react";
import { UserPlus } from "lucide-react";
import { Notice } from "@/components/Notice";
import { useT } from "@/lib/i18n/client";
import { createStaffAccount, type AccountState } from "./actions";

export function AccountForm({ barangays, allowed }: { barangays: { id: string; name: string }[]; allowed: boolean }) {
  const t = useT();
  const [state, action, pending] = useActionState<AccountState, FormData>(createStaffAccount, { status: "idle" });
  // React resets a form after its action, back to these values.
  const typed = state.status === "error" ? state : { email: "", barangay: "" };

  return (
    <form action={action} className="panel max-w-xl space-y-4 p-4 md:p-6">
      {allowed ? null : <Notice tone="info">{t("accounts.demo")}</Notice>}
      {state.status === "created" ? <Notice tone="ok">{t("accounts.created", { email: state.email, barangay: state.barangay })}</Notice> : null}
      {state.status === "error" ? <Notice tone="error">{t(`accounts.error.${state.error}`)}</Notice> : null}
      <div>
        <label htmlFor="staff-barangay" className="label">{t("accounts.barangay")}</label>
        {/* The browser's own suggestion list: type to search, with no code of ours to download. */}
        <input
          id="staff-barangay"
          name="barangay"
          list="barangay-options"
          required
          autoComplete="off"
          defaultValue={typed.barangay}
          aria-describedby="staff-barangay-help"
          className="field"
        />
        <datalist id="barangay-options">
          {barangays.map((barangay) => (
            <option key={barangay.id} value={barangay.name} />
          ))}
        </datalist>
        <p id="staff-barangay-help" className="help mt-1">{t("accounts.barangay.help")}</p>
      </div>
      <div>
        <label htmlFor="staff-email" className="label">{t("accounts.email")}</label>
        <input id="staff-email" name="email" type="email" required autoComplete="off" defaultValue={typed.email} className="field" />
      </div>
      <div>
        <label htmlFor="staff-password" className="label">{t("accounts.password")}</label>
        <input
          id="staff-password"
          name="password"
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          aria-describedby="staff-password-help"
          className="field"
        />
        <p id="staff-password-help" className="help mt-1">{t("accounts.password.help")}</p>
      </div>
      <button type="submit" disabled={!allowed || pending} className="btn btn-primary w-full sm:w-auto">
        {pending ? <span aria-hidden="true" className="spinner" /> : <UserPlus aria-hidden="true" size={20} />}
        {pending ? t("accounts.submitting") : t("accounts.submit")}
      </button>
    </form>
  );
}
