// Seeds the Takda database with the demo staff logins and sample reports. The barangays themselves
// come from the boundary migration.
// Run once on an empty project: npm run seed. It uses the secret key from .env.local, so it only
// ever runs on a developer machine. It refuses to run when reports already exist, because the
// events table is append-only and cannot be cleared through the API.
// For a pilot: npm run seed -- --bucket-only makes the photo buckets and nothing else, so the
// database never holds the demo logins (their password is public) or sample reports.
import { createClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !secret) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.");
  process.exit(1);
}
const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

const BUCKET = "report-photos";
const PASSWORD = "takda-demo"; // public on purpose, for judges (see src/lib/auth/demoAccounts.ts)
const HOUR = 3_600_000;

// The barangays that get sample reports. SEEDS refers to them by position.
const NAMES = ["Calumpang", "Bakhaw", "Tabuc Suba (Jaro)", "San Isidro (Jaro)", "Hibao-an Norte", "Lapuz Norte", "Santa Rosa", "Bolilao"];

const SEEDS = [
  { category: "pothole", barangay: 0, hoursAgo: 52, ackAfterHours: 20, confirmations: 3, note: "Deep hole near the corner store. Motorbikes swerve around it." },
  { category: "streetlight", barangay: 0, hoursAgo: 8, photoDistance: 640 },
  { category: "garbage", barangay: 0, hoursAgo: 30, note: "Bags piled on the sidewalk since Sunday." },
  { category: "pothole", barangay: 0, hoursAgo: 400, ackAfterHours: 30, fixedAfterHours: 150 },
  { category: "water", barangay: 0, hoursAgo: 300, ackAfterHours: 10, fixedAfterHours: 60 },
  { category: "drainage", barangay: 1, hoursAgo: 75, ackAfterHours: 24, note: "Water stays on the street after rain." },
  { category: "electrical", barangay: 1, hoursAgo: 3, note: "Wire hanging low over the road." },
  { category: "water", barangay: 2, hoursAgo: 26, ackAfterHours: 4, note: "Pipe leaking at the roadside." },
  { category: "pothole", barangay: 2, hoursAgo: 200, ackAfterHours: 24, fixedAfterHours: 120 },
  { category: "garbage", barangay: 3, hoursAgo: 160, ackAfterHours: 12, fixedAfterHours: 40 },
  { category: "streetlight", barangay: 4, hoursAgo: 96 },
  { category: "electrical", barangay: 4, hoursAgo: 18, ackAfterHours: 6 },
  { category: "drainage", barangay: 5, hoursAgo: 14 },
  { category: "garbage", barangay: 5, hoursAgo: 60, note: "Dumped building debris on the corner." },
  { category: "pothole", barangay: 6, hoursAgo: 5 },
  { category: "drainage", barangay: 6, hoursAgo: 90, ackAfterHours: 20, fixedAfterHours: 50 },
  { category: "other", barangay: 7, hoursAgo: 40, ackAfterHours: 16, note: "Fallen tree branch partly blocking the lane." },
  { category: "garbage", barangay: 1, hoursAgo: 12 },
];

function fail(step, error) {
  console.error(`${step}: ${error.message}`);
  process.exit(1);
}

const bucketOnly = process.argv.includes("--bucket-only");

const existing = await admin.from("reports").select("id", { count: "exact", head: true });
if (existing.error) fail("Could not read reports (is the schema applied? run npx supabase db push --remote --yes)", existing.error);
if (!bucketOnly && (existing.count ?? 0) > 0) {
  console.error("Reports already exist. The seed only runs on an empty database.");
  process.exit(1);
}

// Storage bucket: public read, only the server writes.
// The second bucket holds photos of hidden and withdrawn reports and is private.
const buckets = await admin.storage.listBuckets();
if (buckets.error) fail("Could not list buckets", buckets.error);
for (const [name, isPublic] of [[BUCKET, true], ["hidden-photos", false]]) {
  if (buckets.data.some((b) => b.name === name)) continue;
  const made = await admin.storage.createBucket(name, { public: isPublic, fileSizeLimit: 2 * 1024 * 1024, allowedMimeTypes: ["image/jpeg"] });
  if (made.error) fail(`Could not create the ${name} bucket`, made.error);
}
if (bucketOnly) {
  console.log(`The photo buckets are ready. No logins or reports were added.`);
  process.exit(0);
}
for (const name of ["before", "after"]) {
  const bytes = await readFile(new URL(`./sample-photos/${name}.jpg`, import.meta.url));
  const up = await admin.storage.from(BUCKET).upload(`seed/${name}.jpg`, bytes, { contentType: "image/jpeg", upsert: true });
  if (up.error) fail(`Could not upload ${name}.jpg`, up.error);
}

