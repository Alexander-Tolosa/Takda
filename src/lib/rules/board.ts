// The board's order, as a pure rule so every screen and the tests agree on it.
// Open reports first, longest waiting first; fixed reports after, most recently fixed first.
type Sortable = { status: string; age_seconds: number; fixed_at: string | null };

export function sortBoard<T extends Sortable>(list: readonly T[]): T[] {
  const open = list.filter((r) => r.status !== "fixed").sort((a, b) => b.age_seconds - a.age_seconds);
  const fixed = list
    .filter((r) => r.status === "fixed")
    .sort((a, b) => Date.parse(b.fixed_at ?? "") - Date.parse(a.fixed_at ?? ""));
  return [...open, ...fixed];
}
