import { beforeEach, describe, expect, it } from "vitest";
import { BARANGAYS, DEMO_ACCOUNTS, createDemoStore, StoreError, type DemoStore, type StaffAccount } from "./store";

let clock = Date.parse("2026-12-02T08:00:00Z");
let store: DemoStore;
const [calumpang, bakhaw] = BARANGAYS;

const barangayStaff = (barangayId: string): StaffAccount => ({
  id: "staff-b",
  email: "b@takda.test",
  name: "Test barangay",
  responder: "barangay",
  barangay_id: barangayId,
});
const city = DEMO_ACCOUNTS.find((account) => account.responder === "city_office")!;

const input = (change: Partial<{ category: "pothole" | "electrical"; lat: number; lng: number }> = {}) => ({
  category: "pothole" as const,
  lat: 10.72,
  lng: 122.56,
  barangayId: calumpang.id,
  ...change,
});

const file = (change = {}, device = "device-1") => store.file(input(change), device, "photo-data");
const code = (run: () => unknown) => {
  try {
    run();
  } catch (error) {
    if (error instanceof StoreError) return error.code;
    throw error;
  }
  return "no error";
};

beforeEach(() => {
  clock = Date.parse("2026-12-02T08:00:00Z");
  store = createDemoStore({ now: () => clock, seed: false });
});

describe("filing", () => {
  it("starts as received with the category's default responder and a filed event", () => {
    const { id } = file({ category: "electrical" });
    expect(store.getReport(id)).toMatchObject({ status: "received", responder: "electric_utility", age_seconds: 0 });
    expect(store.getEvents(id).map((event) => event.kind)).toEqual(["filed"]);
  });

  it("keeps how far the camera was from the pin, for staff to check", () => {
    const near = store.file(input(), "device-1", "photo-data", true, 18);
    expect(store.getReport(near.id)?.photo_distance_m).toBe(18);
    expect(store.getReport(file().id)?.photo_distance_m).toBeNull();
  });

  it("links a same-category report within 30 m to the open one, as a confirmation", () => {
    const first = file();
    const second = file({ lat: 10.72015 }, "device-2");
    expect(second.mergedInto).toBe(first.id);
    expect(store.getReport(first.id)?.confirmations).toBe(1);
    expect(store.getEvents(second.id).map((event) => event.kind)).toEqual(["filed", "merged"]);
    expect(store.listBoard({}).map((report) => report.id)).toEqual([first.id]);
  });

  it.each([
    ["another category", { category: "electrical" as const }],
    ["more than 30 m away", { lat: 10.7205 }],
  ])("does not link a report that is %s", (_, change) => {
    const first = file();
    expect(file(change, "device-2").mergedInto).toBeNull();
    expect(store.getReport(first.id)?.confirmations).toBe(0);
  });

  it("does not link to a report that is already fixed", () => {
    const staff = barangayStaff(calumpang.id);
    const first = file();
    store.acknowledge(staff, first.id);
    store.close(staff, first.id, "after", null);
    expect(file({}, "device-2").mergedInto).toBeNull();
  });

  it("refuses a sixth report from one device within an hour, then allows it later", () => {
    for (let i = 0; i < 5; i++) file({ lat: 10.7 + i * 0.01 });
    expect(code(() => file({ lat: 10.79 }))).toBe("rate_limited");
    clock += 61 * 60 * 1000;
    expect(code(() => file({ lat: 10.79 }))).toBe("no error");
  });
});

describe("staff actions", () => {
  it("lets only the holding responder act, and barangay staff only in their barangay", () => {
    const { id } = file();
    expect(code(() => store.acknowledge(barangayStaff(bakhaw.id), id))).toBe("not_held");
    expect(code(() => store.acknowledge(city, id))).toBe("not_held");
    expect(code(() => store.acknowledge(barangayStaff(calumpang.id), id))).toBe("no error");
    expect(store.getReport(id)?.status).toBe("acknowledged");
  });

  it("moves forward one step only", () => {
    const staff = barangayStaff(calumpang.id);
    const { id } = file();
    expect(code(() => store.close(staff, id, "after", null))).toBe("bad_transition");
    store.acknowledge(staff, id);
    expect(code(() => store.acknowledge(staff, id))).toBe("bad_transition");
  });

  it("needs an after photo, and a before photo if the report has none", () => {
    const staff = barangayStaff(calumpang.id);
    const { id } = store.file(input(), "device-1", null);
    store.acknowledge(staff, id);
    expect(code(() => store.close(staff, id, "", null))).toBe("photo_required");
    expect(code(() => store.close(staff, id, "after", null))).toBe("photo_required");
    expect(code(() => store.close(staff, id, "after", "before"))).toBe("no error");
    expect(store.getReport(id)).toMatchObject({ status: "fixed", before_photo: "before", after_photo: "after" });
  });

  it("stops the clock when the report is fixed", () => {
    const staff = barangayStaff(calumpang.id);
    const { id } = file();
    clock += 3 * 86_400_000;
    store.acknowledge(staff, id);
    store.close(staff, id, "after", null);
    const stopped = store.getReport(id)!.age_seconds;
    clock += 5 * 86_400_000;
    expect(stopped).toBe(3 * 86_400);
    expect(store.getReport(id)!.age_seconds).toBe(stopped);
  });

  it("freezes a fixed report", () => {
    const staff = barangayStaff(calumpang.id);
    const { id } = file();
    store.acknowledge(staff, id);
    store.close(staff, id, "after", null);
    expect(code(() => store.refer(staff, id, "city_office", "late"))).toBe("fixed");
  });
});

