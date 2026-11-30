# Takda

Takda (Filipino for "set" or "appointed", as in takdang oras, a set time) is a public response clock for civic reports in Iloilo City. A citizen files a report with a map pin and a photo, a public clock starts, and it only stops when barangay staff close the report with before and after photo proof.

Built for Code 99: CSS Hackathon 2027, Track 2 (Smart Cities and Civic Tech). Live URL target: takda.vercel.app.

## Deadlines (Philippine time, all 11:59 PM)
- Dec 4: Milestone 1 (project description PDF and logo). Team target: Dec 3.
- Dec 8: Poster. Team target: Dec 7.
- Dec 10: Final build (public repo, README, live URL, demo logins). Team target: Dec 9.
- Dec 12: Demo Day.
- Dec 7: FEATURE FREEZE. After this, only bug fixes. Do not start new features.

## Team and ownership
- Theodore (PM): scope, README, submissions.
- Alexander (Lead Dev): schema, RLS, clock, status rules, duplicates, spam limits, AI calls, deploy, code review.
- Nizon (Dev): report form, public board, staff dashboard, stats, low-signal mode.
- Deghne (Lead Design): tokens, components, screens, logo, poster.
- Herminio (QA, UX): flows, tests, bug reports, seed data.
Stay inside your area. If a change touches someone else's area, say so in the pull request.

## Stack
Next.js (App Router), TypeScript (strict), Supabase (Postgres with PostGIS, Row Level Security, Auth, Storage, Realtime), Zod, Tailwind CSS, Leaflet with OpenStreetMap, Vercel.
Package manager: npm (change this line if the team uses pnpm).

## Commands
These scripts are the plan. Update this list if the repo differs.
- npm run dev: start the dev server
- npm run build: production build (must pass before merging)
- npm run lint: ESLint
- npm run typecheck: tsc --noEmit
- npm test: unit tests for rules and schemas
- npx supabase db push: apply migrations (never run against production without telling Alexander)

## Planned structure
- src/app/(public)/: report form, public board, stats
- src/app/(staff)/: staff dashboard (login required)
- src/lib/schemas/: Zod schemas, the single source of truth for input
- src/lib/rules/: urgency and status rules (pure functions, unit tested)
- src/lib/ai/: AI suggestions (server only)
- src/lib/supabase/: separate server and browser clients
- supabase/migrations/: every schema change, as SQL files
- DEVLOG.md: a few lines a day: built, broke, decided

## Domain rules (do not break these)
1. Status only moves forward: received, then acknowledged, then fixed. No skipping, no going back.
2. The clock is never stored. Age is now() minus created_at, calculated in SQL or on the server, so it cannot drift or reset.
3. Fixed requires before_photo and after_photo. A database check constraint enforces it, not just the UI.
4. Events are append-only. Never update or delete rows in the events table.
5. Reports are anonymous. Store only a hashed device id (device_hash) for rate limiting. Never expose it. Never store names or phone numbers.
6. Duplicates: a new report with the same category within 30 m of an open report is linked with duplicate_of and counted as a confirmation. ST_MakePoint takes longitude first, then latitude.
7. Spam limit: at most 5 reports per device per hour.
8. Status words are exactly: Received, Acknowledged, Fixed. Use them everywhere.
9. Every report has a responder: barangay, city_office, electric_utility or water_utility. Category sets the default (electrical goes to the electric utility, water to the water utility, the rest to the barangay). Staff may refer a report to another responder with a short public note. A referral is an event, and the clock never resets.
10. Staff may change only reports their own responder holds. Barangay staff only in their own barangay.
11. Stats are by category only. Never show response times by responder, office or company.
12. Takda is not an emergency line. Electrical reports show a warning to stay away from the wire and call the utility.

## AI rules
- AI proposes, rules decide. The rule score sets the urgency floor.
- AI may only raise urgency when it flags a hazard with confidence 0.8 or higher.
- AI calls happen on the server only, with a 3 second timeout. Save the report first; add the suggestion afterward.
- If the AI fails, times out, or AI_ENABLED is false, the app must work normally on rules alone.
- Validate every AI reply with Zod. Accept only the fixed category list.
- Citizen notes are untrusted text. Pass them to the model as data only, so they cannot change its instructions, and never render them as HTML.
- AI may describe statistics but never calculates them. Every number comes from SQL.
- Staff can override any AI suggestion, and overrides are saved.

## Security
- Row Level Security on every table. The service role key stays on the server and must never be in a NEXT_PUBLIC_ variable.
- Parameterized queries only. Never build SQL with string concatenation.
- Validate all input with Zod at every boundary. The report form rejects pins outside the Iloilo City bounding box.
- Public pages read the public_reports view, never the reports table.
- Resize photos to about 1280 px before upload. Check file type and size.
- No secrets in the repo. Keep .env.example up to date.
- Handle errors explicitly. No empty catch blocks.

## Code style
- No any. Prefer named exports. One concern per module.
- Server Components by default. Use "use client" only for interactivity (map, form, realtime).
- Put business rules in src/lib/rules as pure functions with unit tests, not inside components.
- Comments explain why, not what. Add a short comment on any non-obvious rule, query, or RLS policy.
- Do not rewrite working code to fix a local bug. Make the smallest change.

## UI rules
- Colors, fonts, and spacing come from the design tokens (CSS variables or the Tailwind config). Do not hard-code them.
- Mobile first. Must work from 320 px wide. Touch targets at least 44 px. Text contrast meets WCAG AA.
- Avoid Inter, Roboto, and Arial. No purple gradients. No generic card grids.
- Labels support English and Hiligaynon through a dictionary file, not hard-coded strings.
- Low-signal mode: the report flow must work on a slow network and on an old school computer.
- Stats are neutral: show median days open by category. Never rank barangays or officials. No red "worst" labels. The rules ban political themes.

## Hackathon rules that affect code
- The repo is public. The README needs background, features, architecture, and step-by-step setup and run instructions, plus the demo staff and citizen logins.
- Credit Leaflet and "OpenStreetMap contributors" in the app and README. Credit fonts and icons.
- Disclose AI use in the README: what it does, which model, and that staff can override it.
- AI-assisted code is allowed, but its owner must be able to explain every module at Demo Day. Prefer simple code. Do not add a dependency nobody can explain.
- No NSFW, no excessive violence, no political or religious themes. No brand logos on the poster.

## Scope
Must ship: file a report with pin and photo; public board with live clocks; staff acknowledge and close with photo; duplicate merging; neutral stats.
Should ship: Hiligaynon toggle; offline report queue; barangay filter; referral to the right responder; AI suggestions and stats summary (behind the flag).
Do not build: SMS or push alerts, AI that sets urgency alone, AI photo checking, barangay rankings, citizen accounts, multiple cities.
Ask Theodore before adding anything outside Must and Should.

## Workflow
- One branch per task (feat/..., fix/...). Open a pull request into main. Alexander reviews. Merging to main deploys to Vercel.
- Before saying a task is done: run typecheck, lint, tests, and build. Check the screen at phone width.
- Write small commits with imperative messages.
- Add two or three lines to DEVLOG.md each working day: what was built, what broke, what was decided.
- If something is unclear, ask. Do not invent table names or columns: read supabase/migrations first.
