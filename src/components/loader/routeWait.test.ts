import { describe, expect, it } from "vitest";
import { isPageChange } from "./routeWait";

const BASE = "https://takda.test/board";

describe("isPageChange", () => {
  it("counts a different page, as a path or a full address", () => {
    expect(isPageChange("/board", "/stats", BASE)).toBe(true);
    expect(isPageChange("/board", "https://takda.test/reports/abc", BASE)).toBe(true);
  });

  it("ignores filters, the list view and anchors on the same page", () => {
    expect(isPageChange("/board", "/board?status=fixed", BASE)).toBe(false);
    expect(isPageChange("/board", "?view=list", BASE)).toBe(false);
    expect(isPageChange("/board", "/board#main", BASE)).toBe(false);
  });

  it("ignores other sites, which leave Takda anyway", () => {
    expect(isPageChange("/board", "https://www.openstreetmap.org/copyright", BASE)).toBe(false);
  });
});