describe("referral", () => {
  it("passes the report on with a public note and does not reset the clock", () => {
    const staff = barangayStaff(calumpang.id);
    const { id } = file();
    clock += 2 * 3_600_000;
    store.refer(staff, id, "city_office", "  Needs the city's equipment ");
    expect(store.getReport(id)).toMatchObject({ responder: "city_office", status: "received", age_seconds: 7200 });
    expect(store.getEvents(id).at(-1)).toMatchObject({
      kind: "referred",
      from_responder: "barangay",
      to_responder: "city_office",
      public_note: "Needs the city's equipment",
    });
    expect(code(() => store.acknowledge(staff, id))).toBe("not_held");
    expect(code(() => store.acknowledge(city, id))).toBe("no error");
  });

  it.each(["", "   ", "x".repeat(281)])("needs a short note, not %j", (note) => {
    const { id } = file();
    expect(code(() => store.refer(barangayStaff(calumpang.id), id, "city_office", note))).toBe("note_required");
  });

  it("must go to a different responder", () => {
    const { id } = file();
    expect(code(() => store.refer(barangayStaff(calumpang.id), id, "barangay", "same"))).toBe("same_responder");
  });
});

describe("lists and stats", () => {
  it("lists what a responder holds, oldest first, without duplicates", () => {
    const staff = barangayStaff(calumpang.id);
    const first = file();
    clock += 60_000;
    file({ lat: 10.73 }, "device-2");
    file({ lat: 10.72015 }, "device-3");
    clock += 60_000;
    expect(store.listHeld(staff).length).toBe(2);
    expect(store.listHeld(staff)[0].id).toBe(first.id);
    expect(store.listHeld(barangayStaff(bakhaw.id))).toEqual([]);
  });

  it("reports the median days open by category, counting open reports so far", () => {
    const staff = barangayStaff(calumpang.id);
    const a = file({ lat: 10.71 });
    clock += 2 * 86_400_000;
    store.acknowledge(staff, a.id);
    store.close(staff, a.id, "after", null);
    file({ lat: 10.74 }, "device-2");
    clock += 4 * 86_400_000;
    expect(store.stats()).toEqual([{ category: "pothole", medianDays: 3, count: 2 }]);
  });
});

describe("demo accounts", () => {
  it("finds an account by email and password", () => {
    expect(store.findAccount("city@takda.test", "takda-demo")?.responder).toBe("city_office");
    expect(store.findAccount("city@takda.test", "wrong")).toBeNull();
    expect(store.findAccount("nobody@takda.test", "takda-demo")).toBeNull();
  });
});

describe("office dashboard and activity", () => {
  it("logs an office's own steps, and a referral shows on both offices, never on a third", () => {
    const { id } = file();
    const staff = barangayStaff(calumpang.id);
    store.acknowledge(staff, id);
    clock += 60_000;
    store.refer(staff, id, "city_office", "Needs a road crew");

    expect(store.activity(staff).map((item) => item.kind)).toEqual(["referred_out", "acknowledged"]);
    expect(store.activity(city).map((item) => item.kind)).toEqual(["referred_in"]);
    expect(store.activity(barangayStaff(bakhaw.id))).toEqual([]);
    expect(store.listReferredIn(city).map((report) => report.id)).toEqual([id]);
  });

  it("counts only the office's own reports", () => {
    const { id } = file();
    file({ category: "electrical" }, "device-2");
    const staff = barangayStaff(calumpang.id);
    expect(store.officeSummary(staff)).toMatchObject({ needsAction: 1, open: 1, closedThisWeek: 0 });
    store.acknowledge(staff, id);
    store.close(staff, id, "after", null);
    expect(store.officeSummary(staff)).toMatchObject({ needsAction: 0, open: 0, closedThisWeek: 1 });
  });
});
