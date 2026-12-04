// FEATURE: demo-data | OWNER: Alexander | STATUS: built (stand-in for Supabase)
// An in-memory stand-in for the database, so every screen works before Supabase is connected.
// It follows the same rules as supabase/migrations (forward-only status, proof to close, referral
// with a note, a clock that is calculated), but it is NOT the source of truth and it resets when
// the server restarts. Replace the functions in src/lib/data with Supabase queries to go live.
import { DUPLICATE_RADIUS_METERS, distanceMeters, farFromPin } from "../rules/geo";
import { median } from "../rules/stats";
import { canMove } from "../rules/status";
import { defaultResponder } from "../rules/responder";
import {
  ReportCategory,
  type PublicReport,
  type PublicReportEvent,
  type ReportInput,
  type ReportStatus,
  type Responder,
} from "../schemas/report";

export type StaffAccount = {
  id: string;
  email: string;
  name: string;
  responder: Responder;
  barangay_id: string | null;
};
export type BoardReport = PublicReport & { barangay_name: string; confirmations: number };
export type ActivityItem = {
  id: number;
  report_id: string;
  kind: "acknowledged" | "fixed" | "referred_out" | "referred_in";
  category: PublicReport["category"];
  barangay_name: string;
  // The other responder in a referral; null for acknowledge and close.
  other: Responder | null;
  public_note: string | null;
  created_at: string;
};
export type StoreErrorCode =
  | "not_found"
  | "not_held"
  | "bad_transition"
  | "photo_required"
  | "note_required"
  | "same_responder"
  | "fixed"
  | "rate_limited";

export class StoreError extends Error {
  constructor(readonly code: StoreErrorCode) {
    super(code);
    this.name = "StoreError";
  }
}

// Sample barangays with approximate centres, for the demo only. This is not the official list.
export const BARANGAYS = [
  { id: "b1a00000-0000-4000-8000-000000000001", name: "Calumpang", lat: 10.695, lng: 122.545 },
  { id: "b1a00000-0000-4000-8000-000000000002", name: "Bakhaw", lat: 10.7155, lng: 122.54 },
  { id: "b1a00000-0000-4000-8000-000000000003", name: "Tabuc Suba", lat: 10.723, lng: 122.556 },
  { id: "b1a00000-0000-4000-8000-000000000004", name: "San Isidro", lat: 10.744, lng: 122.559 },
  { id: "b1a00000-0000-4000-8000-000000000005", name: "Hibao-an Norte", lat: 10.733, lng: 122.537 },
  { id: "b1a00000-0000-4000-8000-000000000006", name: "Lapuz Norte", lat: 10.715, lng: 122.575 },
  { id: "b1a00000-0000-4000-8000-000000000007", name: "Santa Rosa", lat: 10.733, lng: 122.548 },
  { id: "b1a00000-0000-4000-8000-000000000008", name: "Bolilao", lat: 10.742, lng: 122.542 },
] as const;

export const DEMO_PASSWORD = "takda-demo";
export const DEMO_ACCOUNTS: readonly StaffAccount[] = [
  { id: "demo-barangay", email: "barangay@takda.test", name: "Barangay Calumpang", responder: "barangay", barangay_id: BARANGAYS[0].id },
  { id: "demo-city", email: "city@takda.test", name: "City office", responder: "city_office", barangay_id: null },
  { id: "demo-electric", email: "electric@takda.test", name: "Electric utility", responder: "electric_utility", barangay_id: null },
  { id: "demo-water", email: "water@takda.test", name: "Water utility", responder: "water_utility", barangay_id: null },
];

// A demo resident. Residents are still anonymous: this sign-in only opens a page that lists the
// reports filed from this phone, and stores no name or number.
export const DEMO_RESIDENT = { id: "demo-resident", email: "resident@takda.test", name: "Resident demo" } as const;

