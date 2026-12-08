// FEATURE: staff-login | OWNER: Alexander | STATUS: built
import { describe, expect, it } from "vitest";
import { DEMO_ACCOUNTS } from "../auth/demoAccounts";
import { StaffAccountForm } from "../schemas/staffAccount";
import { canCreateStaff, findBarangayByName } from "./staffAccounts";

describe("who may create staff accounts", () => {
  it("lets a private city office account", () => {
    expect(canCreateStaff({ responder: "city_office", email: "admin@city.example" })).toBe(true);
  });

  it("refuses every demo login, whose password is public", () => {
    for (const account of DEMO_ACCOUNTS) {
      expect(canCreateStaff(account)).toBe(false);
      expect(canCreateStaff({ ...account, email: account.email.toUpperCase() })).toBe(false);
    }
  });

  it("refuses barangay and utility staff", () => {
    for (const responder of ["barangay", "electric_utility", "water_utility"] as const) {
      expect(canCreateStaff({ responder, email: "someone@city.example" })).toBe(false);
    }
  });
});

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
