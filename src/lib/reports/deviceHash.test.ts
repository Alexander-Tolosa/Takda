import { describe, expect, it } from "vitest";
import { hashDeviceId } from "./deviceHash";

describe("hashDeviceId", () => {
  it("is stable for the same device and salt", () => {
    expect(hashDeviceId("device-1", "salt")).toBe(hashDeviceId("device-1", "salt"));
  });

  it("differs between devices", () => {
    expect(hashDeviceId("device-1", "salt")).not.toBe(hashDeviceId("device-2", "salt"));
  });

  it("differs between salts, so hashes cannot be matched across deployments", () => {
    expect(hashDeviceId("device-1", "salt-a")).not.toBe(hashDeviceId("device-1", "salt-b"));
  });

  it("does not contain the raw device id", () => {
    expect(hashDeviceId("device-1", "salt")).not.toContain("device-1");
  });

  it("refuses an empty salt", () => {
    expect(() => hashDeviceId("device-1", "")).toThrow(/salt/i);
  });
});
