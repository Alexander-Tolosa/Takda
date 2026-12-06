import { describe, expect, it } from "vitest";
import { toStaffError } from "./staffErrors";

const e = (message: string, code = "P0001") => ({ code, message });

describe("toStaffError", () => {
  it.each([
    [e("report not held by you", "42501"), "not_held"],
    [e("a report cannot move from received to fixed"), "bad_transition"],
    [e('new row violates check constraint "fixed_needs_photos"', "23514"), "photo_required"],
    [e('new row violates check constraint "referral_is_explained"', "23514"), "note_required"],
    [e("report is already held by city_office"), "same_responder"],
    [e("a fixed report cannot be changed"), "fixed"],
  ] as const)("maps %j", (error, code) => {
    expect(toStaffError(error).code).toBe(code);
  });

  it("re-throws an error it does not know, so raw database text never reaches staff", () => {
    expect(() => toStaffError(e("connection reset"))).toThrow(/Unexpected database error/);
  });
});
