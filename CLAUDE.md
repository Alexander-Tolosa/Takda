# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Takda

Takda (Filipino for "set" or "appointed", as in takdang oras, a set time) is a public response clock for civic reports in Iloilo City. A citizen files a report with a map pin and a photo, a public clock starts, and it only stops when the responder's staff close the report with before and after photo proof.

Built for Code 99: CSS Hackathon 2027, Track 2 (Smart Cities and Civic Tech). The live app is https://takda-iloilo.vercel.app.

## Deadlines (Philippine time, all 11:59 PM)
- Dec 4: Milestone 1 (project description PDF and logo). Submitted Dec 3.
- Dec 8: Poster. Team target: Dec 7.
- Dec 10: Final build (public repo, README, live URL, demo logins). Team target: Dec 9.
- Dec 12: Demo Day.
- Dec 7: FEATURE FREEZE. After this, only bug fixes. Do not start new features.

## Team and ownership
- Theodore (PM): scope, README, submissions.
- Alexander (Lead Dev): schema, RLS, clock, status rules, duplicates, spam limits, deploy, code review.
- Nizon (Dev): report form, public board, staff dashboard, stats, low-signal mode.
- Deghne (Lead Design): tokens, components, screens, logo, poster.
- Herminio (QA, UX): flows, tests, bug reports, seed data.
Stay inside your area. If a change touches someone else's area, say so in the pull request.

## Stack
Next.js 16 (App Router), TypeScript (strict), Supabase (Postgres with PostGIS, Row Level Security, Auth, Storage), Zod, Tailwind CSS 4, Leaflet with OpenStreetMap, sharp (server-side photo hash), three.js (landing page scene only), Vercel.
Package manager: npm. Node 22 or newer (CI uses 24).

## Commands
- npm run dev: dev server at localhost:3000. Needs .env.local (copy .env.example) pointing at a Supabase project; without it the pages that read data fail. Restart it after pulling large changes, or it can serve a mix of old and new modules.
- npm run seed: the photo bucket, the demo staff logins and sample reports. Reads .env.local and only runs on a database with no reports.
- npm run build: production build (must pass before merging)
- npm run lint: ESLint
- npm run typecheck: tsc --noEmit
- npm test: Vitest over src/**/*.test.ts and tests/**/*.test.ts. Database tests run the migrations on in-memory PGlite with PostGIS, so no Supabase or Docker is needed.
- npx vitest run src/lib/rules/geo.test.ts: one file. Add -t "name" for one test.
- On Windows, run from a path with an uppercase drive letter (D:\, not d:\), or Vitest fails.
- CI (.github/workflows/ci.yml) runs lint, typecheck, test and build as four separate jobs, plus a commit check that fails on `@anthropic.com` emails, a `Claude <` author, `Co-authored-by: ...claude` or "Generated with [Claude Code]". Run all four locally before pushing.
- npx supabase db push: apply migrations (never run against production without telling Alexander)

`next dev` writes AGENTS.md. Read the guides in node_modules/next/dist/docs/ before using a Next.js API you are unsure of.

## Architecture
The screens run on Supabase. There is no demo store.

