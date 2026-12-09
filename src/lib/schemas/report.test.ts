import { describe, expect, it } from "vitest";
import { ReportInput } from "./report";

const valid = {
  category: "pothole",
  lat: 10.72,
  lng: 122.56,
};

describe("ReportInput", () => {
  it("accepts a pin inside Iloilo City and trims the note", () => {
    expect(ReportInput.parse({ ...valid, note: "  deep hole  " }).note).toBe("deep hole");
  });

  it.each([
    ["north of the city", { lat: 10.81 }],
    ["south of the city", { lat: 10.61 }],
    ["east of the city", { lng: 122.65 }],
    ["west of the city", { lng: 122.44 }],
    ["swapped coordinates", { lat: 122.56, lng: 10.72 }],
    ["an unknown category", { category: "noise" }],
    ["a note over 280 characters", { note: "x".repeat(281) }],
  ])("rejects %s", (_, change) => {
    expect(ReportInput.safeParse({ ...valid, ...change }).success).toBe(false);
  });

  it("requires a note for something else, and only then", () => {
    expect(ReportInput.safeParse({ ...valid, category: "other" }).success).toBe(false);
    expect(ReportInput.safeParse({ ...valid, category: "other", note: "   " }).success).toBe(false);
    expect(ReportInput.safeParse({ ...valid, category: "other", note: "Fallen sign" }).success).toBe(true);
  });

  it("drops fields only the server may set", () => {
    const parsed = ReportInput.parse({ ...valid, status: "fixed", created_at: "2000-01-01", responder: "city_office" });
    expect(Object.keys(parsed).sort()).toEqual(["category", "lat", "lng"]);
  });
});
