// Stats are numbers only. Any wording about them comes from the dictionary, and AI may describe
// but never calculate them.
export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

// Under one day reads better in hours ("0.4 days" means little to a resident). Presentation
// only: the bar and the stored figure stay in days.
export function describeDays(days: number): { unit: "hours" | "days"; n: number } {
  if (days < 1) return { unit: "hours", n: Math.max(1, Math.round(days * 24)) };
  return { unit: "days", n: days };
}
