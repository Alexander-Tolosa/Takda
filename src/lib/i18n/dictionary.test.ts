import { describe, expect, it } from "vitest";
import { dictionary, translate } from "./dictionary";

describe("translate", () => {
  it("returns the English label", () => {
    expect(translate("en", "nav.board")).toBe(dictionary.en["nav.board"]);
  });

  it("falls back to English when Hiligaynon has no label yet", () => {
    expect(translate("hil", "nav.board")).toBe(dictionary.en["nav.board"]);
  });

  it("fills placeholders", () => {
    expect(translate("en", "board.updated", { time: "2 min" })).toContain("2 min");
  });

  it("keeps the three status words exact in every language", () => {
    for (const lang of ["en", "hil"] as const) {
      expect([translate(lang, "status.received"), translate(lang, "status.acknowledged"), translate(lang, "status.fixed")])
        .toEqual(["Received", "Acknowledged", "Fixed"]);
    }
  });
});
