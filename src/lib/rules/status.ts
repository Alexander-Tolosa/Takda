import type { ReportStatus } from "../schemas/report";

// Mirrors can_move in the database, which is what actually enforces this.
const NEXT: Record<ReportStatus, ReportStatus | null> = {
  received: "acknowledged",
  acknowledged: "fixed",
  fixed: null,
};

export function nextStatus(from: ReportStatus): ReportStatus | null {
  return NEXT[from];
}

export function canMove(from: ReportStatus, to: ReportStatus): boolean {
  return NEXT[from] === to;
}

export const STATUS_WORDS: Record<ReportStatus, string> = {
  received: "Received",
  acknowledged: "Acknowledged",
  fixed: "Fixed",
};
