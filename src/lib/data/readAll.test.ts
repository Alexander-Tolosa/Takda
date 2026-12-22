import { describe, expect, it } from "vitest";
import { readAll } from "./readAll";

// A server that holds `total` rows and never returns more than `cap` at once.
function server(total: number, cap: number) {
  const asked: number[] = [];
  const page = async (from: number, to: number) => {
    asked.push(from);
    const end = Math.min(to + 1, from + cap, total);
    return { data: Array.from({ length: Math.max(0, end - from) }, (_, i) => from + i), count: total, error: null };
  };
  return { page, asked };
}

describe("readAll", () => {
  it.each([0, 1, 1000, 1001, 2500])("reads every one of %i rows once, in order", async (total) => {
    expect(await readAll("rows", server(total, 1000).page)).toEqual(Array.from({ length: total }, (_, i) => i));
  });

  it("asks once when everything fits", async () => {
    const { page, asked } = server(40, 1000);
    await readAll("rows", page);
    expect(asked).toEqual([0]);
  });

  it("still reads everything when the server allows fewer rows than we ask for", async () => {
    expect(await readAll("rows", server(250, 100).page)).toHaveLength(250);
  });

  it("stops when rows disappear while it reads", async () => {
    expect(await readAll("rows", async (from) => ({ data: from === 0 ? [1, 2] : [], count: 3, error: null }))).toEqual([1, 2]);
  });

  it("fails loudly instead of returning part of the list", async () => {
    await expect(readAll("the board", async () => ({ data: null, count: null, error: { message: "down" } }))).rejects.toThrow("Could not read the board: down");
  });
});
