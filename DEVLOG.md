# Takda devlog

A few lines each working day: what was built, what broke, what was decided. Newest day first. Dates are Philippine time.

## Thu, Dec 24 (README and version)

- **Built:** brought the README up to date with moderation, staff login controls, the privacy page and the current routes. Version is now 0.2.0.
- **Broke:** the live `/stats` page answers 500. Likely the Dec 22 migrations are not on production; not confirmed.

## Wed, Dec 23 (board header)

- **Built:** the board's header is frosted like the landing page's, lifts into a floating bar when the map is touched, and carries the longest wait while its big clock is out of sight.
- **Broke:** clocks that reappeared on the board (the big one, a report's card) started again from the page's age and ran up to a minute behind. They now count from when the data arrived.
- **Decided:** a visual change after the freeze, for Deghne and Nizon to review. Alexander reviews the clock fix in `Register.tsx`.

## Tue, Dec 22 (pilot preparation)

- **Built:** demo logins behind `DEMO_LOGINS`; photos re-encoded without metadata; proof must be a stored photo; long lists read page by page; error pages; a failed send keeps the form; hide and restore for reports and photos; disable and reset for barangay logins; `/privacy`. Five local branches, not merged. Four new migrations, not applied anywhere.
- **Broke:** a login disabled in the same second it signed in came back to life when enabled again. Found in the browser run, fixed, and now tested. New Supabase projects also give the server no rights by default, so filing would have failed on a pilot project; the grants are now explicit. Two random test pins could also land within 30 m and merge.
- **Decided:** three features after the freeze. They need Theodore's OK, and Alexander reviews the migrations. See `docs/PILOT.md`.

## Wed, Dec 9 (end-to-end test)

- **Broke:** staff never saw "Still broken" replies, and the server (US East) was far from the database (Mumbai), so staff actions took 4 to 9 seconds.
- **Built:** the count now shows to staff on the report page and in the Done list; the Vercel server region is set to Mumbai.

## Tue, Dec 8 (staff accounts)

- **Built:** the city office can add barangay staff at /staff/accounts, picking the barangay by typing.
- **Decided:** no public sign-up, and the demo logins cannot create accounts. Theodore approved it after the freeze.

## Tue, Dec 8 (About page)

- **Built:** /about rebuilt as a calm reading page around the meaning of the name, with the same facts.
- **Decided:** the landing page is the cinematic one; About stays quiet.
- **Decided:** a redesign after the Dec 7 freeze, in Nizon's and Deghne's areas. Needs their and Theodore's OK before merging.

## Tue, Dec 8 (UI fixes)

- **Built:** landing text no longer fades during scroll; every page has its own tab title; the empty weekly chart says so.
- **Broke:** About told residents to sign in (they have no accounts), and the public not-found page spoke of offices. Both fixed.

## Tue, Dec 8 (landing header and scroll)

- **Built:** a frosted header that floats on scroll and takes over the longest wait once its big clock scrolls by; one grey map ground between scenes; a quieter city name; pinned scenes about a quarter shorter.
- **Decided:** visual polish after the Dec 7 freeze, in Deghne's area. Needs Theodore's and Deghne's OK before merging. Check the blur on a school computer.

## Tue, Dec 8 (3D proof scene)

- **Built:** the proof section's blurry 900 px photos are replaced by a three.js street where scrolling patches a pothole, in step with the example clock. A sharp poster shows first and is the fallback.
- **Built:** "Iloilo City" is lettered on the hero map like a place name (a badge and a headline change were tried and dropped).
- **Decided:** three.js is a new dependency, after the Dec 7 freeze and a day after Alexander added the photos (PR #30). Needs Theodore's and Alexander's OK before merging.

## Tue, Dec 8 (flat landing map)

- **Broke:** the tilted 3D map flickered while scrolling and left blank slanted strips on a teammate's machine.
- **Decided:** the map is flat now. Pins, drift, ripples, clocks and scroll zoom stay.

## Mon, Dec 7 (map edges)

- **Broke:** on wide screens the drawn city ended in hard lines under the hero and around the second section, and the headline wrapped badly.
- **Built:** the map now fades out on all sides and blends into the page between sections.

## Mon, Dec 7 (living landing map)

- **Built:** the hero map drifts, pins land oldest first and pulse, and the oldest waits show clocks with running seconds; a Pause motion button stops the movement. Hero card shows the open count and the oldest wait.
- **Decided:** the "Sample data for judging" strip is removed from every page (owner's call). Clocks still count up, never down.

## Mon, Dec 7 (English only, analytics on phones)

- **Built:** removed the Hiligaynon toggle, cookie and empty dictionary (decision D9).
- **Broke:** the staff analytics table scrolled sideways at 320 px; phones now get smaller text and no category icons.

## Mon, Dec 7 (barangay from the pin)

- **Built:** all 180 barangays with boundaries (PSGC 3Q 2026). The pin decides which barangay gets a report; the form names it, and the dropdown only helps place the pin. Second demo login for Bakhaw.
- **Decided:** electrical and water still go to the utilities. The "pin far from the barangay centre" warning is retired. Only two barangays have logins.
- **Open:** pushed to `main` before the migration was applied. Filing fails on the live site until Alexander applies it.

## Mon, Dec 7 (logo)

- **Built:** new logo and favicon (a clock inside the map pin, black and white), with files and rules in `design/logo/`.
- **Open:** Milestone 1 went in with the earlier logo. Theodore to confirm the change before the poster.

## Mon, Dec 7 (landing page)

- **Built:** a landing page at `/` with a map of Iloilo drawn from OpenStreetMap, live report pins, the longest wait and a scroll scene where the clock stops with proof. CSS only, no new package.
- **Changed:** the live map moved from `/` to `/board`. At Demo Day, point the projector at `/board`.
- **Decided:** the landing page keeps the app's light look (a dark version was tried and dropped). Its drawn pothole is labelled as an example, not a real report.

## Mon, Dec 7

- **Built:** new look on `feat/maps-look`: black and white map product, floating panel, large plain-figure clock, solid status pins, Figtree. The earlier meter look stays on `new-design` (PR #22).
- **Broke:** the desktop map briefly lost the emergency line during the rebuild; restored.
- **Decided:** colour means status only. The Pause motion button is removed because nothing animates on its own except the digits.
- **Built:** a full visual overhaul ("The Meter"): every report is a register whose wheels roll as it ages, and the live map is now the home page. New pieces: `Register` and `registerDom`, `ClockMap`, which creates the map once and updates pins by id, the `(map)` route group for `/` and `/board`, and `/about` for the old landing story. Barlow Condensed and Barlow Semi Condensed join Public Sans. Every screen is restyled. 188 tests, typecheck, lint and build pass.
- **Broke, then fixed:** the board map was rebuilt on every 60 s refresh, losing pan and zoom. Acknowledged and Fixed pins were the same colour.
- **Decided:** stats bars were removed, because a bar scaled to the longest row reads as a ranking. The meter is the look, never the wording: the copy still says clock, waiting and the three status words. A Pause motion button stops the rolling wheels and turning discs. Open: Theodore's OK on landing this so close to the feature freeze; Hiligaynon labels for the new keys.

## Sat, Dec 5

- **Built:** a calmer pass on the board, category picker, stats and staff dashboard, from the design canvas. Rows show the category, a text-only status chip, the place and the clock, with "Held by" only when it is not the barangay. The category picker is two columns, icon and name. Stats are one ledger row per category. The staff dashboard has two big numbers and one weekly line, and Acknowledge and Pass on share a row.
- **Decided:** the board intro line and the category hints are not shown (the hints stay for screen readers). The barangay filter applies on change; Apply shows only without JavaScript. Dictionary: added `action.referShort`.

## Fri, Dec 4

- **Built:** River Map teal tokens with Bricolage Grotesque and Figtree (PR #11). In-app camera with a fallback to the phone's camera app, location checks that warn staff, and referral from dashboard rows (PR #13, which replaced #12). Then a landing page, the board moved to `/board`, one sign-in at `/signin`, a resident page at `/me`, office dashboard tabs and an activity log, with Lexend and Public Sans (PR #14). All still on the demo store. 183 tests, typecheck, lint and build pass on `main`.
- **Broke:** PR #13 saw `/report` stay on "Loading…" in a preview browser; it loaded on a local dev server after PR #14. A dev server left running while `main` was pulled showed `getRole is not a function`; a fresh server loaded cleanly.
- **Not done:** Sprint 1 (Supabase connection) is not on `main`. The two new migrations are not applied, and the camera has not been tried on a real phone. The build guide's board-rules migration needs a new number, because `20261204000000` is now the photo location one.
- **Docs:** brought `CLAUDE.md`, `BUILD-GUIDE.md` and `DESIGN.md` in line with `main` after PR #14.
- **Decided:** residents' reports use the camera only; staff may still pick a file when closing. The empty Hiligaynon toggle is hidden until labels exist. Open: whether the resident page fits the "no citizen accounts" scope rule, and the live URL.

## Thu, Dec 3

- **Built:** README aligned with the project description and the repo (PR #9). Added `BUILD-GUIDE.md`, the sprint plan to Demo Day (PR #10). Submitted Milestone 1.
- **Broke:** `takda.vercel.app` belongs to an unrelated app.
- **Decided:** the build guide proposes decisions D1 to D8, including cutting the offline queue; the team follows them unless the PM changes one.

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
- AI integration was cancelled (Dec 9). The AI stubs, the urgency rule, `AI_ENABLED` and the AI rules in CLAUDE.md are gone. Rules decide everything.
- Feature freeze on Dec 7. After that, only fixes.

## Dec 9

- Built reused-photo detection (after the freeze, at Theodore's request to be confirmed): the server hashes each stored photo (dHash, `sharp`), the database compares by Hamming distance (6 bits or fewer) and sets `photo_reused`. It flags and never blocks. Migration `20261208000000_reused_photo.sql` changes `close_report`; run `npx supabase db push` only after telling Alexander.
- Staff can no longer choose a file for the after (or missing before) photo: camera only, checked again on the server. The file picker code in `PhotoField` is deleted.
- Removed all AI code and docs.
- Built withdraw (after the freeze, at the team's request): a resident can withdraw a report from its page, from the phone that filed it, while it is Received and unconfirmed; a confirming phone can take its confirmation back. It is a withdrawal, not a delete: `withdrawn_at` is set, a `withdrawn` event is logged, and the public views, board, stats, office stats and staff actions all skip it. Migration `20261209000100_withdraw_report.sql`; run `npx supabase db push` only after telling Alexander. Not yet tried against the live database or at phone width.
- Added demo barangay logins for Bito-on (`barangay3@takda.test`) and Dungon B (`barangay4@takda.test`). They exist on the project that `.env.local` points to; the seed creates them on a fresh database, and the README lists them.
- Added one shared `Select` for every dropdown (custom arrow, long names cut with an ellipsis, 44 px high, checked at 320 px).
- "Something else" now requires a note: a box under the category tiles, the shared schema, and a database trigger (`20261209000000_other_needs_note.sql`, a trigger rather than a CHECK so older "other" reports can still be acknowledged and closed). Run `npx supabase db push` only after telling Alexander.
- Decided: road damage that a barangay cannot repair stays with the current rules. Potholes default to the barangay, which refers them to the city office with a public note; the clock never resets. No change to the default responder.
- Broke: one run of the database tests failed all at once while the build ran beside it, and passed on a re-run. Not tracked down.

## Dec 10

- Reviewed the README against what shipped: camera-only staff photos, photo checks, withdraw and the seed counts. Migrations for reused photo, "something else" note and withdraw are now on production.
- Tested the live site end to end (file, merge, refer, close, "Still broken", withdraw) and deleted the test data afterwards.

## Dec 12

- Versioned the demo video sources (capture scripts, composition builder, notes). Recordings and build output are gitignored.
- Demo capture scripts: record-file marks the attempt before sending, record-staff fails if the action is refused, and ESLint skips video/.

## Dec 23

- Built a preloader (after the freeze, for Theodore to confirm): the logo's clock hands swing while a page, a map or a report is loading. One new dependency, GSAP, about 28 KB compressed. It is never in a page's first download: the landing page and board fetch it as they start, other pages once idle, and not at all under reduced motion or data saving.
- Broke and fixed: during a navigation React holds back state changes until the new page is ready, so the 10-second give-up never showed when the server hung. The wait now lives in a small store outside React.
- Decided: no Next.js `loading.tsx`, because missing reports would answer 200 instead of 404.
