// FEATURE: staff-login | OWNER: Alexander | STATUS: built
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth/staff";
import { listBarangays } from "@/lib/data/publicReports";
import { dictionary } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";
import { listBarangayLogins } from "@/lib/data/staffAccounts";
import { AccountForm } from "./AccountForm";
import { AccountList } from "./AccountList";

export const metadata: Metadata = { title: dictionary["accounts.title"] };

// The city office adds barangay staff here. There is no public sign-up: whoever holds a barangay
// login can close that barangay's reports.
export default async function StaffAccountsPage() {
  const staff = await requireStaff();
  if (staff.responder !== "city_office") redirect("/staff");
  const { t } = await getT();

  return (
    <div className="space-y-6">
      <header className="max-w-2xl">
        <h1 className="text-(length:--text-h1)">{t("accounts.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("accounts.lede")}</p>
      </header>
      <AccountForm barangays={await listBarangays()} allowed={staff.is_admin} />
      {staff.is_admin ? <AccountList logins={await listBarangayLogins()} /> : null}
    </div>
  );
}
