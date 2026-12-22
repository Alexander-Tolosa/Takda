// FEATURE: database | OWNER: Alexander | STATUS: built
// Supabase answers with at most a fixed number of rows (1,000 by default) and does not say that it
// left some out. A list that can grow past that has to be read page by page, or reports vanish from
// the board without an error.
const PAGE = 1000;

type Page = { data: unknown[] | null; count: number | null; error: { message: string } | null };

// `page` must ask for { count: "exact" } and sort by something that never changes, ending in a
// unique column, or a row could be skipped or read twice between two pages.
export async function readAll(what: string, page: (from: number, to: number) => PromiseLike<Page>): Promise<unknown[]> {
  const rows: unknown[] = [];
  for (;;) {
    const { data, count, error } = await page(rows.length, rows.length + PAGE - 1);
    if (error) throw new Error(`Could not read ${what}: ${error.message}`);
    if (count === null) throw new Error(`Could not read ${what}: no row count`);
    rows.push(...(data ?? []));
    // Counted, not guessed from a short page: the project may allow fewer rows than we ask for.
    if (rows.length >= count || !data || data.length === 0) return rows;
  }
}
