// FEATURE: public-board | OWNER: Deghne | STATUS: built
import Link from "next/link";
import type { ReactNode } from "react";
import { FileReportLink } from "@/components/landing/FileReportLink";
import { HeaderWatch } from "@/components/landing/HeaderWatch";
import { readOpenReports } from "@/components/landing/readOpenReports";
import { LogoMark } from "@/components/Logo";
import { Register } from "@/components/register/Register";
import { getRole } from "@/lib/auth/staff";
import { getT } from "@/lib/i18n/server";

// The front door has its own shell: it shares no menu bar or footer with the app screens.
export default async function LandingLayout({ children }: { children: ReactNode }) {
  const { t } = await getT();
  const [role, open] = await Promise.all([getRole(), readOpenReports()]);
  const oldest = open[0];
  const account = role === "staff" ? { href: "/staff", label: t("nav.staffArea") } : { href: "/signin", label: t("nav.signIn") };

  return (
    <div className="landing">
      <header className="lp-header frosted">
        <Link href="/" className="lp-brand" aria-label={t("brand.name")}>
          <LogoMark size={28} />
          <span>{t("brand.name")}</span>
        </Link>
        {oldest ? (
          <Link href={`/reports/${oldest.id}`} className="lp-follow" data-status={oldest.status}>
            <span className="lp-follow-dot" aria-hidden="true" />
            <span className="lp-follow-label">{t("home.oldest")}</span>
            <Register report={oldest} size="live" />
          </Link>
        ) : null}
        <nav aria-label={t("nav.main")} className="lp-nav">
          <Link href="/board">{t("nav.board")}</Link>
          <Link href="/about">{t("nav.about")}</Link>
          <Link href={account.href}>{account.label}</Link>
          <FileReportLink label={t("nav.report")} className="lp-nav-cta" />
        </nav>
        <HeaderWatch />
      </header>
      <main id="main">{children}</main>
    </div>
  );
}
