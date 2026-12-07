// FEATURE: public-board | OWNER: Deghne | STATUS: built
import { CloseScene } from "@/components/landing/CloseScene";
import { HeroScene } from "@/components/landing/HeroScene";
import { MergeScene } from "@/components/landing/MergeScene";
import { OfficeScene } from "@/components/landing/OfficeScene";
import { ProofScene } from "@/components/landing/ProofScene";
import { WaitScene } from "@/components/landing/WaitScene";
import { listBoard } from "@/lib/data/publicReports";
import { getT } from "@/lib/i18n/server";
import type { BoardReport } from "@/lib/schemas/report";

// The front door tells the story; the live map is one tap away at /board.
export default async function LandingPage() {
  const { t } = await getT();

  // The story still stands without live data, so a failed read must not turn the front door into an
  // error page. The pins and the live clock are simply left out.
  let reports: BoardReport[] = [];
  try {
    reports = await listBoard({});
  } catch (error) {
    console.error("Landing page could not read the board", error);
  }

  const open = reports.filter((report) => report.status !== "fixed").sort((a, b) => b.age_seconds - a.age_seconds);
  const longest = open[0];

  return (
    <>
      <HeroScene open={open} t={t} />
      {longest ? <WaitScene report={longest} t={t} /> : null}
      <ProofScene t={t} />
      <MergeScene t={t} />
      <OfficeScene t={t} />
      <CloseScene t={t} />
    </>
  );
}
