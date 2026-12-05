import { describe, expect, it } from "vitest";
import { sortBoard } from "./board";

const row = (id: string, status: string, age_seconds: number, fixed_at: string | null = null) => ({ id, status, age_seconds, fixed_at });

describe("sortBoard", () => {
  it("puts open reports first, longest waiting first", () => {
    const sorted = sortBoard([row("a", "received", 10), row("b", "acknowledged", 500), row("c", "received", 100)]);
    expect(sorted.map((r) => r.id)).toEqual(["b", "c", "a"]);
  });

  it("puts fixed reports after the open ones, most recently fixed first", () => {
    const sorted = sortBoard([
      row("old", "fixed", 900, "2026-12-01T00:00:00Z"),
      row("open", "received", 5),
      row("new", "fixed", 100, "2026-12-04T00:00:00Z"),
    ]);
    expect(sorted.map((r) => r.id)).toEqual(["open", "new", "old"]);
  });

  it("does not change the list it was given", () => {
    const list = [row("a", "received", 1), row("b", "received", 2)];
    sortBoard(list);
    expect(list.map((r) => r.id)).toEqual(["a", "b"]);
  });
});
