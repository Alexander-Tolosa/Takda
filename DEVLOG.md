# Takda devlog

A few lines each working day: what was built, what broke, what was decided. Newest day first. Dates are Philippine time.

## Wed, Dec 2

- **Built:** all screens on branch `feat/ui`: board (list, map, barangay filter, status tabs), report detail, report form with pin picker and in-browser photo resize, stats, staff login, staff dashboard, close with proof, referral. Design tokens in `globals.css` (Fraunces and Plus Jakarta Sans), English dictionary, bottom nav on phones. Everything runs on an in-memory demo store (`src/lib/demo`) that follows the same rules as the migration.
- **Broke:** React Strict Mode created the Leaflet map twice ("Map container is already initialized"). The map now checks for cancellation before creating. The stats table overflowed at 320 px.
- **Design QA (impeccable critique, 27/40):** fixed pending states on staff actions, wrapped titles, board grouped into Still waiting and Fixed, barangay filter applies on change, proof photos labelled on the image, done page shows the clock and next steps, stats under one day shown in hours, 44 px map pins and zoom buttons, h1 on detail pages, calmer demo banner. The larger row clock collided with the stamp at 320 px; on phones the clock now sits on its own line.
- **Decided:** the board re-reads itself every minute until live updates have a design. Hiligaynon stays empty until a native speaker checks it; missing labels show English. The demo store and cookie sign-in are stand-ins and must not reach production.

## Tue, Dec 1

- **Built:** schema, enums, row level security, the append-only event table, the server clock, forward-only status, photo proof and referrals, with database tests. Minimal Next.js scaffold, and `npm test` in CI. Not yet applied to a Supabase project. Skeleton files for every feature, mapped in docs/FEATURES.md.
- **Broke:** on Windows, `npm test` fails if the terminal's path has a lowercase drive letter (`c:\`). Use `C:\`.
- **Decided:** residents pick their barangay. The server files reports; staff change them only through database functions.

## Mon, Nov 30

- **Built:** added CLAUDE.md and started this devlog.
- **Broke:** nothing recorded.
- **Decided:** nothing new recorded.

## Sun, Nov 29

- **Built:** project README (PR #1). CI checks for lint, typecheck and build (PR #2), which skip with a notice until `package.json` is added.
- **Broke:** the commit check could not rely on its base commit, which no longer exists after a force-push. It now checks the whole history in that case (PR #4).
- **Decided:** CI rejects commits that credit Claude (PR #3).

## Fri, Nov 27

- **Built:** created the repository (initial commit).

## Standing decisions

Taken from the team's planning notes, which do not date them.

- The name is Takda, as in *takdang oras*, a set time.
- Limited AI sits behind a feature flag. Rules set urgency, and the app works without AI. Go or no-go on Dec 6.
- Feature freeze on Dec 7. After that, only fixes.
