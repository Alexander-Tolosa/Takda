// FEATURE: public-board | OWNER: Deghne | STATUS: built
// The open reports, longest wait first. The header and the page both need them, so React's cache
// makes it one read per visit.
import { cache } from "react";
import { listBoard } from "@/lib/data/publicReports";
import type { BoardReport } from "@/lib/schemas/report";

export const readOpenReports = cache(async (): Promise<BoardReport[]> => {
  // The story still stands without live data, so a failed read must not turn the front door into an
  // error page. The pins and the clocks are simply left out.
  try {
    const reports = await listBoard({});
    return reports.filter((report) => report.status !== "fixed").sort((a, b) => b.age_seconds - a.age_seconds);
  } catch (error) {
    console.error("Landing page could not read the board", error);
    return [];
  }
});