type Row = {
  id: string;
  category: PublicReport["category"];
  note: string | null;
  lat: number;
  lng: number;
  barangay_id: string;
  responder: Responder;
  status: ReportStatus;
  created_ms: number;
  acknowledged_ms: number | null;
  fixed_ms: number | null;
  duplicate_of: string | null;
  before_photo: string | null;
  after_photo: string | null;
  // Stored at filing: the pin is far from the barangay centre (GPS drifts indoors, or the
  // resident picked the wrong barangay). Staff see a warning; the report is never held back.
  far_from_pin: boolean;
  // False when the in-app camera did not open and the resident used the file picker instead.
  photo_in_app: boolean;
  // Metres between the camera at the shutter and the pin; null when there was no usable fix.
  photo_distance_m: number | null;
  device_hash: string;
};
type EventRow = Omit<PublicReportEvent, "created_at"> & { created_ms: number };

const HOUR = 3_600_000;
const NOTE_MAX = 280;
const RATE_LIMIT = 5;

export type DemoStore = ReturnType<typeof createDemoStore>;

export function createDemoStore({ now = Date.now, seed = true }: { now?: () => number; seed?: boolean } = {}) {
  const rows = new Map<string, Row>();
  const events: EventRow[] = [];

  const barangayName = (id: string) => BARANGAYS.find((b) => b.id === id)?.name ?? "";
  const iso = (ms: number) => new Date(ms).toISOString();

  function addEvent(report_id: string, kind: EventRow["kind"], created_ms: number, extra: Partial<EventRow> = {}) {
    events.push({
      id: events.length + 1,
      report_id,
      kind,
      from_responder: null,
      to_responder: null,
      public_note: null,
      created_ms,
      ...extra,
    });
  }

  function toBoard(row: Row): BoardReport {
    const end = row.fixed_ms ?? now();
    let confirmations = 0;
    for (const other of rows.values()) if (other.duplicate_of === row.id) confirmations += 1;
    return {
      id: row.id,
      category: row.category,
      note: row.note,
      lat: row.lat,
      lng: row.lng,
      barangay_id: row.barangay_id,
      barangay_name: barangayName(row.barangay_id),
      responder: row.responder,
      status: row.status,
      created_at: iso(row.created_ms),
      acknowledged_at: row.acknowledged_ms === null ? null : iso(row.acknowledged_ms),
      fixed_at: row.fixed_ms === null ? null : iso(row.fixed_ms),
      duplicate_of: row.duplicate_of,
      before_photo: row.before_photo,
      after_photo: row.after_photo,
      far_from_pin: row.far_from_pin,
      photo_in_app: row.photo_in_app,
      photo_distance_m: row.photo_distance_m,
      // The clock is calculated on every read, never stored.
      age_seconds: Math.max(0, Math.floor((end - row.created_ms) / 1000)),
      confirmations,
    };
  }

  // Open reports first, longest waiting first; fixed reports after, most recently fixed first.
  function sortBoard(list: BoardReport[]): BoardReport[] {
    const open = list.filter((r) => r.status !== "fixed").sort((a, b) => b.age_seconds - a.age_seconds);
    const fixed = list
      .filter((r) => r.status === "fixed")
      .sort((a, b) => Date.parse(b.fixed_at ?? "") - Date.parse(a.fixed_at ?? ""));
    return [...open, ...fixed];
  }

  const roots = () => [...rows.values()].filter((row) => row.duplicate_of === null);

  const holds = (account: StaffAccount, row: Row) =>
    account.responder === row.responder && (account.responder !== "barangay" || account.barangay_id === row.barangay_id);

  function lockHeld(account: StaffAccount, id: string): Row {
    const row = rows.get(id);
    if (!row) throw new StoreError("not_found");
    if (!holds(account, row)) throw new StoreError("not_held");
    if (row.status === "fixed") throw new StoreError("fixed");
    return row;
  }

  function insert(row: Omit<Row, "id">): Row {
    const full: Row = { id: crypto.randomUUID(), ...row };
    rows.set(full.id, full);
    addEvent(full.id, "filed", full.created_ms);
    if (full.duplicate_of) addEvent(full.id, "merged", full.created_ms);
    return full;
  }

  const store = {
    listBarangays: () => BARANGAYS.map(({ id, name, lat, lng }) => ({ id, name, lat, lng })),

    listBoard({ barangayId, status }: { barangayId?: string; status?: ReportStatus }): BoardReport[] {
      const list = roots()
        .filter((row) => (barangayId ? row.barangay_id === barangayId : true))
        .filter((row) => (status ? row.status === status : true))
        .map(toBoard);
      return sortBoard(list);
    },

    // Counts for the status tabs, honouring the barangay filter but not the status filter.
    countByStatus(barangayId?: string): Record<ReportStatus, number> {
      const counts: Record<ReportStatus, number> = { received: 0, acknowledged: 0, fixed: 0 };
      for (const row of roots()) if (!barangayId || row.barangay_id === barangayId) counts[row.status] += 1;
      return counts;
    },

    listHeld(account: StaffAccount, status?: ReportStatus): BoardReport[] {
      return roots()
        .filter((row) => holds(account, row))
        .filter((row) => (status ? row.status === status : true))
        .map(toBoard)
        .sort((a, b) => (a.status === "fixed" ? 1 : 0) - (b.status === "fixed" ? 1 : 0) || b.age_seconds - a.age_seconds);
    },

    // Open reports that another responder passed to this account and that it still holds.
    listReferredIn(account: StaffAccount): BoardReport[] {
      const passedIn = new Set(
        events.filter((event) => event.kind === "referred" && event.to_responder === account.responder).map((event) => event.report_id),
      );
      return store.listHeld(account).filter((report) => report.status !== "fixed" && passedIn.has(report.id));
    },

    // The four numbers on the office dashboard. They count this office's own reports only and are
    // never compared with another office (CLAUDE.md rule 11).
    officeSummary(account: StaffAccount): { needsAction: number; open: number; closedThisWeek: number; passedOnThisWeek: number } {
      const since = now() - 7 * 24 * HOUR;
      const held = [...roots()].filter((row) => holds(account, row));
      const activity = store.activity(account, 500);
      return {
        needsAction: held.filter((row) => row.status === "received").length,
        open: held.filter((row) => row.status !== "fixed").length,
        closedThisWeek: held.filter((row) => row.fixed_ms !== null && row.fixed_ms >= since).length,
        passedOnThisWeek: activity.filter((item) => item.kind === "referred_out" && Date.parse(item.created_at) >= since).length,
      };
    },

    // This office's own history, newest first, built from the append-only events. Events do not name
    // a person, so the log names the office. The holder at the time of an event is found by replaying
    // the referrals, because a report may have moved since.
    activity(account: StaffAccount, limit = 50): ActivityItem[] {
      const items: ActivityItem[] = [];
      for (const event of events) {
        if (event.kind === "filed" || event.kind === "merged") continue;
        const row = rows.get(event.report_id);
        if (!row) continue;
        const inScope = (holder: Responder) => holder === account.responder && (holder !== "barangay" || account.barangay_id === row.barangay_id);
        const base = { id: event.id, report_id: row.id, category: row.category, barangay_name: barangayName(row.barangay_id), created_at: iso(event.created_ms) };
        if (event.kind === "referred") {
          if (event.from_responder && inScope(event.from_responder)) items.push({ ...base, kind: "referred_out", other: event.to_responder, public_note: event.public_note });
          else if (event.to_responder && inScope(event.to_responder)) items.push({ ...base, kind: "referred_in", other: event.from_responder, public_note: event.public_note });
          continue;
        }
        let holder: Responder = defaultResponder(row.category);
        for (const move of events) {
          if (move.report_id === row.id && move.kind === "referred" && move.created_ms <= event.created_ms && move.to_responder) holder = move.to_responder;
        }
        if (inScope(holder)) items.push({ ...base, kind: event.kind, other: null, public_note: null });
      }
      return items.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, limit);
    },

    getReport(id: string): BoardReport | null {
      const row = rows.get(id);
      return row ? toBoard(row) : null;
    },

    getEvents(id: string): PublicReportEvent[] {
      return events
        .filter((event) => event.report_id === id)
        .map(({ created_ms, ...event }) => ({ ...event, created_at: iso(created_ms) }));
    },

    file(
      input: ReportInput,
      deviceHash: string,
      photo: string | null,
      photoInApp = false,
      photoDistance: number | null = null,
    ): { id: string; mergedInto: string | null } {
      const since = now() - HOUR;
      const recent = [...rows.values()].filter((row) => row.device_hash === deviceHash && row.created_ms > since);
      if (recent.length >= RATE_LIMIT) throw new StoreError("rate_limited");

      const original = roots()
        .filter((row) => row.category === input.category && row.status !== "fixed")
        .filter((row) => distanceMeters(row, input) <= DUPLICATE_RADIUS_METERS)
        .sort((a, b) => a.created_ms - b.created_ms)[0];

      const centre = BARANGAYS.find((barangay) => barangay.id === input.barangayId);
      const row = insert({
        category: input.category,
        note: input.note && input.note.length > 0 ? input.note : null,
        lat: input.lat,
        lng: input.lng,
        barangay_id: input.barangayId,
        responder: defaultResponder(input.category),
        status: "received",
        created_ms: now(),
        acknowledged_ms: null,
        fixed_ms: null,
        duplicate_of: original ? original.id : null,
        before_photo: photo,
        after_photo: null,
        far_from_pin: centre ? farFromPin(input, centre) : false,
        photo_in_app: photoInApp,
        photo_distance_m: photoDistance,
        device_hash: deviceHash,
      });
      return { id: row.id, mergedInto: original ? original.id : null };
    },

    acknowledge(account: StaffAccount, id: string): void {
      const row = lockHeld(account, id);
      if (!canMove(row.status, "acknowledged")) throw new StoreError("bad_transition");
      row.status = "acknowledged";
      row.acknowledged_ms = now();
      addEvent(id, "acknowledged", row.acknowledged_ms);
    },

    close(account: StaffAccount, id: string, afterPhoto: string, beforePhoto: string | null): void {
      const row = lockHeld(account, id);
      if (!canMove(row.status, "fixed")) throw new StoreError("bad_transition");
      // Proof to close: both photos. A before photo that the resident gave is never replaced.
      const before = row.before_photo ?? beforePhoto;
      if (!afterPhoto || !before) throw new StoreError("photo_required");
      row.before_photo = before;
      row.after_photo = afterPhoto;
      row.status = "fixed";
      row.fixed_ms = now();
      addEvent(id, "fixed", row.fixed_ms);
    },

    refer(account: StaffAccount, id: string, to: Responder, note: string): void {
      const row = lockHeld(account, id);
      const trimmed = note.trim();
      if (trimmed.length === 0 || trimmed.length > NOTE_MAX) throw new StoreError("note_required");
      if (row.responder === to) throw new StoreError("same_responder");
      // Only the holder changes. Status and created_ms stay, so the clock never resets.
      addEvent(id, "referred", now(), { from_responder: row.responder, to_responder: to, public_note: trimmed });
      row.responder = to;
    },

    // Median days open by category. Fixed reports count filing to fixed; open ones count so far.
    stats(): { category: PublicReport["category"]; medianDays: number; count: number }[] {
      const result: { category: PublicReport["category"]; medianDays: number; count: number }[] = [];
      for (const category of ReportCategory.options) {
        const days = roots()
          .filter((row) => row.category === category)
          .map((row) => ((row.fixed_ms ?? now()) - row.created_ms) / 86_400_000);
        const middle = median(days);
        if (middle !== null) result.push({ category, medianDays: Math.round(middle * 10) / 10, count: days.length });
      }
      return result;
    },

    // Reports filed from one phone, each shown once as the open report it joined.
    listByDevice(deviceHash: string): BoardReport[] {
      const ids = new Set<string>();
      for (const row of rows.values()) if (row.device_hash === deviceHash) ids.add(row.duplicate_of ?? row.id);
      return sortBoard([...ids].flatMap((id) => (rows.has(id) ? [toBoard(rows.get(id) as Row)] : [])));
    },

    findResident(email: string, password: string): boolean {
      return password === DEMO_PASSWORD && email.trim().toLowerCase() === DEMO_RESIDENT.email;
    },

    findAccount(email: string, password: string): StaffAccount | null {
      if (password !== DEMO_PASSWORD) return null;
      return DEMO_ACCOUNTS.find((account) => account.email === email.trim().toLowerCase()) ?? null;
    },

    getAccount: (id: string) => DEMO_ACCOUNTS.find((account) => account.id === id) ?? null,
  };

  if (seed) seedDemoReports(rows, events, now);
  return store;
}

