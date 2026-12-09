# Takda build guide

The step-by-step plan for finishing Takda, split into sprints from Dec 3 to Demo Day on Dec 12. Every step names an owner, a branch, the files to touch, and how we know it is done.

This file is `BUILD-GUIDE.md` at the root of the repo. When you start a step, tell Claude Code: *"Do step S1.3 from BUILD-GUIDE.md. Read CLAUDE.md and supabase/migrations first."*

> **The one thing to remember:** the screens and the database rules are both built, but they are not connected. The app still runs on an in-memory demo store. Sprint 1 connects them. Nothing else matters until that works on the live URL.

---

## Contents

1. [Where we are](#where-we-are-dec-4-night)
2. [Sprints at a glance](#sprints-at-a-glance)
3. [Who does what](#who-does-what)
4. [Decisions this guide makes](#decisions-this-guide-makes)
5. [How we work](#how-we-work)
6. [Sprint 0: Unblock (Dec 3 to Dec 4 noon)](#sprint-0-unblock)
7. [Sprint 1: Connect the real backend (Dec 4 to Dec 5)](#sprint-1-connect-the-real-backend)
8. [Sprint 2: Should-ship features and freeze (Dec 6 to Dec 7)](#sprint-2-should-ship-features-and-freeze)
9. [Sprint 3: Harden and submit (Dec 8 to Dec 9)](#sprint-3-harden-and-submit)
10. [Sprint 4: Demo (Dec 10 to Dec 12)](#sprint-4-demo)
11. [Cut order](#cut-order)
12. [Appendix: code starting points](#appendix-code-starting-points)

---

## Where we are (Dec 4, night)

Checked against `main` at commit `83bb1d1` (PR #14).

| Area | State | Where |
| :--- | :--- | :--- |
| Database rules: statuses, proof to close, clock, referral, event log, location columns | Built and tested. No sign in the repo that any migration is applied to Supabase | `supabase/migrations/` (3 files), `tests/db/` |
| Screens: landing, sign-in, board, report form, detail, stats, office dashboard, activity log, resident page | Built, running on **demo data** | `src/app/`, `src/components/` |
| Demo store and demo sign-in | Stand-ins. **Must not reach production** (cookie sign-in is not secure, memory is not shared between servers) | `src/lib/demo/` |
| Supabase clients, report insert, photo upload, data layer | Skeletons that throw "Not built yet" | `src/lib/supabase/`, `src/lib/data/`, `src/lib/reports/fileReport.ts`, `src/lib/photos/uploadPhoto.ts` |
| Duplicates and spam limit | Demo store only. No database version | `supabase/drafts/` |
| In-app camera and location check | Built on demo data (PR #13). Not tried on a real phone | `src/components/PhotoField.tsx`, `src/lib/rules/geo.ts` |
| Reused-photo detection | Not built | |
| Hiligaynon | **Cut (D9).** Removed from the code; the app is English only | `src/lib/i18n/dictionary.ts` |
| Offline queue, AI | Skeletons | `src/lib/offline/`, `src/lib/ai/` |
| Live URL | **takda.vercel.app is taken** by an unrelated app. New name not recorded in the repo | |

Checks on Dec 4: typecheck, lint, 183 tests and build pass.

**Open on the night of Dec 4:** S0.1 (URL), S0.2 (D1 to D9, not recorded in the repo), S0.3 (Supabase project, nothing in the repo shows it), S0.5 (barangay list and seed data not in the repo), all of Sprint 1, and whether to keep the resident sign-in (`CLAUDE.md` lists citizen accounts under "Do not build").

---

## Sprints at a glance

| Sprint | Dates (PH time) | Goal | Exit check (all must be true) |
| :--- | :--- | :--- | :--- |
| **0. Unblock** | Dec 3 night to Dec 4 noon | Pick the URL, agree on decisions, start parallel work | URL chosen and free; decisions D1 to D9 agreed in the team chat |
| **1. Connect** | Dec 4 to Dec 5 | All must-ship features run on Supabase at the live URL | A report filed on a phone shows on another device's board; staff acknowledge and close it with a photo; a second report within 30 m merges; a sixth report in an hour is refused. All on the live URL. |
| **2. Should-ship and freeze** | Dec 6 to Dec 7 | Live board updates, photo checks, AI decision, poster | Board updates in about 2 s; each should-ship feature is either done or written down as cut. **Feature freeze at 11:59 PM Dec 7.** Poster submitted. |
| **3. Harden and submit** | Dec 8 to Dec 9 | Fix bugs, final seed, README, submit Milestone 3 | Bug bash 2 has no open blockers; README matches the build; M3 submitted Dec 9 |
| **4. Demo** | Dec 10 to Dec 12 | Rehearse and present | Three timed rehearsals; backup video; production data reset the night before |

Official deadlines: M1 Dec 4, poster Dec 8, final build Dec 10, all 11:59 PM. We aim one day early for each.

---

## Who does what

| Sprint | Theodore (PM) | Alexander (Lead Dev) | Nizon (Dev) | Deghne (Design) | Herminio (QA, UX) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 0 | URL and decisions, M1 fix | Supabase project, repo docs | Read the data layer plan, set up locally | Poster sketches | Barangay list, seed scenarios |
| 1 | Daily check-in, unblock | Clients, auth, migration 2, report filing, seed, deploy | Swap every screen to the data layer, staff actions | Poster draft, in-app camera screen design | Seed data, test the live URL on a phone |
| 2 | AI go/no-go, freeze, poster submit | Live board, reused-photo hash, AI if go | In-app camera, location check UI, AI display if go | Final poster, pitch visuals start | Bug bash 1, poster review |
| 3 | README, pitch, submit M3 | Fixes, final deploy, production seed | Fixes, polish | Pitch slides | Bug bash 2, demo reports ready |
| 4 | Run sheet, rehearsals | Reset data, standby | Standby, rehearse | Rehearse | Backup video, timer |

If you are blocked for more than half a day, tell Theodore. He can move a step to someone else. Nizon pairs with Alexander on S1.4 so both can explain the data layer at Demo Day.

---

## Decisions this guide makes

Theodore can overrule any of these in the team chat. Until he does, build to them.

| # | Decision | Why |
| :--- | :--- | :--- |
| **D1** | **Who talks to the database.** The public pages read views with the anon key. The server files reports with the service role key. Staff act through the database functions (`acknowledge_report`, `close_report`, `refer_report`) with their own login. | This is how the migration is designed. The `reports` table has no access rules for anyone, so the only ways in are the views (read), the service role (insert) and the functions (staff). |
| **D2** | **Duplicates and the spam limit live in the database**, as triggers in a new migration. | Two requests at the same moment cannot both slip past a database lock. App code cannot promise that. |
| **D3** | **Photos go to Supabase Storage** in a public bucket `report-photos`. Only the server uploads. The database stores the file path. | Proof photos are public by design. Base64 photos inside table rows would make the board download megabytes. |
| **D4** | **Live board:** keep the 60-second refresh as a backup, and add a database broadcast that only sends a report id (Sprint 2). | The public cannot read the `reports` table, so the usual Realtime table feed sends nothing. Sending just an id keeps hidden columns inside the database. |
| **D5** | **Camera only for residents.** A resident's photo must be taken live: the in-page camera opens, and the resident captures directly. If the in-page camera cannot start, the phone's camera app opens through a `capture` input, which also captures directly. There is **no file picker and no gallery** for residents, so nobody can upload an old, wrong or AI-edited picture. A device with no usable camera cannot file a report, and the form says so plainly. Staff closing a report may still pick a file (open question: Theodore decides whether staff are camera-only too). (Updated Dec 5.) | False reports are the main risk to trust in the board. A live capture, with the location check, makes a fake photo much harder. It cannot stop someone photographing a screen, so the location check and the reused-photo hash stay as extra warnings. |
| **D9** | **Hiligaynon is cut.** The language toggle is removed and the app ships in English only. Say so in the README. (Theodore, Dec 5.) | A correct translation needs fixed, checked wording for every label, and nobody has supplied it. Guessing would put wrong words in front of residents. |
| **D6** | **Offline queue is cut.** | The clock should start when the server receives a report, and there is no time to design that well. Say so in the README. |
| **D7** | **CANCELLED: the team dropped AI integration.** Original rule: AI is go only if Sprint 1's exit check passed by Dec 5 night **and** the live board (S2.1) works by Dec 6 noon. If go, only category suggestions ship. The stats summary is cut either way. | AI is a should-ship. A broken must-ship feature costs more points than a missing AI feature. |
| **D8** | **Delete the demo store and demo sign-in** once every screen uses Supabase (end of Sprint 1). Seed data comes from a script instead. | It must not reach production, and two sources of data cause bugs nobody can explain on stage. |

---

## How we work

- **One branch per step**, named in the step (`feat/...`, `fix/...`). Open a pull request into `main`. Alexander reviews, Theodore reviews Alexander's.
- **Done means:** `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass, and you checked the screen at 360 px wide.
- **CI rejects commits that credit Claude.** Turn off the co-author line in Claude Code's settings before you commit, or CI fails your pull request.
- **Migrations:** never edit `20261201000000_schema.sql`. Add a new file. Tell Alexander before running `npx supabase db push`.
- **Secrets:** `.env.local` only. Never in a `NEXT_PUBLIC_` variable unless it is the URL or the anon key.
- **Keep the maps honest:** when you build a skeleton file, change its `STATUS:` header and update `docs/FEATURES.md`. `npm test` fails if a tagged file is missing from that page.
- **Write two lines in `DEVLOG.md`** each day you work: built, broke, decided.
- **You must be able to explain your module at Demo Day.** If Claude Code wrote something you cannot explain, ask it to walk you through it before you merge.

---

## Sprint 0: Unblock

**Dec 3 night to Dec 4 noon.** Small steps that stop everyone else from waiting.

### S0.1 Pick the live URL and fix the M1 PDF
**Owner:** Theodore, with Alexander · **Due:** Dec 4, 10 AM

1. `takda.vercel.app` belongs to another project. Pick a name that still starts with the app name, for example `takda-iloilo` (it looked free on Dec 3). Alexander claims it in Vercel by naming the project.
2. Replace `takda.vercel.app` everywhere: `CLAUDE.md`, `README.md`, this guide, the command center.
3. In the Project Description, replace the URL and delete the line "Open: name the model and provider…". Resubmit before **Dec 4, 11:59 PM** if the form allows it. If it does not, explain the URL change in the M3 form.

**Done when:** the new URL is claimed in Vercel and the resubmission is sent, or we know it is not allowed.

### S0.2 Agree on decisions D1 to D9
**Owner:** Theodore · **Due:** Dec 4, 10 AM

Post the [decision table](#decisions-this-guide-makes) in the team chat. Change any row you disagree with here before Sprint 1 starts.

### S0.3 Create the Supabase project
**Owner:** Alexander · **Branch:** none · **Due:** Dec 4, noon

1. Create a Supabase project (region: Singapore, closest to Iloilo).
2. Run `npx supabase link --project-ref <ref>` and `npx supabase db push` to apply the existing migration.
3. Put the URL, anon key, service role key and a new long random `DEVICE_HASH_SALT` in `.env.local`. Share them with Nizon privately, never in the repo or the group chat.

**Done when:** the tables exist in the Supabase dashboard, and `select * from public_reports` runs in the SQL editor and returns no rows.

### S0.4 Bring the repo docs in line
**Owner:** Alexander · **Branch:** `docs/build-guide` · **Due:** Dec 4, noon

**Status (Dec 4):** the guide is on `main` at the root, and `CLAUDE.md` has the photo rules. `docs/FEATURES.md` (step 3) is still to fix.

1. Add this guide to the repo.
2. Add the photo rules to `CLAUDE.md` under domain rules: camera-only photos for residents (D5: no file picker, no gallery), location check warns and never blocks, reused-photo hash, no AI image detector.
3. Fix `docs/FEATURES.md`: many screens marked "Skeleton" are built on demo data.

### S0.5 Start the work that does not need code
**Due:** Dec 4

- **Herminio:** write the official names of 8 to 12 Iloilo City barangays with approximate centre coordinates, and 20 or more believable seed reports (category, barangay, note, how many hours ago, status). Include three old Acknowledged reports for the live close. Hand to Alexander by **Dec 5, noon**.
- **Deghne:** three poster sketches. Pick one with Theodore by Dec 4 night. Poster rules: 1080 × 1920 or larger, made by the team, no AI-generated art, no brand logos, no political content.
- **Nizon:** run the app locally, read `src/lib/demo/store.ts` and the [data layer plan](#s14-swap-every-screen-to-the-data-layer). Come to S1.4 knowing which screen calls which store function.

### Sprint 0 exit check
- [ ] New URL claimed. M1 resubmitted, or we know we cannot
- [ ] D1 to D9 agreed
- [ ] Migration applied to Supabase

---

## Sprint 1: Connect the real backend

**Dec 4 to Dec 5.** Replace the demo store with Supabase, screen by screen, then deploy. This is the sprint that decides whether we have a working product on Demo Day.

The order matters: S1.1 and S1.2 unlock everything else. S1.3 and S1.4 can run in parallel.

### S1.1 Supabase clients and staff login
**Owner:** Alexander · **Branch:** `feat/supabase-auth` · **Due:** Dec 4 night

1. `npm install @supabase/supabase-js @supabase/ssr`
2. Write three clients in `src/lib/supabase/server.ts` ([code A1](#a1-supabase-clients)):
   - `createSessionClient()` acts as the signed-in staff member, so the database functions see `auth.uid()`.
   - `createPublicClient()` reads the public views anonymously.
   - `createAdminClient()` uses the service role. Only the report insert, photo upload and seed script use it.
3. `src/lib/supabase/browser.ts`: the browser client, for the live board later.
4. Add `src/proxy.ts` ([code A2](#a2-session-refresh-in-proxyts)). In Next.js 16 this is the new name for middleware. It refreshes the staff session on `/staff` pages.
5. Replace `getStaff`, `requireStaff`, `signInStaff` and `signOutStaff` with Supabase versions in a new `src/lib/auth/staff.ts`. `getStaff` reads the user, then their row in `profiles` (responder and barangay). A login without a `profiles` row is not staff.
6. Point the `login` action in `src/app/(staff)/staff/actions.ts` at `supabase.auth.signInWithPassword`. The form is `src/components/LoginForm.tsx` on `/signin`.
7. The sign-in page also offers a demo resident account (`/me`). Theodore decides whether it stays before this step is built. If it goes, remove `/me`, `requireResident` and the resident button. If it stays, it must not become a stored citizen account.
8. `SiteShell.tsx` calls `getRole()` on every page. Replace it with the Supabase version.

**Done when:** a staff account created in the Supabase dashboard (with a `profiles` row) can sign in and out. An account without a profile is turned away.

**Why:** the database functions check `auth.uid()` against `profiles`. Without a real login, every staff action is refused by design.

### S1.2 Migration 2: duplicates, spam limit, board and stats views
**Owner:** Alexander · **Branch:** `feat/board-rules` · **Due:** Dec 4 night

1. Add `supabase/migrations/20261205000000_board_rules.sql` ([code A3](#a3-migration-2-board-rules)). Do not use `20261204000000`: the photo location migration already has it.
   - Trigger `reports_a_rate_limit`: refuses a sixth report from one device within an hour. An advisory lock makes two requests from the same device wait for each other.
   - Trigger `reports_b_merge_duplicate`: sets `duplicate_of` to the oldest open report of the same category within 30 m.
   - View `public_board`: original reports only, with the barangay name and a confirmation count, without photos (keeps the board small).
   - View `public_category_stats`: median days open by category, worked out in SQL.
2. Add `tests/db/boardRules.test.ts` following `status.test.ts`: five reports pass and the sixth fails, a report 20 m away merges, one 50 m away does not, a fixed report never collects duplicates.
3. Fix two existing tests that the new rules change. (Checked on Dec 3, before the two location migrations: with only these two changes, all database tests passed. Run them again.)
   - `tests/db/fixtures.ts`: every fixture report uses device `'hash'`, so the sixth one in a test now hits the spam limit. Pass `randomUUID()` as the device hash instead.
   - `tests/db/clock.test.ts`, "returns event history…": its reports share one spot and category, so the new report now merges and also gets a `merged` event. Give that report its own location, or expect `["filed", "merged"]`.
4. Move the drafts' notes into the migration's comments and delete `supabase/drafts/duplicates.sql` and `spam_limit.sql`.
5. `npx supabase db push`.

**Done when:** `npm test` passes locally and the migration is applied.

**Why the trigger names start with a and b:** Postgres runs triggers of the same kind in name order. The spam check should run before the duplicate search, and both before `reports_default_responder`.

### S1.3 Filing a report and uploading photos
**Owner:** Alexander · **Branch:** `feat/file-report` · **Due:** Dec 5, noon

1. Create the `report-photos` bucket from the seed script (S1.6), or once by hand in the dashboard: public, 2 MB limit, JPEG only.
2. `src/lib/photos/uploadPhoto.ts`: turn the JPEG data URL into bytes, upload as `<uuid>.jpg` with the admin client, return the path.
3. `src/lib/reports/fileReport.ts`: insert with the admin client, including `far_from_pin`, `photo_in_app` and `photo_distance_m`. Write the pin as `SRID=4326;POINT(lng lat)` (**longitude first**). Return `{ id, mergedInto }` from the row the trigger saved: `mergedInto` is `duplicate_of`.
4. If the database says `rate_limited`, throw the same `StoreError("rate_limited")` the form already understands.
5. `src/app/(public)/report/actions.ts`: replace `getDemoStore().file(...)` with upload then `fileReport`. Keep `currentDeviceHash` (move it from `src/lib/demo/session.ts` to `src/lib/reports/device.ts`, since it is not demo code).
6. Helper `photoUrl(path)` in `src/lib/photos/photoUrl.ts` that returns the bucket's public URL. Every screen that shows a photo uses it.

**Done when:** a report filed locally appears in the `reports` table with a photo path, the photo opens in the browser, and a sixth report in an hour shows the friendly rate-limit message.

### S1.4 Swap every screen to the data layer
**Owner:** Nizon, paired with Alexander · **Branch:** `feat/data-layer` · **Due:** Dec 5, 3 PM

Each screen calls `getDemoStore()` today. Write the same functions against Supabase in `src/lib/data/`, then change one import per screen. Parse every result with Zod: a renamed column then fails loudly instead of showing blank rows ([code A4](#a4-a-data-layer-function)).

| Screen file | Demo call | New function | Reads |
| :--- | :--- | :--- | :--- |
| `(landing)/page.tsx` | `countByStatus`, `listBoard` | `countByStatus`, `listBoard` in `publicReports.ts` | `public_board` |
| `(public)/board/page.tsx` | `listBoard`, `countByStatus`, `listBarangays` | `listBoard`, `countByStatus`, `listBarangays` in `publicReports.ts` | `public_board`, `barangays` |
| `(public)/report/page.tsx` | `listBarangays` | `listBarangays` | `barangays` |
| `(public)/report/done/page.tsx`, `(public)/reports/[id]/page.tsx` | `getReport`, `getEvents` | `getReport`, `getEvents` | `public_reports`, `public_report_events` |
| `(public)/stats/page.tsx` | `stats` | `categoryStats` in `stats.ts` | `public_category_stats` |
| `(staff)/staff/page.tsx` | `listHeld`, `listReferredIn`, `officeSummary` | same names in `staffReports.ts` | `public_board` and `public_report_events`, filtered by the profile's responder and barangay |
| `(staff)/staff/activity/page.tsx` | `activity` | `activity` in `staffReports.ts` | `public_report_events`, `public_reports` |
| `(resident)/me/page.tsx` (only if kept, see S1.1) | `listByDevice` | `listByDevice`, server only | `reports` through the admin client, filtered by device hash and never returning it |
| `(staff)/staff/reports/[id]/page.tsx` | `getReport`, `getEvents` | same as public | |
| `ReportRow.tsx`, `ProofPhotos.tsx` | `BoardReport` type | `BoardReport` schema in `src/lib/schemas/report.ts` | |

1. Add `BoardReport` and `CategoryStat` Zod schemas to `src/lib/schemas/report.ts`, matching the new views.
2. Move `sortBoard` from the demo store into `src/lib/rules/board.ts` with its test, so the order stays the same.
3. Photos: wrap every photo path with `photoUrl()`.
4. `listHeld` must filter by the same rule as the database: same responder, and for barangay staff the same barangay. The database still refuses changes if this is wrong, but the list would show reports the person cannot touch.

**Done when:** every screen shows data from Supabase, no file outside `src/lib/demo/` imports from it, and the board looks the same as before.

### S1.5 Staff actions through the database functions
**Owner:** Nizon · **Reviewer:** Alexander · **Branch:** `feat/staff-actions` · **Due:** Dec 5, 5 PM

1. `actions.ts` (which also holds `login` and `logout`), `referActions.ts`, `act.ts`: call `supabase.rpc("acknowledge_report" | "close_report" | "refer_report", ...)` with `createSessionClient()`. Make `act`'s `run` function `async`.
2. `close_report` takes **paths**, not data URLs: upload the after photo (and the before photo if the report had none) with `uploadPhoto` first.
3. Translate database errors into the codes the screens already show, in `src/lib/data/staffErrors.ts` ([code A5](#a5-database-errors-to-screen-messages)). Never show raw database text to staff.

**Done when:** signed in as barangay staff, you can acknowledge, refer with a note, and close with a photo. Closing an Acknowledged report without an after photo shows "photo required". A utility account cannot touch a barangay report.

### S1.6 Seed script and demo logins
**Owner:** Alexander, with Herminio's data · **Branch:** `feat/seed` · **Due:** Dec 5, 6 PM

1. Add `scripts/seed.mjs` ([code A6](#a6-seed-script)), run with `node --env-file=.env.local scripts/seed.mjs`. It:
   - creates the `report-photos` bucket if missing,
   - inserts Herminio's barangays,
   - creates four staff logins (barangay, city office, electric utility, water utility) with `auth.admin.createUser` and their `profiles` rows,
   - uploads two plain sample photos and inserts the seed reports with past filing times.
2. The script refuses to run twice on a non-empty database, unless you pass `--reset`.
3. Add `"seed": "node --env-file=.env.local scripts/seed.mjs"` to `package.json`.
4. Demo logins use `@takda.test` emails and one demo password. They go in the README for judges, so never reuse a real password.

Seed reports do not include referrals. The referral trigger needs a staff login, so we show referral live in the demo.

### S1.7 Delete the demo code and deploy
**Owner:** Alexander · **Tester:** Herminio · **Branch:** `chore/remove-demo` · **Due:** Dec 5 night

1. Delete `src/lib/demo/` (store, session, store test). Change the banner text (`footer.demo`, shown by `SiteShell.tsx`) from "Demo mode" to "Sample data for judging". Update `docs/FEATURES.md` and the demo logins in the README.
2. In Vercel: import the repo, name the project with the S0.1 name, add all env vars except `AI_API_KEY`, deploy `main`.
3. In Supabase Auth settings, set the Site URL to the live URL.
4. Run `npm run seed` against the production project.
5. **Herminio** runs the Sprint 1 exit check below on his own phone, on mobile data, with the projector board open on a laptop.

### Sprint 1 exit check (on the live URL)
- [ ] A report filed on a phone shows on another device's board (refresh is fine for now)
- [ ] A second report within 30 m in the same category says "joined an existing report"
- [ ] A sixth report from one phone within an hour is refused politely
- [ ] Barangay staff acknowledge, then close with an after photo. The clock stops and both photos are public.
- [ ] Closing without an after photo fails with a clear message
- [ ] Stats show medians by category
- [ ] No file imports from `src/lib/demo/`

**If this is not all true by Dec 5 night:** Sprint 2 starts with the missing items, AI is a no-go (D7), and Theodore tells the team which should-ship steps move to the cut list.

---

## Sprint 2: Should-ship features and freeze

**Dec 6 to Dec 7.** Work in this order. Each step has a cut time: if it is not merged by then, it is cut and goes in the README as "not in this version".

### S2.1 Live board updates
**Owner:** Alexander (database), Nizon (screen) · **Branch:** `feat/live-board` · **Cut:** Dec 6, 6 PM

1. Migration `20261206000000_board_broadcast.sql` ([code A7](#a7-live-board-broadcast)): after every insert or update on `reports`, broadcast `{ id }` on the public topic `board`. Add a no-op `realtime.send` to the test harness stub so `npm test` still runs.
2. In Supabase, check that the project allows public Realtime channels (Realtime settings).
3. `src/components/LiveBoard.tsx`: subscribe to `board` and call `router.refresh()` on each message. Keep `AutoRefresh` as the backup.

**Done when:** a report filed on a phone appears on the projector within about 2 seconds, and the board still refreshes every minute if Realtime is blocked.

**Why only the id:** the message is public. Re-reading the views means the board only ever shows columns the views allow.

### S2.2 In-app camera
**Owner:** Nizon · **Design:** Deghne · **Branch:** `feat/camera` · **Cut:** Dec 7, noon

**Status (Dec 4):** built in PR #13 inside `src/components/PhotoField.tsx`, with the `photo_in_app` column. What is left: test on a real Android phone and iPhone, and apply the migrations (S1). The steps below are the original plan.

1. `src/components/CameraCapture.tsx`: open the back camera with `navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })` in a `<video>`, take a frame onto a canvas, and pass it to the same resize code as `preparePhoto`.
2. If the in-page camera cannot start, open the phone's camera app through an `<input type="file" accept="image/*" capture="environment">` (the existing `capture` fallback). It captures directly and is stored with `photo_in_app` as before. **Never offer a file picker or gallery to residents (D5).** If neither camera path works (a laptop with no camera), show a plain message that a camera is needed and keep Send disabled.
3. Use it for the resident's photo. The staff after photo may still use a file (D5, open question).
4. Stop the camera tracks when the component closes, or the phone's camera light stays on.

**Done when:** on an Android phone and an iPhone, the in-app camera takes the photo. There is no way to choose an existing picture. On a laptop with no camera, the form says a camera is needed and does not let the report be sent.

### S2.3 Reused-photo detection
**Owner:** Alexander · **Branch:** `feat/photo-hash` · **Cut:** Dec 7, noon

1. `npm install sharp`. Add `src/lib/photos/photoHash.ts` ([code A8](#a8-reused-photo-hash)): a 64-bit difference hash and a function that counts differing bits.
2. Migration: add `before_phash`, `after_phash` (text) and `photo_reused` (boolean, default false) to `reports`.
3. When filing: hash the photo, compare with every stored hash, set `photo_reused` if any differs by 6 bits or fewer.
4. When closing: hash the after photo. Flag it if it matches any stored photo, **including its own before photo**. Save the hash and flag with the admin client **before** calling `close_report`, because a fixed report can no longer change.
5. Staff detail page: show "This photo looks like one already used" when flagged. Never block.

**Done when:** filing the same picture twice flags the second one, and closing with the before photo as the after photo flags it. Herminio tries 10 different real photos and none are flagged.

### S2.4 Location check
**Owner:** Nizon (form), Alexander (server) · **Branch:** `feat/location-check` · **Cut:** Dec 7, 6 PM

**Status (Dec 4):** built in PR #13 on demo data. `far_from_pin` means the pin is over 500 m from the barangay centre; `photo_distance_m` is the camera-to-pin distance, with a warning over 150 m. What is left: the live database (S1.3). The steps below are the original plan.

1. When the photo is taken, ask for the phone's position. **It is required (Dec 5):** if it is denied, missing or too coarse (over 1 km), the photo is refused and the resident is told to turn location on. The server refuses a report without it. The pin is placed at that position unless the resident already placed one.
2. Send it with the form. On the server, compare it with the pin using `distanceMeters` from `src/lib/rules/geo.ts`.
3. Store only the result in a new `far_from_pin` boolean (more than 150 m apart) and the distance in `photo_distance_m`. **Do not store the phone's position.** It is personal data and we do not need it.
4. Staff detail page: "Phone was far from the pin when this photo was taken". Never shown publicly, never blocks.

### S2.5 Hiligaynon labels (cut, D9)
**Status:** cut on Dec 5. The language toggle, the cookie and the `hil` dictionary were removed on Dec 7. The README says the app is English only in this version. Nothing to build.

### S2.6 AI go or no-go (CANCELLED: AI integration was dropped, nothing ships)
**Owner:** Theodore · **Due:** Dec 6, noon

Apply rule D7. Write the answer in `DEVLOG.md`.

**If go** (cut: Dec 7, 6 PM):
- **Alexander:** `src/lib/ai/suggest.ts`. Server only, 3 second timeout, reply checked with Zod against the fixed category list, the note passed as data and never as instructions. Name the model and provider in the README.
- **Nizon:** show the suggestion and its reason to staff, with one tap to accept or change. Save the choice.
- **Herminio:** run the 30-note test set. Ship only if at least 24 of 30 categories are right.
- The stats summary is cut either way.

**If no-go:** set `AI_ENABLED=false`. The README says the app ships rules-only and AI is a next step.

### S2.7 Bug bash 1
**Owner:** Herminio · **Due:** Dec 6, 6 PM

On the live URL: a phone on mobile data, a school or lab computer, and Chrome DevTools set to "Slow 4G". Walk all three flows: resident, staff, public viewer. File each bug as a GitHub issue with steps to reproduce, a screenshot, the device, and an owner.

### S2.8 Poster
- **Deghne:** final poster by Dec 6, 6 PM (`Lrak5.2_Poster.png`, at least 1080 × 1920).
- **Herminio:** review it against the rubric (theme 30%, originality 25%, creativity 20%, colour 15%, impact 10%) by Dec 6 night.
- **Theodore:** submit Dec 7. Official deadline Dec 8, 11:59 PM.

### S2.9 Feature freeze
**Owner:** Theodore · **When:** Dec 7, 11:59 PM

Anything not merged is cut. From Dec 8, only bug fixes are merged. Theodore lists every cut item for the README.

### Sprint 2 exit check
- [ ] The board updates in about 2 s, or the cut is written down
- [ ] Every should-ship item is either done or listed as cut
- [ ] AI decision recorded in `DEVLOG.md`
- [ ] Poster submitted
- [ ] No open bug that stops a flow from finishing

---

## Sprint 3: Harden and submit

**Dec 8 to Dec 9.** No new features.

### S3.1 Bug bash 2 and fixes
**Owner:** Herminio (testing), Alexander and Nizon (fixes) · **Due:** Dec 8, 6 PM

Same devices as bug bash 1, plus accessibility: keyboard only, 200% zoom, contrast, 44 px touch targets, screen reader labels on the map and clock. Fix blockers first, then anything a judge would see in the three-minute demo.

### S3.2 README that matches the build
**Owner:** Theodore (writes), Alexander (checks) · **Due:** Dec 9, noon

Remove every TODO. It must have:
- background, features (marked shipped or not shipped), architecture, and a data model that matches the migrations
- setup steps that work from a clean clone: install, `.env.local`, `db push`, `npm run seed`, `npm run dev`
- the live URL and the demo logins
- the AI disclosure: what it does, which model and provider (or that it did not ship), that staff can override it, and that we used AI tools to write code
- credits: Leaflet, © OpenStreetMap contributors (ODbL), Lucide icons, Lexend and Public Sans, Supabase, Next.js
- the D5 camera wording (camera only, no uploads from the gallery), that the app is English only (D9), and the cut items from S2.9

**Test:** Herminio follows the setup steps on a computer that has never run Takda.

### S3.3 Production data for the demo
**Owner:** Herminio (data), Alexander (runs it) · **Due:** Dec 9, 3 PM

Run `npm run seed -- --reset` on production with the final data. Check that the three old Acknowledged reports for the live close are in Calumpang (or the barangay of the demo staff login).

### S3.4 Pitch
- **Theodore:** pitch outline and Q&A answers by Dec 8. Lead with the three differences: duplicate merging, proof to close, a clock that cannot drift. Be honest: not piloted, sample data, and what is cut.
- **Deghne:** slides by Dec 9, using the app's design tokens. No AI art.

### S3.5 Submit Milestone 3
**Owner:** Theodore · **Due:** Dec 9 (official: Dec 10, 11:59 PM)

- [ ] Repo is public, `main` is the version we demo
- [ ] Live URL opens on a phone that has never visited it
- [ ] Demo logins in the README work on the live URL
- [ ] `npm test` and `npm run build` pass on `main` in CI

---

## Sprint 4: Demo

**Dec 10 to Dec 12.**

| Day | What | Who |
| :--- | :--- | :--- |
| Dec 10 | Record the full backup demo video on the live URL | Herminio |
| Dec 10 | Rehearsal 1, timed | Everyone |
| Dec 11 | Rehearsals 2 and 3, one on a school computer | Everyone |
| Dec 11 night | `npm run seed -- --reset` on production, then one silent run-through | Alexander |
| Dec 11 | Pack: laptops, backup device, hotspot, chargers, HDMI adapter | Theodore |
| Dec 12 | Demo. No merges to `main` on the day | Everyone |

### The three-minute demo
1. **Projector shows the board.** Theodore explains the clock in one sentence.
2. **A judge or Herminio files a report on a phone**, in under 30 seconds. It appears on the projector.
3. **A second phone reports the same pothole.** It joins the first: one problem, two confirmations.
4. **Alexander signs in as barangay staff,** acknowledges the new report, then closes one of the old reports with an after photo. Its clock stops and the proof is public.
5. **Stats page:** median days open by category, with no ranking.
6. If time allows: refer a report to the electric utility with a public note.

If the network fails, switch to the hotspot. If that fails, play the backup video and narrate.

---

## Cut order

If time runs short, cut from the top. Never cut a must-ship item without Theodore.

1. AI stats summary (already cut)
2. AI suggestions
3. Location check
4. Reused-photo detection
5. Live broadcast (keep the 60-second refresh)

Must ship, never cut: file with pin and photo, board with live clocks, acknowledge and close with proof, duplicate merging, neutral stats.

---

## Appendix: code starting points

These are starting points, not finished code. The owner checks them against the current library docs and the migrations, and must be able to explain every line.

### A1. Supabase clients

`src/lib/supabase/server.ts`

```ts
// FEATURE: staff-login | OWNER: Alexander | STATUS: built
// Server only. Three clients, each with the least power its job needs.
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

// Fails loudly at startup instead of sending requests to "undefined".
function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

// Acts as the signed-in staff member, so the database functions see auth.uid().
export async function createSessionClient() {
  const store = await cookies();
  return createServerClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_ANON_KEY"), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch (error) {
          // Server Components may not set cookies. proxy.ts refreshes the session instead,
          // so this one failure is expected. Anything else is a real error.
          if (!(error instanceof Error)) throw error;
        }
      },
    },
  });
}

// Anonymous reads of the public views and barangays. No cookies involved.
export function createPublicClient() {
  return createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_ANON_KEY"), {
    auth: { persistSession: false },
  });
}

// Service role: skips row level security. Only for filing reports, uploading photos and seeding.
// Never import this from a file with "use client".
export function createAdminClient() {
  return createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false },
  });
}
```

### A2. Session refresh in proxy.ts

`src/proxy.ts`. Next.js 16 renamed middleware to proxy.

```ts
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Keeps the staff login alive: an expired access token is swapped for a fresh one on each visit.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          // Write refreshed cookies to the request (for this render) and the response (for the browser).
          for (const { name, value } of list) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of list) response.cookies.set(name, value, options);
        },
      },
    },
  );
  // Must run before anything else reads the session.
  await supabase.auth.getUser();
  return response;
}

