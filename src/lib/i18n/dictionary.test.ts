import { describe, expect, it } from "vitest";
import { dictionary, translate } from "./dictionary";

describe("translate", () => {
  it("returns the English label", () => {
    expect(translate("nav.board")).toBe(dictionary["nav.board"]);
  });

  it("fills placeholders", () => {
    expect(translate("board.updated", { time: "2 min" })).toContain("2 min");
  });

  it("keeps the three status words exact", () => {
    expect([translate("status.received"), translate("status.acknowledged"), translate("status.fixed")])
      .toEqual(["Received", "Acknowledged", "Fixed"]);
  });
});