// A plain placeholder picture, so the proof screens have something to show in the demo.
export function samplePhoto(label: string, tone: string): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="${tone}"/>` +
    `<rect x="0" y="320" width="640" height="160" fill="#12312B" opacity="0.18"/>` +
    `<text x="320" y="230" font-family="sans-serif" font-size="34" text-anchor="middle" fill="#12312B">${label}</text>` +
    `<text x="320" y="272" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#12312B">Sample photo (demo)</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

type Seed = {
  category: PublicReport["category"];
  barangay: number;
  hoursAgo: number;
  note?: string;
  ackAfterHours?: number;
  fixedAfterHours?: number;
  confirmations?: number;
  referTo?: { to: Responder; note: string };
  farPin?: boolean;
  filePicker?: boolean;
  photoDistance?: number;
};

const SEEDS: Seed[] = [
  { category: "pothole", barangay: 0, hoursAgo: 52, ackAfterHours: 20, confirmations: 3, note: "Deep hole near the corner store. Motorbikes swerve around it." },
  // The camera was well away from the pin, so staff see the photo-location warning in the demo.
  { category: "streetlight", barangay: 0, hoursAgo: 8, photoDistance: 640 },
  { category: "garbage", barangay: 0, hoursAgo: 30, note: "Bags piled on the sidewalk since Sunday." },
  { category: "pothole", barangay: 0, hoursAgo: 400, ackAfterHours: 30, fixedAfterHours: 150 },
  { category: "water", barangay: 0, hoursAgo: 300, ackAfterHours: 10, fixedAfterHours: 60 },
  { category: "drainage", barangay: 1, hoursAgo: 75, ackAfterHours: 24, note: "Water stays on the street after rain." },
  // Filed with the file picker because the in-app camera did not open: staff see the warning.
  { category: "electrical", barangay: 1, hoursAgo: 3, note: "Wire hanging low over the road.", filePicker: true },
  { category: "water", barangay: 2, hoursAgo: 26, ackAfterHours: 4, note: "Pipe leaking at the roadside." },
  { category: "pothole", barangay: 2, hoursAgo: 200, ackAfterHours: 24, fixedAfterHours: 120 },
  { category: "garbage", barangay: 3, hoursAgo: 160, ackAfterHours: 12, fixedAfterHours: 40 },
  { category: "streetlight", barangay: 4, hoursAgo: 96 },
  { category: "electrical", barangay: 4, hoursAgo: 18, ackAfterHours: 6 },
  { category: "drainage", barangay: 5, hoursAgo: 14 },
  {
    category: "garbage",
    barangay: 5,
    hoursAgo: 60,
    note: "Dumped building debris on the corner.",
    // Pin well outside the barangay centre, so staff see the location warning in the demo.
    farPin: true,
    referTo: { to: "city_office", note: "Debris is too large for the barangay trucks." },
  },
  { category: "pothole", barangay: 6, hoursAgo: 5 },
  { category: "drainage", barangay: 6, hoursAgo: 90, ackAfterHours: 20, fixedAfterHours: 50 },
  { category: "other", barangay: 7, hoursAgo: 40, ackAfterHours: 16, note: "Fallen tree branch partly blocking the lane." },
];