- src/lib/supabase/server.ts makes three clients: public (anonymous reads of the public views and barangays), session (the signed-in staff member) and admin (service role: filing, photo upload, /me, "Still broken", adding staff accounts, seeding).
- Staff accounts: an administrator (profiles.is_admin, city office only, set by hand in SQL) creates, disables and resets barangay logins at /staff/accounts. There is no public sign-up, and the demo logins are not administrators. The SQL function active_profile() decides who counts as signed in: it returns nothing for a disabled login or a sign-in older than the last password reset. Use it, not a join on profiles, in any new staff function.
- Hiding: an administrator hides a report or its photos at /staff/moderation. The state is in report_hides, not on reports, so guard_report_update stays as it is. The public views and staff functions skip hidden reports. Files move between the public and the private bucket afterwards (src/lib/photos/hiddenPhotos.ts); photos_out_of_place() lists what still has to move, so a retry is always safe.
- Filing: ReportForm, then the submitReport action, then uploadPhoto, then fileReport (insert). Database triggers set the barangay from the pin (barangay_at), apply the spam limit, link duplicates, set the responder and log the event.
- Staff sign in with Supabase Auth and need a row in profiles. src/proxy.ts refreshes the session on /staff pages. Staff changes go through the database functions acknowledge_report, close_report and refer_report. Their actions share act() in src/app/(staff)/staff/act.ts, which redirects with a short flash code mapped to a dictionary key.
- Residents have no sign-in. An httpOnly cookie holds a device id and only its salted hash is stored. /me lists the reports filed from that phone.
- Withdraw: the phone that filed a Received report nobody has confirmed (or confirmed one) can withdraw it from the report page. It sets withdrawn_at and logs a `withdrawn` event; nothing is deleted (rule 4) and the status words do not change. The public views, board, stats and staff functions all skip withdrawn reports, and a new report never merges into one. The rule lives in withdraw_state / withdraw_report in SQL.
- "Still broken": a phone that filed or confirmed a Fixed report can add to a public count. It never changes status or the clock.
- The board is not on Realtime, because the public cannot read the reports table. AutoRefresh re-reads the page every 60 seconds while it is visible.
- Rules are enforced in SQL (supabase/migrations), and some are mirrored in TypeScript (src/lib/rules, src/lib/schemas). Change them together. tests/db/parity.test.ts checks only the enums and default responders. Spam limit and duplicate merging are SQL only.
- Still a skeleton that calls notImplemented(): the offline queue (src/lib/offline). AI was cancelled and removed; do not add any. supabase/drafts/ holds old notes and is never applied.
- Route groups pick the layout: (landing) is /, (map) is /board (the live clock map; ?view=list drops the map), (auth) is /signin, (public) is /about, /report, /reports/[id], /stats, /me and /privacy, (staff) is /staff and its sub-pages (reports, map, analytics, audit, accounts, moderation, CSV export). /staff/login redirects to /signin and /staff/activity to /staff/audit.
- Later migrations redefine SQL functions and views (guard_report_update, public_reports and others). Start from the newest definition, not the one in the first schema file, or later rules are silently dropped.
- Triggers on the same event fire in name order, so the name sets the order: before insert on reports runs reports_a_* (note for "other", spam limit), reports_b_merge_duplicate, reports_barangay_from_pin, reports_c_reused_photo, then reports_default_responder.
- "Something else" requires a note through a trigger, not a CHECK, so older reports without one can still be acknowledged and closed.
- video/ is demo capture tooling with its own package.json, ignored by ESLint. Its scripts drive the live site (video/cast.mjs), so running them can change production data.
- New report columns: add them to guard_report_update() if they must not change after filing, and append them at the END of the public_reports view.
- New Supabase projects grant the API roles nothing by default, older ones everything. A migration must both revoke and grant; tests/db/newProject.test.ts covers the new kind.
- tests/db/harness.ts stubs the parts of Supabase the migrations use. A migration that needs more must extend the stub.
- Feature files start with `FEATURE: <name> | OWNER: <person> | STATUS: ...`. Every tagged file must be linked in docs/FEATURES.md under a matching section, or npm test fails.
- Sprint plan: BUILD-GUIDE.md. Design system: DESIGN.md and PRODUCT.md. Tokens: src/app/globals.css. Daily record: DEVLOG.md.

## Domain rules (do not break these)
1. Status only moves forward: received, then acknowledged, then fixed. No skipping, no going back.
2. The clock is never stored. Age is now() minus created_at, calculated in SQL or on the server, so it cannot drift or reset.
3. Fixed requires before_photo and after_photo. A database check constraint enforces it, not just the UI.
4. Events are append-only. Never update or delete rows in the report_events table.
5. Reports are anonymous. Store only a hashed device id (device_hash) for rate limiting. Never expose it. Never store names or phone numbers.
6. Duplicates: a new report with the same category within 30 m of an open report is linked with duplicate_of and counted as a confirmation. ST_MakePoint takes longitude first, then latitude.
7. Spam limit: at most 5 reports per device per hour.
8. Status words are exactly: Received, Acknowledged, Fixed. Use them everywhere.
9. Every report has a responder: barangay, city_office, electric_utility or water_utility. Category sets the default (electrical goes to the electric utility, water to the water utility, the rest to the barangay). Staff may refer a report to another responder with a short public note. A referral is an event, and the clock never resets.
10. Staff may change only reports their own responder holds. Barangay staff only in their own barangay. The one exception: an administrator may hide or restore any report or its photos, with a fixed public reason. Hiding never deletes anything and never changes a status or the clock.
11. Stats are by category only. Never show response times by responder, office or company.
12. Takda is not an emergency line. Electrical reports show a warning to stay away from the wire and call the utility.
13. Resident photos are taken live with a camera and never chosen from files or the gallery. The in-app camera opens first; if it cannot start, the phone's camera app opens through a capture input, which also captures directly. A device with no usable camera cannot file a report, and the form says so. Staff closing a report follow the same camera-only rule (rule 16). A live capture cannot stop someone photographing a screen, so rules 14 and 15 stay as extra warnings.
14. Filing a report requires the phone's location, taken when the photo is taken and accurate to 100 m or better, so the office never has to search for the problem. The server refuses a report without it. The pin is placed at that location unless the resident already placed one. The pin decides the barangay; a pin outside every barangay (and more than 100 m from one) is refused. The pin must be within 15 m of the phone's position, plus up to 30 m for the phone's own accuracy: the form and the server refuse a report otherwise. (Older reports may also carry a flag for a pin far from the barangay centre.) Store the flag and the distance, never the phone's position.
15. Reused-photo detection flags and never blocks. The server computes a 64-bit difference hash (dHash) of every stored photo (src/lib/photos/photoHash.ts); the database compares it by Hamming distance with the photos of all other reports (before and after) and sets photo_reused. Staff see a warning. Plain hashing only: no AI image detector.
16. Staff close a report with a photo from the camera too, in-app or the phone's camera app through a capture input. There is no file picker or gallery for the after photo; the server refuses a close without the camera flag.

