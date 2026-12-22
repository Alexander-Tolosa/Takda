// FEATURE: staff-login | OWNER: Alexander | STATUS: built
import { describe, expect, it } from "vitest";
import { StaffAccountForm } from "../schemas/staffAccount";
import { findBarangayByName } from "./staffAccounts";

describe("finding the typed barangay", () => {
  const list = [
    { id: "1", name: "San Isidro (Jaro)" },
    { id: "2", name: "San Isidro (La Paz)" },
  ];

  it("ignores case and outer spaces", () => {
    expect(findBarangayByName(list, "  san isidro (la paz) ")?.id).toBe("2");
  });

  it("does not guess from part of a name", () => {
    expect(findBarangayByName(list, "San Isidro")).toBeUndefined();
    expect(findBarangayByName(list, "")).toBeUndefined();
  });
});

describe("the account form", () => {
  const good = { email: "  Staff@City.Example ", password: "long-enough", barangay: "Bakhaw" };

  it("stores the email the way sign-in looks it up", () => {
    expect(StaffAccountForm.parse(good).email).toBe("staff@city.example");
  });

  it("refuses a short or overlong password, a bad email and no barangay", () => {
    for (const bad of [{ password: "short" }, { password: "x".repeat(73) }, { email: "nope" }, { barangay: "  " }]) {
      expect(StaffAccountForm.safeParse({ ...good, ...bad }).success).toBe(false);
    }
  });
});