function seedDemoReports(rows: Map<string, Row>, events: EventRow[], now: () => number): void {
  const base = now();
  const addEvent = (report_id: string, kind: EventRow["kind"], created_ms: number, extra: Partial<EventRow> = {}) =>
    events.push({ id: events.length + 1, report_id, kind, from_responder: null, to_responder: null, public_note: null, created_ms, ...extra });

  SEEDS.forEach((seed, index) => {
    const centre = BARANGAYS[seed.barangay];
    // Small steady offsets keep the pins apart without random numbers.
    const lat = centre.lat + ((index % 5) - 2) * 0.0011;
    const lng = centre.lng + ((index % 3) - 1) * 0.0013;
    const created = base - seed.hoursAgo * HOUR;
    const fixed = seed.fixedAfterHours !== undefined;
    const row: Row = {
      id: crypto.randomUUID(),
      category: seed.category,
      note: seed.note ?? null,
      lat,
      lng,
      barangay_id: centre.id,
      responder: defaultResponder(seed.category),
      status: fixed ? "fixed" : seed.ackAfterHours !== undefined ? "acknowledged" : "received",
      created_ms: created,
      acknowledged_ms: seed.ackAfterHours !== undefined ? created + seed.ackAfterHours * HOUR : null,
      fixed_ms: fixed ? created + (seed.fixedAfterHours ?? 0) * HOUR : null,
      duplicate_of: null,
      before_photo: samplePhoto(seed.category, "#D8E0D3"),
      after_photo: fixed ? samplePhoto(`${seed.category}, fixed`, "#CFE3D6") : null,
      far_from_pin: seed.farPin ?? farFromPin({ lat, lng }, centre),
      photo_in_app: seed.filePicker !== true,
      // Camera fixes a few metres apart; a picked file has no location from the camera at all.
      photo_distance_m: seed.filePicker === true ? null : (seed.photoDistance ?? ((index % 4) + 1) * 7),
      device_hash: `seed-${index}`,
    };
    rows.set(row.id, row);
    addEvent(row.id, "filed", created);
    if (seed.referTo) {
      addEvent(row.id, "referred", created + 2 * HOUR, {
        from_responder: row.responder,
        to_responder: seed.referTo.to,
        public_note: seed.referTo.note,
      });
      row.responder = seed.referTo.to;
    }
    if (row.acknowledged_ms !== null) addEvent(row.id, "acknowledged", row.acknowledged_ms);
    if (row.fixed_ms !== null) addEvent(row.id, "fixed", row.fixed_ms);

    for (let i = 0; i < (seed.confirmations ?? 0); i++) {
      const dupCreated = created + (i + 1) * 2 * HOUR;
      const dup: Row = { ...row, id: crypto.randomUUID(), duplicate_of: row.id, created_ms: dupCreated, device_hash: `seed-${index}-${i}`, status: "received", acknowledged_ms: null, fixed_ms: null, after_photo: null };
      rows.set(dup.id, dup);
      addEvent(dup.id, "filed", dupCreated);
      addEvent(dup.id, "merged", dupCreated);
    }
  });
}

declare global {
  var __takdaDemoStoreV5: DemoStore | undefined;
}

// One store per server process. globalThis keeps it across hot reloads in development.
// Bump the V number when the store's functions change shape, or a running dev server keeps
// serving the old object and the new code calls methods that return the old data.
export function getDemoStore(): DemoStore {
  globalThis.__takdaDemoStoreV5 ??= createDemoStore();
  return globalThis.__takdaDemoStoreV5;
}