## Security
- Row Level Security on every table. The service role key stays on the server and must never be in a NEXT_PUBLIC_ variable.
- Parameterized queries only. Never build SQL with string concatenation.
- Validate all input with Zod at every boundary. The report form rejects pins outside the Iloilo City bounding box.
- Public pages read the public views (public_reports, public_board and the others), never the reports table. The two exceptions run on the server with the service role and filter by device hash: /me and "Still broken".
- Resize photos to about 1280 px before upload. Check file type and size.
- No secrets in the repo. Keep .env.example up to date.
- Handle errors explicitly. No empty catch blocks.

## Code style
- No any. Prefer named exports. One concern per module.
- Server Components by default. Use "use client" only for interactivity (map, form, live clock).
- Put business rules in src/lib/rules as pure functions with unit tests, not inside components.
- Comments explain why, not what. Add a short comment on any non-obvious rule, query, or RLS policy.
- Do not rewrite working code to fix a local bug. Make the smallest change.

## UI rules
- Colors, fonts, and spacing come from the design tokens in src/app/globals.css. Do not hard-code them. Read DESIGN.md before changing a screen.
- Mobile first. Must work from 320 px wide. Touch targets at least 44 px. Text contrast meets WCAG AA.
- Avoid Inter, Roboto, and Arial. No purple gradients. No generic card grids.
- Labels come from the dictionary file, not hard-coded strings. The app is English only (BUILD-GUIDE.md decision D9); do not add other languages.
- Low-signal mode: the report flow must work on a slow network and on an old school computer.
- Stats are neutral: show median days open by category. Never rank barangays or officials. No red "worst" labels. The rules ban political themes.

## Hackathon rules that affect code
- The repo is public. The README needs background, features, architecture, and step-by-step setup and run instructions, plus the demo staff logins. Residents have no login.
- Credit Leaflet and "OpenStreetMap contributors" in the app and README. Credit fonts and icons.
- The README says the app uses no AI (cancelled) and discloses that AI tools helped write code.
- AI-assisted code is allowed, but its owner must be able to explain every module at Demo Day. Prefer simple code. Do not add a dependency nobody can explain.
- No NSFW, no excessive violence, no political or religious themes. No brand logos on the poster.

## Scope
Must ship: file a report with pin and photo; public board with live clocks; staff acknowledge and close with photo; duplicate merging; neutral stats.
Should ship: offline report queue (BUILD-GUIDE.md decision D6 cuts it); barangay filter; referral to the right responder; photo checks (in-app camera, location warning, reused-photo hash).
Do not build: SMS or push alerts, any AI, barangay rankings, citizen accounts, multiple cities.
Ask Theodore before adding anything outside Must and Should.

## Workflow
- One branch per task (feat/..., fix/...). Open a pull request into main. Alexander reviews. Merging to main deploys to Vercel.
- CI rejects any commit that credits Claude in the author, committer or message. Leave out co-author and "Generated with" lines.
- Before saying a task is done: run typecheck, lint, tests, and build. Check the screen at phone width.
- Write small commits with imperative messages.
- Add two or three lines to DEVLOG.md each working day: what was built, what broke, what was decided.
- If something is unclear, ask. Do not invent table names or columns: read supabase/migrations first.
