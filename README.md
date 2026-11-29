<!--
  EDITOR NOTES (hidden on GitHub — delete this block before final submission)
  Search this file for "TODO" and confirm each item against the real repo before Dec 10, 2026:
  - repo URL, folder names, script names and migration paths
  - env var names (match .env.example)
  - demo/test login credentials for judges
  - AI model + provider (Alexander to confirm; required by Use of AI section)
  - fonts and icon sets with their licences
-->

<div align="center">

# Takda

**Every report gets a clock, and the clock stops only with proof.**

A public response clock for civic reports in Iloilo City.

[Live app](https://takda.vercel.app) · [Demo credentials](#demo-credentials) · [Setup](#getting-started)

Code 99: CSS Hackathon 2027 · Track 2: Smart Cities & Civic Tech

</div>

---

## Table of contents

- [Background](#background)
- [How it works](#how-it-works)
- [Features](#features)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Demo credentials](#demo-credentials)
- [Project structure](#project-structure)
- [Security](#security)
- [Use of AI](#use-of-ai)
- [Roadmap](#roadmap)
- [Team](#team)
- [Credits and licences](#credits-and-licences)

---

## Background

The name comes from *takdang oras*, which means "a set time." Every report gets a set time to be answered, and Takda shows that time to everyone.

### The problem

After a resident reports a pothole, a dead streetlight, a blocked drain or a pile of garbage, they can't see the report's status. Four things go wrong:

- **No visibility.** Residents can't tell whether anyone read the report, passed it on or fixed it.
- **Duplicates.** Staff get the same problem many times, as separate messages from different people.
- **No proof.** "Closed" is just a word in a list. Nothing shows the work was done.
- **No neutral measure.** Without a record of how long reports stay open, people argue about response speed instead of measuring it.

Not every problem belongs to the barangay. A private electric distribution utility handles dangling wires and damaged electric posts. A private water company handles broken water pipes on roads and the damage they cause. Residents usually can't tell who is responsible.

### Who it serves

| Group | What changes for them |
| :--- | :--- |
| **Residents** | They see where a report stands and how long it has waited. They don't need an account or have to chase anyone. |
| **Barangay staff and other responders** | One report replaces many repeats. Acknowledging takes two taps. Closing with photo proof puts their work on record. Utilities and city offices get the reports that belong to them. |
| **The city and its barangays** | Median days open by category shows how fast service is, without ranking barangays or naming officials. It's a measure to improve, not a scoreboard. |

> **Takda is not an emergency line.** For emergencies, contact the proper hotlines. Electrical hazard reports tell residents to stay away from the wire.

---

## How it works

Every report has one public clock and moves along one status path, forward only:

```
Received  ──►  Acknowledged  ──►  Fixed
 (clock starts)                     (clock stops, proof is public)
```

1. **Received.** A resident drops a pin on the map, picks a category (pothole, streetlight, drainage, garbage, electrical hazard or water leak), and adds a photo and an optional short note. The public clock starts.
2. **Merged.** If an open report of the same category is within 30 metres, the new report links to it and counts as a confirmation. Staff see one problem instead of ten.
3. **Acknowledged.** Staff at the responder holding the report acknowledge it in two taps, so everyone can see someone has it.
4. **Fixed.** The responder's staff close the report with a before photo and an after photo. The clock stops, and the proof is public.

### Who responds

Each responder (barangay, city office, electric utility, water utility) has its own staff login.

1. The report's category sets its first responder: electrical hazards go to the electric utility, water leaks to the water utility, and everything else to the barangay.
2. Responders see only the reports they hold, oldest first, with a running clock and the resident's photo.
3. If a report reaches the wrong responder, staff **refer** it to the right one with a short public note. The referral is saved as an event, and the clock keeps running.
4. The responder acknowledges the report, does the work, and closes it with an after photo.

### What makes the clock trustworthy

- **Proof to close.** The database refuses to mark a report Fixed unless both photos exist, so a UI bug can't skip the rule.
- **A clock that can't drift.** Takda stores when a report was filed, never a counter. Age is the current time minus the filing time, so it's the same on every device and survives a page refresh.
- **Duplicate merging.** Many reports of one problem count as one problem.

---

## Features

### Core (must ship)

| Feature | Description |
| :--- | :--- |
| Report with pin and photo | Anonymous report with category, map pin, short note and photo. No account needed. |
| Public board with live clocks | New reports appear without a page refresh, each with a running clock. |
| Acknowledge and close with proof | Responders move a report forward and close it with before and after photos. |
| Duplicate merging | Same-category reports within 30 metres join one report with a confirmation count. |
| Neutral stats | Median days open by category. No ranking of barangays, officials, offices or companies. |

### Extended (should ship)

<!-- TODO: before submitting, mark each of these as shipped or not shipped so the README matches the live build -->

| Feature | Description |
| :--- | :--- |
| Referral between responders | Staff pass a report to the right electric utility, water utility, city office or barangay, with a public note. |
| Hiligaynon labels | Toggle between English and Hiligaynon. |
| Offline report queue | Reports filed on a weak connection are sent once the signal returns. |
| Barangay filter | Filter the public board by barangay. |
| AI suggestions and stats summary | Behind a feature flag. See [Use of AI](#use-of-ai). |

### Out of scope for this version

SMS or push alerts, citizen accounts, rankings of barangays, offices or companies, and support for more than one city. We cut these on purpose to keep the build finishable.

---

## Architecture

Takda is a single Next.js app on Vercel that talks to one Supabase project. Residents, staff and the public board all use the same app. Every request is validated on the server and checked against the business rules before anything reads or writes the database.

```mermaid
flowchart LR
    subgraph Clients
        R[Resident<br/>phone browser]
        S[Responder staff<br/>dashboard]
        P[Public board]
    end

    subgraph Vercel["Vercel · Next.js App Router"]
        UI[Pages & components<br/>Tailwind · Leaflet]
        SA[Server actions / route handlers<br/>Zod validation · rules]
        AI[(Optional AI call<br/>feature-flagged, 3 s timeout)]
    end

    subgraph Supabase
        DB[(Postgres + PostGIS<br/>row level security)]
        ST[(Storage<br/>report photos)]
        AU[Auth<br/>staff login]
        RT[Realtime]
    end

    OSM[OpenStreetMap tiles]

    R --> UI
    S --> UI
    P --> UI
    UI --> SA
    SA --> DB
    SA --> ST
    SA -.-> AI
    S --> AU
    DB --> RT --> P
    UI --> OSM
```

### Data model

<!-- TODO: update table and column names to match the actual migrations -->

```mermaid
erDiagram
    RESPONDERS ||--o{ STAFF : employs
    RESPONDERS ||--o{ REPORTS : holds
    REPORTS ||--o{ REPORTS : "merged into"
    REPORTS ||--o{ REPORT_EVENTS : logs
    REPORTS ||--o{ REPORT_PHOTOS : has

    RESPONDERS {
        uuid id
        text name
        text type "barangay | city_office | electric_utility | water_utility"
    }
    STAFF {
        uuid user_id "Supabase Auth user"
        uuid responder_id
    }
    REPORTS {
        uuid id
        text category
        geography location "PostGIS point"
        text note
        text status "received | acknowledged | fixed"
        uuid responder_id
        uuid merged_into_id
        int confirmations
        timestamptz filed_at
        timestamptz acknowledged_at
        timestamptz fixed_at
        text device_hash "hidden from public view"
    }
    REPORT_EVENTS {
        uuid id
        uuid report_id
        text kind "filed | merged | acknowledged | referred | fixed"
        text public_note
        timestamptz created_at
    }
    REPORT_PHOTOS {
        uuid id
        uuid report_id
        text kind "before | after"
        text storage_path
    }
```

### Key mechanisms

| Mechanism | How it works |
| :--- | :--- |
| **Duplicate merging** | On insert, PostGIS checks for an open report of the same category within 30 m (`ST_DWithin` on `geography`). If one exists, the new report links to it and the confirmation count goes up. |
| **Proof to close** | A database constraint/trigger blocks `status = 'fixed'` unless the report has both a `before` and an `after` photo. |
| **Forward-only status** | The database rejects any status change that moves a report backwards. |
| **Drift-free clock** | Only `filed_at` and `fixed_at` are stored. The UI computes age as `(fixed_at ?? now) − filed_at`. |
| **Live board** | Supabase Realtime pushes new reports and status changes to the public board. |
| **Neutral stats** | SQL `percentile_cont(0.5)` over time open, grouped by category only. |
| **Referral** | Changes `responder_id` and writes a `referred` event with a public note. The clock isn't reset. |

---

## Tech stack

| Layer | Technology | Why |
| :--- | :--- | :--- |
| App and pages | [Next.js](https://nextjs.org/) (App Router) + TypeScript (strict) | One codebase for pages and server code. Strict types catch mistakes early. |
| Styling | [Tailwind CSS](https://tailwindcss.com/) | Design tokens map directly to utility classes, and the app stays mobile first. |
| Database | [Supabase](https://supabase.com/) Postgres + row level security | The database enforces who can read and change what. |
| Geography | [PostGIS](https://postgis.net/) | Handles the 30 m duplicate check inside the database. |
| Login and photos | Supabase Auth + Storage | Staff login, plus storage for before and after photos. |
| Live updates | Supabase Realtime | New reports appear without a refresh. |
| Input validation | [Zod](https://zod.dev/) | Every input is checked on the server. |
| Maps | [Leaflet](https://leafletjs.com/) + [OpenStreetMap](https://www.openstreetmap.org/) | Free map with no API key needed. |
| AI (optional) | <!-- TODO: model + provider --> Language model, server-side only | Suggests category and hazard flag, and summarizes stats. Feature-flagged. |
| Hosting | [Vercel](https://vercel.com/) | Deploys on every push to `main`. |

---

## Getting started

These steps run Takda locally against your own Supabase project. They work on Windows, macOS and Linux. Where commands differ, the Windows (PowerShell) version is shown too.

### Prerequisites

- [Node.js](https://nodejs.org/) **20 LTS or newer** (`node -v` to check)
- [Git](https://git-scm.com/)
- A free [Supabase](https://supabase.com/) account
- *(Optional)* [Docker Desktop](https://www.docker.com/products/docker-desktop/), only if you want to run Supabase locally instead of in the cloud

### 1. Clone the repository

<!-- TODO: replace with the real public repo URL -->

```bash
git clone https://github.com/<your-org>/takda.git
cd takda
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create a Supabase project

1. Go to the [Supabase dashboard](https://supabase.com/dashboard) and click **New project**.
2. When it's ready, open **Project Settings → API** and copy:
   - **Project URL**
   - **anon public** key
   - **service_role** key (keep this secret)
3. Copy the **project ref** from the URL (`https://supabase.com/dashboard/project/<project-ref>`).

### 4. Set environment variables

Copy the example file:

```bash
# macOS / Linux
cp .env.example .env.local
```

```powershell
# Windows (PowerShell)
Copy-Item .env.example .env.local
```

Then fill in `.env.local`:

<!-- TODO: make sure these names match .env.example exactly -->

```dotenv
# Supabase (public, safe for the browser)
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-public-key>

# Supabase (server only, never expose)
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>

# Salt for hashing device ids used in rate limiting (any long random string)
DEVICE_HASH_SALT=<random-string>

# Optional AI features. The app works fully with this off.
AI_ENABLED=false
AI_API_KEY=
```

> Never commit `.env.local`. It's already listed in `.gitignore`.

### 5. Set up the database

The migrations enable PostGIS, create the tables, row level security policies, triggers and public views, and set up the photo storage bucket.

<!-- TODO: confirm migrations live in supabase/migrations and seed in supabase/seed.sql -->

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

Load the seed data (sample responders, staff accounts and reports around Iloilo City):

```bash
npx supabase db execute --file supabase/seed.sql
```

> **No CLI?** Open **SQL Editor** in the Supabase dashboard and run each file in `supabase/migrations/` in order, then run `supabase/seed.sql`.

<details>
<summary><strong>Alternative: run Supabase locally with Docker</strong></summary>

```bash
npx supabase start      # starts Postgres, Auth, Storage and Realtime locally
npx supabase db reset   # applies migrations and seed.sql
```

`supabase start` prints a local API URL, anon key and service_role key. Put those in `.env.local` instead of the cloud values. Run `npx supabase stop` when you're done.

</details>

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Page | Path |
| :--- | :--- |
| Public board | `/` |
| File a report | `/report` |
| Staff login | `/staff/login` |
| Stats | `/stats` |

<!-- TODO: correct these routes to match the app/ folder -->

### 7. Try the full flow

1. Open `/report` on your phone or with browser dev tools in mobile view. Drop a pin, pick a category, add a photo and submit.
2. Watch it appear on the public board with a running clock.
3. File a second report of the **same category within 30 m** and see the confirmation count go up instead of a new report appearing.
4. Sign in at `/staff/login` with a seeded staff account for the responder that holds the report, then **Acknowledge** it.
5. Close it with an after photo. The clock stops and the before/after proof is public.

### Available scripts

<!-- TODO: match package.json -->

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Start the dev server at `localhost:3000` |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |

### Deploying to Vercel

1. Push the repository to GitHub.
2. In [Vercel](https://vercel.com/new), import the repository. The framework is detected as Next.js automatically.
3. Under **Settings → Environment Variables**, add the same variables as in `.env.local`.
4. Deploy. Every push to `main` deploys again to [takda.vercel.app](https://takda.vercel.app).

### Troubleshooting

| Problem | Fix |
| :--- | :--- |
| `type "geography" does not exist` | PostGIS isn't enabled. Run `create extension if not exists postgis;` in the SQL Editor, then push the migrations again. |
| Map is blank | Check your network: Leaflet loads tiles from `tile.openstreetmap.org`. |
| Public board doesn't update live | In Supabase, open **Database → Replication** and make sure Realtime is enabled for the reports table. |
| Photo upload fails | Confirm the storage bucket from the migrations exists, and that `SUPABASE_SERVICE_ROLE_KEY` is set on the server. |
| `npx supabase` is slow or fails on Windows | Install the CLI with [Scoop](https://supabase.com/docs/guides/local-development/cli/getting-started): `scoop bucket add supabase https://github.com/supabase/scoop-bucket.git` then `scoop install supabase`. |

---

## Demo credentials

Residents don't need an account. These staff test accounts are for judging only:

<!-- TODO: fill in real seeded test accounts before Dec 10. Never use real passwords from other services. -->

| Responder | Email | Password |
| :--- | :--- | :--- |
| Barangay (sample) | `barangay@takda.test` | `TODO` |
| Electric utility (sample) | `electric@takda.test` | `TODO` |
| Water utility (sample) | `water@takda.test` | `TODO` |
| City office (sample) | `city@takda.test` | `TODO` |

All responders and reports in the demo are **seed data**. The utility and office responders are placeholders, not real organizations' accounts.

---

## Project structure

<!-- TODO: regenerate from the actual repo (e.g. `tree -I node_modules -L 2`) -->

```
takda/
├── app/                  # Next.js App Router pages and route handlers
│   ├── page.tsx          # Public board
│   ├── report/           # Report form
│   ├── staff/            # Staff login and dashboard
│   └── stats/            # Neutral stats
├── components/           # Shared UI components (map, clock, cards)
├── lib/
│   ├── supabase/         # Browser and server Supabase clients
│   ├── validation/       # Zod schemas
│   └── ai/               # Optional AI helpers (feature-flagged)
├── supabase/
│   ├── migrations/       # SQL: tables, PostGIS, RLS, triggers, views
│   └── seed.sql          # Demo responders, staff and reports
├── public/               # Static assets
├── .env.example
└── README.md
```

---

## Security

- **Row level security on every table.** Staff can change only the reports their own responder holds.
- **Public view hides private fields.** Public pages read a view that leaves out the hashed device id used for rate limiting.
- **Parameterized queries only.** No SQL is ever built from strings.
- **Server-only secrets.** The service role key never reaches the browser.
- **Server-side validation.** Every input goes through a Zod schema first.
- **Smaller uploads.** Photos are resized to about 1280 px before upload.

---

## Use of AI

In Takda, **AI proposes and rules decide.** The app works fully without AI, and the AI features ship behind a feature flag (`AI_ENABLED`).

<!-- TODO: after the Dec 6 decision, state whether AI shipped, and name the model and provider here. -->

**What the AI does**

- Suggests a category and a hazard flag (such as an open manhole or exposed wire) from the resident's note, with a short reason shown to staff.
- Describes finished statistics in plain language.

**What the AI never does**

- Set urgency on its own. The rule score is the floor, and the AI can raise it only when it flags a hazard with confidence of 0.8 or higher.
- Calculate numbers. Every figure comes from SQL. If a summary mentions any other number, the plain table replaces it.
- Change a report's status, or see any device identifier.

**Safeguards**

- Called from the server only, with a 3-second timeout. If it's slow, wrong or switched off, the app keeps working on rules alone.
- Every reply is checked against a fixed schema. A resident's note is treated as data, never as instructions to the model.
- Staff can override any suggestion in one tap, and overrides are saved.

**Disclosure.** We used AI-assisted tools to help write code. Each module's owner can explain and defend it. Our poster and visual assets were made by the team, not generated by AI.

---

## Roadmap

We haven't piloted Takda yet, so we don't claim results. In the demo we measure three things from seed data: time for a new user to file a report on a phone (target: under 30 seconds), number of reports merged as duplicates, and median days open by category.

After the hackathon:

- [ ] Pilot with one barangay and replace seed data with real reports
- [ ] Let each barangay set a target time per category, shown on the clock
- [ ] Add SMS alerts for residents without mobile data
- [ ] Connect utilities directly so they receive reports without a Takda login
- [ ] Extend to other cities once the first pilot shows the clock changes how reports are handled

---

## Team

| Member | Role | Owns |
| :--- | :--- | :--- |
| Theodore Samuel Navarro | Project Manager | Scope, schedule, documents, submissions, pitch |
| Alexander Michael Tolosa | Lead Developer | Architecture, database and security rules, responders and referrals, clock, deploy |
| Nizon Jeorgie Pison | Developer | Report form, public board, staff dashboard and referrals, stats |
| Deghne | Lead Design | Identity, design system, screens, poster |
| Herminio Herrera Jr. | QA and UI/UX | User flows, testing, accessibility, seed data, who fixes what |

---

## Credits and licences

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License (ODbL).
- [Leaflet](https://leafletjs.com/), BSD 2-Clause License.
- [Next.js](https://github.com/vercel/next.js), MIT License.
- [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss), MIT License.
- [Supabase](https://github.com/supabase/supabase), Apache License 2.0.
- [Zod](https://github.com/colinhacks/zod), MIT License.
- [PostGIS](https://postgis.net/), GNU GPL v2.

<!-- TODO: add fonts (e.g. Google Fonts → SIL Open Font License) and icon sets (e.g. Lucide → ISC) actually used -->

Built for **Code 99: CSS Hackathon 2027**, Iloilo City.
