// FEATURE: staff-login | OWNER: Alexander | STATUS: built
import { describe, expect, it } from "vitest";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "../auth/demoAccounts";
import { demoLoginsOn, loginCredentials } from "./demoLogins";

const demo = DEMO_ACCOUNTS[0].email;
const real = { demo: "", email: "staff@city.example", password: "secret-word" };

describe("demo logins", () => {
  it("are off unless the setting is exactly on", () => {
    for (const setting of [undefined, "", "off", "true", "1"]) expect(demoLoginsOn(setting)).toBe(false);
    expect(demoLoginsOn("on")).toBe(true);
  });

  it("are refused when off, from the button or typed by hand", () => {
    expect(loginCredentials({ demo, email: "", password: "" }, false)).toBeNull();
    expect(loginCredentials({ demo: "", email: ` ${demo.toUpperCase()} `, password: DEMO_PASSWORD }, false)).toBeNull();
  });

  it("use the demo password when on", () => {
    expect(loginCredentials({ demo, email: "", password: "" }, true)).toEqual({ email: demo, password: DEMO_PASSWORD });
  });

  it("never try the demo password on an account that is not a demo", () => {
    expect(loginCredentials({ demo: real.email, email: "", password: "" }, true)).toBeNull();
  });

  it("leave a real sign-in alone, on or off", () => {
    for (const on of [true, false]) expect(loginCredentials(real, on)).toEqual({ email: real.email, password: real.password });
  });
});