const found = await admin.from("barangays").select("id, name, lat, lng").in("name", NAMES);
if (found.error) fail("Could not read barangays", found.error);
// Bito-on and Dungon B get a login but no sample reports, so they are looked up apart from NAMES.
const bito = await admin.from("barangays").select("id").eq("name", "Bito-on").single();
if (bito.error) fail("Could not find Bito-on", bito.error);
const dungonB = await admin.from("barangays").select("id").eq("name", "Dungon B").single();
if (dungonB.error) fail("Could not find Dungon B", dungonB.error);
const BARANGAYS = NAMES.map((name) => {
  const row = found.data.find((b) => b.name === name);
  if (!row || row.lat === null) fail("Barangays are missing", new Error(`${name}: apply the migrations first`));
  return row;
});
// Two barangay logins, so judges can see that one cannot act on the other's reports.
const STAFF = [
  { email: "barangay@takda.test", responder: "barangay", barangay_id: BARANGAYS[0].id },
  { email: "barangay2@takda.test", responder: "barangay", barangay_id: BARANGAYS[1].id },
  { email: "barangay3@takda.test", responder: "barangay", barangay_id: bito.data.id },
  { email: "barangay4@takda.test", responder: "barangay", barangay_id: dungonB.data.id },
  { email: "city@takda.test", responder: "city_office", barangay_id: null },
  { email: "electric@takda.test", responder: "electric_utility", barangay_id: null },
  { email: "water@takda.test", responder: "water_utility", barangay_id: null },
];

// Staff logins. A login that already exists is reused, so the script can be re-run.
const listed = await admin.auth.admin.listUsers({ perPage: 200 });
if (listed.error) fail("Could not list users", listed.error);
for (const person of STAFF) {
  let user = listed.data.users.find((u) => u.email === person.email);
  if (!user) {
    const made = await admin.auth.admin.createUser({ email: person.email, password: PASSWORD, email_confirm: true });
    if (made.error) fail(`Could not create ${person.email}`, made.error);
    user = made.data.user;
  }
  const profile = await admin.from("profiles").upsert({ id: user.id, responder: person.responder, barangay_id: person.barangay_id }, { onConflict: "id" });
  if (profile.error) fail(`Could not write the profile for ${person.email}`, profile.error);
}

// Reports. Past timestamps are allowed on insert; the database writes the matching events.
const now = Date.now();
let count = 0;
for (const [index, seed] of SEEDS.entries()) {
  const centre = BARANGAYS[seed.barangay];
  // Small steady offsets keep the pins apart (over 30 m) without random numbers, and small enough
  // to stay inside the barangay.
  const lat = centre.lat + ((index % 5) - 2) * 0.0004;
  const lng = centre.lng + ((index % 3) - 1) * 0.0004;
  const created = now - seed.hoursAgo * HOUR;
  const acknowledged = seed.ackAfterHours === undefined ? null : created + seed.ackAfterHours * HOUR;
  const fixed = seed.fixedAfterHours === undefined ? null : created + seed.fixedAfterHours * HOUR;
  const row = {
    category: seed.category,
    note: seed.note ?? null,
    location: `SRID=4326;POINT(${lng} ${lat})`,
    barangay_id: centre.id,
    status: fixed ? "fixed" : acknowledged ? "acknowledged" : "received",
    created_at: new Date(created).toISOString(),
    acknowledged_at: acknowledged === null ? null : new Date(acknowledged).toISOString(),
    fixed_at: fixed === null ? null : new Date(fixed).toISOString(),
    before_photo: "seed/before.jpg",
    after_photo: fixed ? "seed/after.jpg" : null,
    photo_in_app: true,
    photo_distance_m: seed.photoDistance ?? ((index % 4) + 1) * 7,
    device_hash: `seed-${index}`,
  };
  const inserted = await admin.from("reports").insert(row).select("id").single();
  if (inserted.error) fail(`Could not insert sample report ${index}`, inserted.error);
  count += 1;

  // Confirmations: new reports on the same spot, merged by the database trigger.
  for (let i = 0; i < (seed.confirmations ?? 0); i++) {
    const dup = await admin.from("reports").insert({
      category: seed.category,
      location: row.location,
      barangay_id: centre.id,
      before_photo: "seed/before.jpg",
      photo_in_app: true,
      photo_distance_m: 12,
      device_hash: `seed-${index}-${i}`,
    });
    if (dup.error) fail(`Could not insert confirmation ${i} of report ${index}`, dup.error);
  }
}

console.log(`Seeded ${STAFF.length} staff logins and ${count} reports.`);
