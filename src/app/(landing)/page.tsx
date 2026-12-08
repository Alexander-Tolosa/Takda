// FEATURE: public-board | OWNER: Deghne | STATUS: built
import { CloseScene } from "@/components/landing/CloseScene";
import { HeroScene } from "@/components/landing/HeroScene";
import { MergeScene } from "@/components/landing/MergeScene";
import { OfficeScene } from "@/components/landing/OfficeScene";
import { ProofScene } from "@/components/landing/ProofScene";
import { readOpenReports } from "@/components/landing/readOpenReports";
import { WaitScene } from "@/components/landing/WaitScene";
import { getT } from "@/lib/i18n/server";

// The front door tells the story; the live map is one tap away at /board.
export default async function LandingPage() {
  const { t } = await getT();

  const open = await readOpenReports();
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