// Only staff pages need a session. Public pages stay fast and cookie-free.
export const config = { matcher: ["/staff/:path*"] };
```

### A3. Migration 2: board rules

`supabase/migrations/20261205000000_board_rules.sql`

```sql
-- Spam limit and duplicate merging run inside the database, so no request can skip them.
-- Postgres runs same-kind triggers in name order: a_ (spam) before b_ (duplicates).

create function public.enforce_rate_limit()
returns trigger language plpgsql set search_path = '' as $$
begin
  -- Two reports from one device at the same moment wait for each other here,
  -- so they cannot both see "4 so far" and both get in.
  perform pg_advisory_xact_lock(hashtext(new.device_hash));
  if (select count(*) from public.reports
      where device_hash = new.device_hash
        and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'rate_limited';
  end if;
  return new;
end
$$;

create trigger reports_a_rate_limit before insert on public.reports
  for each row execute function public.enforce_rate_limit();

create function public.merge_duplicate()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.duplicate_of is null then
    select r.id into new.duplicate_of
    from public.reports r
    where r.category = new.category
      and r.status <> 'fixed'
      and r.duplicate_of is null  -- link to the original, never to another duplicate
      and extensions.st_dwithin(r.location, new.location, 30)  -- metres, because both are geography
    order by r.created_at
    limit 1;
  end if;
  return new;
end
$$;

create trigger reports_b_merge_duplicate before insert on public.reports
  for each row execute function public.merge_duplicate();

-- The board: originals only, with barangay name and confirmations, and no photos (keeps it light).
create view public.public_board as
  select pr.id, pr.category, pr.note, pr.lat, pr.lng, pr.barangay_id, b.name as barangay_name,
         pr.responder, pr.status, pr.created_at, pr.acknowledged_at, pr.fixed_at, pr.age_seconds,
         pr.duplicate_of, pr.far_from_pin, pr.photo_in_app, pr.photo_distance_m,
         (select count(*) from public.reports d where d.duplicate_of = pr.id)::int as confirmations
  from public.public_reports pr
  join public.barangays b on b.id = pr.barangay_id
  where pr.duplicate_of is null;

-- Median days open by category. Fixed reports count filing to fixed; open ones count so far.
create view public.public_category_stats as
  select category,
         round((percentile_cont(0.5) within group (
           order by extract(epoch from coalesce(fixed_at, now()) - created_at) / 86400))::numeric, 1)
           as median_days,
         count(*)::int as reports
  from public.reports
  where duplicate_of is null
  group by category;

-- Same pattern as the first migration: take back Supabase's default grants, then allow reads.
revoke all on public.public_board, public.public_category_stats from anon, authenticated;
grant select on public.public_board, public.public_category_stats to anon, authenticated;
revoke execute on function public.enforce_rate_limit(), public.merge_duplicate()
  from public, anon, authenticated;
```

### A4. A data layer function

`src/lib/data/publicReports.ts`

```ts
// FEATURE: public-board | OWNER: Nizon | STATUS: built
import { z } from "zod";
import { createPublicClient } from "../supabase/server";
import { sortBoard } from "../rules/board";
import { BoardReport, type ReportStatus } from "../schemas/report";

export async function listBoard({ barangayId, status }: { barangayId?: string; status?: ReportStatus }) {
  let query = createPublicClient().from("public_board").select("*");
  if (barangayId) query = query.eq("barangay_id", barangayId);
  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  // A failed read is a bug or an outage, not a user mistake: let the error page show it.
  if (error) throw new Error(`Could not read the board: ${error.message}`);

  // The database is a trust boundary too. If a column is renamed, this fails here, loudly.
  return sortBoard(z.array(BoardReport).parse(data));
}
```

### A5. Database errors to screen messages

`src/lib/data/staffErrors.ts`

```ts
import type { PostgrestError } from "@supabase/supabase-js";

// The codes the staff screens already know how to show (see the flash messages).
export type StaffErrorCode =
  | "not_held" | "bad_transition" | "photo_required" | "note_required" | "same_responder" | "fixed";

// Turns a database refusal into a code the screen can translate. Unknown errors are re-thrown,
// because they are bugs, and staff should never see raw database text.
export function toStaffError(error: PostgrestError): StaffErrorCode {
  const text = error.message;
  if (error.code === "42501" || text.includes("not held")) return "not_held";
  if (text.includes("cannot move")) return "bad_transition";
  if (text.includes("fixed_needs_photos")) return "photo_required";
  if (text.includes("referral_is_explained") || text.includes("public_note")) return "note_required";
  if (text.includes("already held")) return "same_responder";
  if (text.includes("fixed report cannot be changed")) return "fixed";
  throw new Error(`Unexpected database error: ${text}`);
}
```

### A6. Seed script

`scripts/seed.mjs` (outline; Herminio's data fills `BARANGAYS` and `REPORTS`)

```js
// Creates demo staff logins and sample Iloilo reports.
// Run: node --env-file=.env.local scripts/seed.mjs [--reset]
import { createClient } from "@supabase/supabase-js";

const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

// Stop on the first error, so a half-seeded database is noticed straight away.
const must = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

// 1. Photo bucket: public reads, 2 MB, JPEG only. Only the server uploads.
const { error: bucketError } = await admin.storage.createBucket("report-photos", {
  public: true,
  fileSizeLimit: "2MB",
  allowedMimeTypes: ["image/jpeg"],
});
if (bucketError && !bucketError.message.includes("already exists")) throw bucketError;

// 2. Barangays, 3. staff logins + profiles, 4. sample photos, 5. reports.
// Reports: location as "SRID=4326;POINT(lng lat)" (longitude first), created_at in the past,
// acknowledged_at / fixed_at to match the status, a unique device_hash per report
// (so the spam limit does not trip), and photo paths for any fixed report.
```

### A7. Live board broadcast

Migration `20261206000000_board_broadcast.sql`:

```sql
-- Tells every open board "something changed" without sending any report data.
create function public.announce_board_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send(jsonb_build_object('id', new.id), 'changed', 'board', false);  -- false = public topic
  return null;
end
$$;

create trigger reports_announce after insert or update on public.reports
  for each row execute function public.announce_board_change();

revoke execute on function public.announce_board_change() from public, anon, authenticated;
```

In `tests/db/harness.ts`, add a stub to `SUPABASE_STUB` so tests still run:

```sql
create schema realtime;
create function realtime.send(payload jsonb, event text, topic text, private boolean default true)
  returns void language sql as $$ select $$;
```

`src/components/LiveBoard.tsx`:

```tsx
"use client";
// FEATURE: public-board | OWNER: Nizon | STATUS: built
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { createBrowserClient } from "@/lib/supabase/browser";

// Re-reads the board when the database says something changed. AutoRefresh stays as the backup.
export function LiveBoard() {
  const router = useRouter();
  useEffect(() => {
    const supabase = createBrowserClient();
    const channel = supabase
      .channel("board")
      .on("broadcast", { event: "changed" }, () => router.refresh())
      .subscribe();
    // Leave the channel when the page closes, or each visit adds another open connection.
    return () => void supabase.removeChannel(channel);
  }, [router]);
  return null;
}
```

### A8. Reused-photo hash

`src/lib/photos/photoHash.ts`

```ts
// FEATURE: photos | OWNER: Alexander | STATUS: built
// Server only. A difference hash: shrink to 9 × 8 grey pixels and record whether each pixel is
// brighter than its right-hand neighbour. Re-saved or recompressed copies of a photo give
// hashes that differ in only a few of the 64 bits; different photos differ in many.
import sharp from "sharp";

export async function photoHash(jpeg: Buffer): Promise<string> {
  const pixels = await sharp(jpeg).greyscale().resize(9, 8, { fit: "fill" }).raw().toBuffer();
  let hex = "";
  for (let start = 0; start < 64; start += 4) {
    let nibble = 0;
    for (let bit = start; bit < start + 4; bit++) {
      const row = Math.floor(bit / 8);
      const col = bit % 8;
      nibble = (nibble << 1) | (pixels[row * 9 + col] > pixels[row * 9 + col + 1] ? 1 : 0);
    }
    hex += nibble.toString(16);
  }
  return hex; // 16 hex characters = 64 bits
}

// How many of the 64 bits differ. 6 or fewer is treated as "the same photo"; tune it on real photos.
export function bitsApart(a: string, b: string): number {
  let count = 0;
  for (let i = 0; i < 16; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) {
      count += x & 1;
      x >>= 1;
    }
  }
  return count;
}

export const SAME_PHOTO_MAX_BITS = 6;
```