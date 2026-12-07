// FEATURE: public-board | OWNER: Deghne | STATUS: built
import Link from "next/link";
import type { ReactNode } from "react";
import { FileReportLink } from "@/components/landing/FileReportLink";
import { LogoMark } from "@/components/Logo";
import { getRole } from "@/lib/auth/staff";
import { getT } from "@/lib/i18n/server";

// The front door has its own shell: it shares no menu bar or footer with the app screens.
export default async function LandingLayout({ children }: { children: ReactNode }) {
  const { t } = await getT();
  const role = await getRole();
  const account = role === "staff" ? { href: "/staff", label: t("nav.staffArea") } : { href: "/signin", label: t("nav.signIn") };

  return (
    <div className="landing">
      <p className="lp-demo">{t("footer.demo")}</p>
      <header className="lp-header">
        <Link href="/" className="lp-brand" aria-label={t("brand.name")}>
          <LogoMark size={28} />
          <span>{t("brand.name")}</span>
        </Link>
        <nav aria-label={t("nav.main")} className="lp-nav">
          <Link href="/board">{t("nav.board")}</Link>
          <Link href="/about">{t("nav.about")}</Link>
          <Link href={account.href}>{account.label}</Link>
          <FileReportLink label={t("nav.report")} className="lp-nav-cta" />
        </nav>
      </header>
      <main id="main">{children}</main>
    </div>
  );
}
