<div align="center">

# Takda

**Every report gets a clock. The clock stops only with proof.**

A public response clock for civic reports in Iloilo City.

[Live app](https://takda-iloilo.vercel.app) · [Demo logins](#demo-logins) · [Setup](#getting-started)

Team Lrak 5.2 · Code 99: CSS Hackathon 2027 · Track 2: Smart Cities and Civic Tech

</div>

---

## Table of contents

- [Background](#background)
- [How it works](#how-it-works)
- [Features](#features)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Demo logins](#demo-logins)
- [Project structure](#project-structure)
- [Safety, fairness and security](#safety-fairness-and-security)
- [Use of AI](#use-of-ai)
- [Status and roadmap](#status-and-roadmap)
- [Team](#team)
- [Credits and licences](#credits-and-licences)

---

## Background

*Takda* is Filipino for "set" or "appointed", as in *takdang oras*, a set time. A report to the city should have a set time to be answered, and Takda makes that time visible.

Takda is a mobile-first web app. A resident files a problem with a map pin and a photo, a public clock starts, and the clock stops only when the responsible office closes the report with before and after photos.

### The problem

When a resident reports a pothole, a dead streetlight, a blocked drain or a pile of garbage, nothing they can see happens next. They never learn whether anyone read the report, passed it on or fixed it. Four things go wrong:

- **No visibility.** Residents cannot see whether anyone has looked at their report.
- **Duplicates.** The same pothole can arrive from ten people as ten separate messages, and staff sort through the repeats.
- **No proof.** "Closed" is a word in a list. Nothing proves the work was done.
- **No neutral measure.** The city has no neutral way to measure how fast it responds, so speed gets argued about instead of measured.

Not every problem belongs to the barangay. An electric utility handles dangling wires and damaged poles. A water utility handles broken pipes. Residents usually cannot tell who is responsible.

### Who benefits

| Group | What changes for them |
| :--- | :--- |
| **Residents of Iloilo City** | They see where a report stands and how long it has waited, with no account and no chasing. Filing takes under 30 seconds on a phone. |
| **Barangay staff and other responders** (city offices, electric and water utilities) | One list instead of repeats, two taps to acknowledge, and a public record that protects those who did the work. |
| **The city** | Median days open by category show how fast service is, without ranking barangays, officials or companies. The aim is to improve service, not to rank anyone. |

> **Takda is not an emergency line.** In an emergency, call 911. Electrical hazard reports tell residents to stay away from the wire and call the utility.

---

## How it works

Every report has one public clock and moves along one status path, forward only. The three status words are the same everywhere in the app.

```
Received  ──►  Acknowledged  ──►  Fixed
(clock starts)                    (clock stops, proof is public)
```

1. **Received.** A resident drops a pin, picks a category (pothole, streetlight, drainage, garbage, electrical hazard, water leak or something else) and adds a photo and a short note. The note is optional, except for "something else", where it is required so the office knows what the problem is. The public clock starts at that moment.
2. **Merged.** If an open report of the same category is within 30 metres, the new report links to it and counts as a confirmation. Ten reports of one pothole show as one report with ten confirmations.
3. **Acknowledged.** Staff at the responsible office acknowledge it in two taps, so everyone can see someone has it.
4. **Referred, if needed.** If the report belongs to another office, staff refer it with a short public note. Road damage that the barangay cannot repair, such as a large pothole on a city road, is passed to the city office this way. The referral is saved as an event and the clock keeps running.
5. **Repaired.** The work is done outside the app.
6. **Fixed.** Staff take the after photo with the camera and mark the report Fixed. The database requires both photos. The clock stops and the proof stays public.

### Who responds

Every report has a responder: **barangay**, **city office**, **electric utility** or **water utility**. The category sets the default: electrical reports go to the electric utility, water reports to the water utility, and the rest to the barangay, which is the first office to see a road problem and refers it on if the work is beyond it. The pin decides which of the city's 180 barangays a report belongs to; the resident does not choose it. Staff can change only the reports their own responder holds, and barangay staff only in their own barangay.

### What makes the clock trustworthy

- **A clock that cannot drift.** Takda never stores a counter. Age is the current time minus the filing time, calculated on the server, so it reads the same on every device and never resets on refresh.
- **Proof to close.** A database check refuses Fixed unless both photos exist, so even a faulty screen cannot skip the proof.
- **Forward-only status.** A report cannot skip a step or go back.
- **Append-only history.** Every status change and referral is saved as an event that is never edited or deleted.

---

## Features

### Core (must ship)

| Feature | Description |
| :--- | :--- |
| Citizen report form | Category, map pin, short note and a live camera photo. No account. Photos are resized to about 1280 px in the browser before upload. |
| Public board with live clocks | List and map views, status tabs, a barangay filter, and running clocks. |
| Staff dashboard | Acknowledge in two taps, then close with before and after photos. |
| Duplicate merging | Same-category reports within 30 metres join one report with a confirmation count. |
| Neutral statistics | Median days open by category. No ranking of barangays, officials, offices or companies. |

### Extended (should ship)

| Feature | Description | Status |
| :--- | :--- | :--- |
| Referral between responders | Staff pass a report to the right responder with a short public note. The clock keeps running. | Built |
| Barangay filter | Filter the public board by barangay. | Built |
| Offline report queue | A report filed on a weak connection is sent later. | Not built yet |
| Withdraw a report | A resident can withdraw a report filed by mistake, from the phone that filed it, while it is still Received and no one else has confirmed it. A phone that only confirmed a report can take its confirmation back. The report leaves the board and the office lists, but the row and its history stay. | Built |
| Still broken | Someone who filed or confirmed a Fixed report can say the fix did not hold. It adds to a count seen by the public and staff, and does not change the status or clock. | Built |
| Photo checks | Photos come from the camera only, for residents and for staff closing a report. Filing needs the phone's location, and the pin must be within about 15 m of the phone. Staff see a warning when the photo was taken far from the pin, or when a photo looks like one already used on another report. The warnings never block a report. | Built |
| Staff accounts | An administrator in the city office adds, disables and resets barangay logins. There is no public sign-up. | Built |
| Hide and restore | An administrator can hide a report or its photos, with a fixed public reason, and restore them. Nothing is deleted. | Built |
| Privacy page | `/privacy` says what is stored and how to ask for a removal. | Built |

### Out of scope

SMS or push alerts, AI of any kind, rankings of any office, citizen accounts, and more than one city.

This version is in English only.

---

## Architecture

Takda is one Next.js app on Vercel and one Supabase project. Every write passes through Next.js, which checks input with Zod and applies the status rules before anything reaches Supabase. The database enforces the same rules again, so a bug in one screen cannot break them.

```mermaid
flowchart LR
    subgraph Clients
        R[Resident<br/>phone browser]
        S[Responder staff<br/>dashboard]
        P[Public board]
    end

    subgraph Vercel["Vercel: Next.js App Router"]
        UI[Server Components and<br/>small client islands<br/>Tailwind, Leaflet]
        SA[Server actions<br/>Zod validation and rules]
    end

    subgraph Supabase
        DB[(Postgres and PostGIS<br/>row level security)]
        ST[(Storage<br/>report photos)]
        AU[Auth<br/>staff login]
    end

    OSM[OpenStreetMap tiles]

    R --> UI
    S --> UI
    P --> UI
    UI --> SA
    SA --> DB
    SA --> ST
    S --> AU
    P -.->|re-reads every 60 s| UI
    UI --> OSM
```

### Data model

The schema is in [`supabase/migrations/`](supabase/migrations/).

| Table or view | Purpose |
| :--- | :--- |
| `barangays` | The 180 barangays of Iloilo City, with district, 2024 population and boundary ([source list](supabase/data/iloilo_city_barangays.csv)). |
| `profiles` | Staff accounts: the responder each person works for, their barangay if they are barangay staff, whether they are an administrator, and whether the login is disabled. |
| `reports` | One row per report: category, location, status, responder, filing time, and the hashed device id. |
| `report_events` | Append-only history of every status change and referral. |
| `report_hides` | Which reports, or their photos, an administrator has hidden, and why. |
| `public_reports`, `public_report_events`, `public_board`, `public_category_stats`, `public_hidden_reports`, `public_hidden_counts` | What public pages read. They leave out the device hash. |

### Key mechanisms

| Mechanism | How it works |
| :--- | :--- |
| **Drift-free clock** | Only the filing time is stored. Age is `now() - created_at`, calculated in SQL or on the server. |
| **Proof to close** | A database check constraint refuses `fixed` without both photos. |
| **Forward-only status** | A trigger rejects any status change that skips or reverses. |
| **Append-only events** | A trigger rejects update, delete and truncate on `report_events`. |
| **Duplicate merging** | PostGIS finds an open report of the same category within 30 m (longitude first in `ST_MakePoint`). The new report links to it with `duplicate_of`. |
| **Spam limit** | At most 5 reports per device per hour, using the hashed device id. |
| **Neutral stats** | Median days open, grouped by category only. |
| **Referral** | Changes the responder, requires a public note, writes a `referred` event. The clock is not reset. |
| **Reused-photo flag** | Each photo gets a 64-bit hash. The database compares it with the photos of every other report, before and after, and sets `photo_reused` when they are 6 bits or fewer apart. It warns staff and never blocks. |
| **Withdraw** | A resident can withdraw a report only while it is Received and unconfirmed. It sets `withdrawn_at` and logs a `withdrawn` event. Nothing is deleted, and the public views leave the report out. |
| **Hide** | An administrator hides a report or its photos with a fixed reason. The photo file moves to a private bucket, the reason and the totals are public, and it can be restored. |

---

## Tech stack

Takda runs on one TypeScript codebase and one managed backend, so a five-person team can build, explain and defend every layer.

| Layer | Technology | Role in Takda | Why we chose it |
| :--- | :--- | :--- | :--- |
| Framework | [Next.js](https://nextjs.org/) (App Router) with TypeScript in strict mode | Pages, server code and actions in one codebase | Server Components keep pages fast on weak phones. Strict types catch mistakes before Demo Day. |
| Styling | [Tailwind CSS](https://tailwindcss.com/) with design tokens | Mobile-first interface from 320 px wide | Colours, fonts and spacing come from one token set. |
| Database | [Supabase](https://supabase.com/) Postgres with Row Level Security | Reports, events, staff profiles and access rules | The database is the gatekeeper. |
| Geospatial | [PostGIS](https://postgis.net/) | Finds open reports within 30 m for duplicate merging | Distance queries run inside the database. |
| Auth | Supabase Auth | Staff and responder logins. Residents stay anonymous. | Built in and tied to the same security rules. |
| Storage | Supabase Storage | Before and after photos | Same project and access rules as the data. |
| Live updates | Timed page refresh | The public board re-reads every 60 seconds while it is on screen | The public cannot read the reports table, so Realtime is not used. |
| Validation | [Zod](https://zod.dev/) | Checks every input on the server | Nothing unchecked reaches the database. |
| Map | [Leaflet](https://leafletjs.com/) with [OpenStreetMap](https://www.openstreetmap.org/) | Pin placement and the board map | Free, no API key, works on low-end devices. |
| Image processing | [sharp](https://sharp.pixelplumbing.com/) | Strips photo metadata on the server and computes the reused-photo hash | Plain image processing, no AI. |
| Motion and 3D | [GSAP](https://gsap.com/) and [three.js](https://threejs.org/) | The preloader's clock hands and the landing page's street scene | Kept out of the report flow's logic. |
| Hosting | [Vercel](https://vercel.com/) | Deploys the main branch | Zero-config for Next.js and matches the `appname.vercel.app` format. |
| Tests | [Vitest](https://vitest.dev/) with PGlite and PostGIS | Unit tests for rules and schemas, and database tests for the migration | Database rules are tested against a real Postgres in memory. |

---

## Getting started

### Current state

The app runs on Supabase: Postgres with PostGIS and row level security, Auth for staff, and Storage for photos. You need your own free Supabase project to run it (see [Set up Supabase](#set-up-supabase)).

### Prerequisites

- [Node.js](https://nodejs.org/) **22 or newer** (`node -v` to check). CI uses Node 24.
- [Git](https://git-scm.com/)

### 1. Clone and install

```bash
git clone https://github.com/Alexander-Tolosa/Takda.git
cd Takda
npm install
```

### 2. Set environment variables

```bash
# macOS or Linux
cp .env.example .env.local
```

```powershell
# Windows PowerShell
Copy-Item .env.example .env.local
```

The Supabase and salt values are required. `DEMO_LOGINS` and `PRIVACY_CONTACT` are optional:

| Variable | Used for |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase connection. Safe for the browser. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only. Never put it in a `NEXT_PUBLIC_` variable. |
| `DEVICE_HASH_SALT` | A long random string used to hash device ids for rate limiting. |
| `DEMO_LOGINS` | `on` shows the demo staff logins on `/signin`. Their password is public, so leave it empty on a site with real reports. |
| `PRIVACY_CONTACT` | The email or phone number shown on `/privacy` for removal requests. Set it on any site with real reports. |

> Never commit `.env.local`. It is already in `.gitignore`.

### 3. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Page | Path |
| :--- | :--- |
| Landing page | `/` |
| Public board (live map; `?view=list` for the list) | `/board` |
| Report detail | `/reports/<id>` |
| File a report | `/report` |
| Stats | `/stats` |
| My reports (filed from this phone) | `/me` |
| About | `/about` |
| Privacy | `/privacy` |
| Staff sign in | `/signin` |
| Staff dashboard | `/staff` |
| Staff map, analytics and audit log | `/staff/map`, `/staff/analytics`, `/staff/audit` |
| Staff accounts and moderation (administrators) | `/staff/accounts`, `/staff/moderation` |

### 4. Try the full flow

1. Open `/report` on a phone, or a computer with a camera. Pick a category, take a photo and allow location. The pin goes where you are (the form names the barangay it falls in). Send. Filing needs a camera and a location inside Iloilo City.
2. See the new report on the board with a running clock.
3. File a second report of the **same category within 30 m**. It links to the first one and counts as a confirmation.
4. Sign in at `/signin` as the responder that holds the report (see [Demo logins](#demo-logins)) and **Acknowledge** it.
5. Close it with an after photo. The clock stops and the before and after photos are public.
6. Open `/stats` for the neutral median by category.

### Set up Supabase

The migrations enable PostGIS, create the tables, row level security policies, triggers (duplicate linking, spam limit) and public views.

1. Create a project in the [Supabase dashboard](https://supabase.com/dashboard). From **Project Settings, API Keys** copy the project URL, the publishable key and a secret key.
2. Put them in `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` for the secret key) and set `DEVICE_HASH_SALT` to a long random string.
3. Apply the migrations and load the sample data:

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push --remote --yes
npm run seed
```

`npm run seed` creates the two photo buckets (public, and private for hidden photos), the seven demo staff logins and the sample reports. The 180 barangays come from the migrations. It refuses to run if reports already exist. Set `DEMO_LOGINS=on` to use the demo logins.

For a site with real reports, run `npm run seed -- --bucket-only` instead. It creates only the photo buckets: no demo logins, no sample reports. Read the [pilot checklist](docs/PILOT.md) first.

> Tell Alexander before you run `db push` against production. The files in `supabase/drafts/` are notes and are never applied.

### Add staff accounts

There is no public sign-up. An administrator adds barangay staff on the **Staff accounts** page (`/staff/accounts`): type the barangay, enter their email and a temporary password. The same page disables a login or sets a new temporary password, which signs that login out everywhere. The demo city login can open the page but is not an administrator, because its password is public.

Administrators can also hide a report or its photos at `/staff/moderation`, with a public reason, and restore them. Nothing is deleted.

Make each administrator by hand; the app can never grant the right. In the Supabase dashboard, add a user with a private password (auto-confirm), then run this in the SQL Editor:

```sql
insert into public.profiles (id, responder, is_admin)
select id, 'city_office', true from auth.users where email = '<that email>';
```

### Available scripts

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Start the dev server at `localhost:3000` |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm test` | Run the unit and database tests |
| `npm run seed` | Create the photo buckets, demo logins and sample reports (empty database only) |
| `npm run seed -- --bucket-only` | Create only the photo buckets, for a site with real reports |

### Deploying to Vercel

1. Push the repository to GitHub.
2. In [Vercel](https://vercel.com/new), import the repository. Next.js is detected automatically.
3. Under **Settings, Environment Variables**, add the variables from `.env.local`.
4. Apply new migrations (`npx supabase db push`, after telling Alexander) **before** deploying code that needs them.
5. Set `DEMO_LOGINS=on` on the judging site only.
6. Deploy. Every merge to `main` deploys again to [takda-iloilo.vercel.app](https://takda-iloilo.vercel.app).

### Troubleshooting

| Problem | Fix |
| :--- | :--- |
| The map is blank | Leaflet loads tiles from `tile.openstreetmap.org`. Check your network. |
| `type "geography" does not exist` | PostGIS is not enabled. Run `create extension if not exists postgis;` in the SQL Editor, then push the migration again. |
| `vitest` cannot find files on Windows | Run npm from a shell whose drive letter is uppercase (`C:\...`). |

---

## Demo logins

Residents need no account. These staff accounts are for judging only. They are real Supabase logins on the judging project, created by `npm run seed`.

| Responder | Email | Password |
| :--- | :--- | :--- |
| Barangay (Calumpang) | `barangay@takda.test` | `takda-demo` |
| Barangay (Bakhaw) | `barangay2@takda.test` | `takda-demo` |
| Barangay (Bito-on) | `barangay3@takda.test` | `takda-demo` |
| Barangay (Dungon B) | `barangay4@takda.test` | `takda-demo` |
| City office | `city@takda.test` | `takda-demo` |
| Electric utility | `electric@takda.test` | `takda-demo` |
| Water utility | `water@takda.test` | `takda-demo` |

Only Calumpang, Bakhaw, Bito-on and Dungon B have barangay logins for judging. A report pinned in another barangay stays Received until that barangay has a login.

All responders and reports in the demo are sample data. The utility and office accounts are placeholders, not real organisations.

---

## Project structure

```
Takda/
├── src/
│   ├── app/
│   │   ├── (landing)/         # Landing page
│   │   ├── (map)/             # Public board
│   │   ├── (auth)/            # Staff sign in
│   │   ├── (public)/          # Report form, report detail, stats, about, my reports, privacy
│   │   └── (staff)/staff/     # Dashboard, map, analytics, audit, accounts, moderation
│   ├── components/            # Clock, map, pin picker, photo field, preloader, nav
│   └── lib/
│       ├── schemas/           # Zod schemas for input
│       ├── rules/             # Pure business rules, unit tested
│       ├── i18n/              # Label dictionary (English)
│       ├── photos/            # Resize, size rules, metadata cleanup and the photo hash
│       ├── data/              # Supabase queries
│       └── supabase/          # Server clients
├── supabase/
│   ├── migrations/            # Every schema change, as SQL
│   └── drafts/                # Old notes, never applied
├── tests/db/                  # Database tests on PGlite with PostGIS
├── scripts/                   # Seed script
├── video/                     # Demo video capture tooling
├── docs/                      # FEATURES.md (where each feature lives), PILOT.md (pilot checklist)
├── DEVLOG.md                  # What was built, broke and decided
└── .env.example
```

---

## Safety, fairness and security

The database and the server enforce the key rules, so a bug in one screen cannot break them.

- **Row Level Security on every table.** Staff can change only the reports their own responder holds, and barangay staff only in their own barangay.
- **Anonymous residents.** No names or phone numbers are stored. A hashed device id is used for rate limiting and to recognise the phone that filed or confirmed a report (My reports, withdraw, Still broken). It is never shown publicly.
- **Public pages read views.** They read `public_reports`, never the `reports` table, so the device hash cannot leak.
- **Secrets stay on the server.** The service role key never reaches the browser.
- **Parameterized queries only.** No SQL is built from strings.
- **Validation at every boundary.** Zod checks each input. The report form rejects pins outside the Iloilo City bounding box. Photos are checked for type and size.
- **Clean photos.** The server re-encodes each photo without its metadata, such as GPS position, and a report can only be closed with a photo that was really uploaded and not used before.
- **Untrusted text.** Resident notes are shown as plain text, never as HTML.
- **Photo checks flag, they never block.** A live camera cannot stop someone photographing a screen, so Takda adds a location check, a distance warning and a reused-photo flag for staff. Nobody can delete a report: staff changes are events, a resident can only withdraw their own unanswered report, and an administrator can only hide one, with a public reason.
- **Neutral by design.** Statistics are by category only. Takda never ranks barangays, officials, offices or companies, and never shows response times by responder.
- **Accessibility.** Mobile first from 320 px, touch targets of at least 44 px, text contrast that meets WCAG AA, and a skip link. A low-signal flow works on slow networks and older school computers.

---

## Use of AI

**The app uses no AI.** AI integration was planned and then cancelled. Every decision, from routing to duplicate merging to the reused-photo check, follows fixed rules, and every number comes from SQL.

**Disclosure.** We used AI-assisted tools to help write code. The owner of each module can explain and defend it. The poster and visual assets are made by the team, not generated by AI.

---

## Status and roadmap

Takda has not been piloted, so we make no claims about real-world results. We claim only what the design makes possible. The demo measures time to file a report, reports merged as duplicates, and median days open, all from example data.

**Built:** the public and staff screens on Supabase, the database schema and its tests, and the rules, schemas and dictionary with unit tests.

**Not built:** the offline report queue, removing a staff account, and blurring faces or plates in public photos.

**After the hackathon:**

- [ ] Pilot with one barangay and replace sample data with real reports
- [ ] Let each barangay set a target time per category
- [ ] Add SMS alerts for residents without mobile data
- [ ] Connect utilities directly so they receive reports without a Takda login
- [ ] Extend to other cities once the first pilot shows the clock changes how reports are handled

---

## Team

Team **Lrak 5.2**

| Member | Role | Owns |
| :--- | :--- | :--- |
| Theodore Samuel Navarro | Project Manager | Scope, README, submissions, pitch |
| Alexander Michael Tolosa | Lead Developer | Schema, row level security, clock, status rules, duplicates, spam limits, deploy, code review |
| Nizon Jeorgie Pison | Developer | Report form, public board, staff dashboard, stats, low-signal mode |
| Deghne | Lead Design | Design tokens, components, screens, logo, poster |
| Herminio Herrera Jr. | QA and UI/UX | Flows, tests, bug reports, seed data |

---

## Credits and licences

- Barangay list (names, codes, districts, urban or rural class, 2024 population): Philippine Statistics Authority, PSGC masterlist, 3rd quarter 2026.
- Barangay boundaries: Philippine Standard Geographic Code (3Q 2026), from PSA and NAMRIA data, via [faeldon/philippines-json-maps](https://github.com/faeldon/philippines-json-maps) (MIT).
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License (ODbL).
- [Leaflet](https://leafletjs.com/), BSD 2-Clause License.
- [sharp](https://github.com/lovell/sharp), Apache License 2.0.
- [three.js](https://threejs.org/), MIT License. Draws the example street on the landing page; every shape is built in code.
- [GSAP](https://gsap.com/), [standard "no charge" license](https://gsap.com/standard-license) (free to use, not open source). Moves the clock hands of the preloader.
- [Next.js](https://github.com/vercel/next.js), MIT License.
- [React](https://github.com/facebook/react), MIT License.
- [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss), MIT License.
- [Supabase](https://github.com/supabase/supabase), Apache License 2.0.
- [Zod](https://github.com/colinhacks/zod), MIT License.
- [PostGIS](https://postgis.net/), GNU GPL v2.
- Icons: [Lucide](https://lucide.dev/), ISC License.
- Font: [Figtree](https://fonts.google.com/specimen/Figtree), SIL Open Font License.

Built for **Code 99: CSS Hackathon 2027**, Iloilo City.
