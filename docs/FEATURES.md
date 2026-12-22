# Takda feature map

Where each feature lives, so you know which file to open when something needs fixing.

- **Built**: working and covered by tests.
- **Skeleton**: the files exist but do nothing yet. Screens show "Not built yet", and most functions throw an error that names the feature.
- Every skeleton file starts with `FEATURE: <name> | OWNER: <person> | STATUS: skeleton`. Search for `FEATURE: stats` to find all files of one feature, and update the status when you build it.
- `npm test` fails if this page links to a missing file or leaves out a tagged one.

## Find the problem

| What is wrong | Start here |
| :--- | :--- |
| A report cannot be filed | [Report filing](#report-filing-report-filing) |
| The pin is in the wrong place | [Report filing](#report-filing-report-filing): longitude comes first |
| A report went to the wrong responder | [Referral](#referral-between-responders-referral) |
| The board does not show or update | [Public board](#public-board-public-board) |
| A clock shows the wrong time | [Clock](#clock-live-clock) |
| Staff cannot sign in | [Staff login](#staff-login-staff-login) |
| Staff get "report not held by you" | [Database and status rules](#database-and-status-rules-database): check the profile's responder and barangay |
| A report cannot be closed | [Database and status rules](#database-and-status-rules-database): both photos are required, and it must be Acknowledged |
| A photo will not upload | [Photos](#photos-photos) |

## Overview

| Feature | Priority | Owner | Status | Team date |
| :--- | :--- | :--- | :--- | :--- |
| Database and status rules | Must | Alexander | Built, not yet applied to Supabase | Nov 28 |
| Clock | Must | Alexander, Nizon | Rules built, screen skeleton | Dec 2 |
| Report filing | Must | Nizon, Alexander | Built | Nov 30 |
| Photos | Must | Nizon, Alexander | Built | |
| Location check | Must | Nizon | Built | Dec 3 |
| Public board | Must | Nizon | Skeleton | Dec 2 |
| Staff login | Must | Alexander | Skeleton | |
| Staff dashboard | Must | Nizon | Built | Dec 2 |
| Duplicate merging | Must | Alexander | Skeleton | Dec 3 |
| Spam limit | Must | Alexander | Skeleton | Dec 3 |
| Neutral stats | Must | Nizon | Skeleton | Dec 5 |
| Referral | Should | Nizon, Alexander | Built | Dec 3 |
| Barangay filter | Should | Nizon | Skeleton | |
| Offline queue | Should | Nizon | Skeleton | |

Feature freeze is Dec 7.

## Database and status rules `database`

Tables, access rules, forward-only status, photo proof, event history.

- [Schema migration](../supabase/migrations/20261201000000_schema.sql). Change it with a new migration once it has been applied.
- A report in the "other" category must have a note: [migration](../supabase/migrations/20261209000000_other_needs_note.sql), [tests](../tests/db/otherNeedsNote.test.ts)
- Pilot rules: proof must be a stored, unused photo; one original per problem; a phone never confirms its own report: [migration](../supabase/migrations/20261222000000_pilot_hardening.sql)
- Rights of the app server, for new Supabase projects: [migration](../supabase/migrations/20261222000300_server_grants.sql), [tests](../tests/db/newProject.test.ts)
- Staff and moderation rules: [event kinds](../supabase/migrations/20261222000100_moderation_kinds.sql), [migration](../supabase/migrations/20261222000200_moderation.sql)
- [Status rules](../src/lib/rules/status.ts), [default responder](../src/lib/rules/responder.ts)
- [Input and row types](../src/lib/schemas/report.ts)
- Tests: [security](../tests/db/security.test.ts), [status and referral](../tests/db/status.test.ts), [SQL and TypeScript match](../tests/db/parity.test.ts)
- Lists that can outgrow one answer from Supabase are read [page by page](../src/lib/data/readAll.ts) ([tests](../src/lib/data/readAll.test.ts)).
- Test setup: [local database](../tests/db/harness.ts), [test data](../tests/db/fixtures.ts)

## Clock `live-clock`

The database calculates the age. The browser adds only the time since it fetched.

- [Clock rules](../src/lib/rules/clock.ts), with [tests](../src/lib/rules/clock.test.ts)
- `age_seconds` in the [schema migration](../supabase/migrations/20261201000000_schema.sql), with [tests](../tests/db/clock.test.ts)
- [Clock component](../src/components/LiveClock.tsx), drawn as plain figures
- [Register](../src/components/register/Register.tsx): the clock in tabular figures, with its [unit model](../src/components/register/registerModel.ts) and [tests](../src/components/register/registerModel.test.ts)
- [Shared 1 second timer](../src/components/register/tickStore.ts) and the [plain-DOM register for map pins](../src/components/register/registerDom.ts)
- [Readout](../src/components/Readout.tsx) and [readout strip](../src/components/ReadoutStrip.tsx): still figures for stats and counts

## Report filing `report-filing`

A resident picks a category and barangay, drops a pin, adds a photo and a note.

- Screen at `/report`: [page](../src/app/%28public%29/report/page.tsx), [form](../src/app/%28public%29/report/ReportForm.tsx), [done](../src/app/%28public%29/report/done/page.tsx), [pin picker](../src/components/PinPicker.tsx), [electrical warning](../src/components/ElectricalWarning.tsx)
- Map helper: [Leaflet setup](../src/components/map/leafletBase.ts), [Iloilo box](../src/lib/rules/geo.ts)
- A send that gets no answer [keeps the form](../src/app/%28public%29/report/sendReport.ts) and asks the resident to try again.
- Server: [action](../src/app/%28public%29/report/actions.ts), [insert](../src/lib/reports/fileReport.ts), [device hash](../src/lib/reports/device.ts)

## Photos `photos`

- [Photo field with the in-app camera](../src/components/PhotoField.tsx), [server check](../src/lib/schemas/photo.ts), [size rules](../src/lib/photos/fit.ts), [storage path](../src/lib/photos/photoUrl.ts)
- Residents filing a report use the in-app camera only. Staff closing a report use the camera too: no file picker, no gallery.
- The in-app camera needs a secure page. When it cannot start (a plain `http://` address, a refused camera or no webcam), the resident can open the phone's own camera app through a `capture` input, which is still the camera, not the gallery.
- The form asks for the phone's position once and watches it, so the pin is checked as it moves; only the distance to the pin is stored, and staff see whether the photo was taken where the report says. [Migration](../supabase/migrations/20261204000000_photo_location.sql)
- [Check and resize in the browser](../src/lib/photos/preparePhoto.ts)
- Reused-photo check: the server hashes every stored photo ([difference hash](../src/lib/photos/photoHash.ts), [tests](../src/lib/photos/photoHash.test.ts)) and the database compares the hashes and sets `photo_reused`, shown to staff as a warning that never blocks. [Migration](../supabase/migrations/20261208000000_reused_photo.sql)
- [Upload on the server](../src/lib/photos/uploadPhoto.ts), after the file is [re-encoded without its metadata](../src/lib/photos/cleanPhoto.ts) ([tests](../src/lib/photos/cleanPhoto.test.ts)). A photo is taken back only when the database [clearly refused](../src/lib/data/refused.ts) its report ([tests](../src/lib/data/refused.test.ts)).
- [Storage notes](../supabase/drafts/photo_storage.sql)

## Location check `location-check`

The pin is stored with `far_from_pin` when it is far from the barangay centre, and a photo taken
with the file picker is stored with `photo_in_app` false (only the demo seed has one now). Staff see
a warning for those. The pin must also be within 15 m of the phone's position, plus up to 30 m for
the phone's own accuracy: the form refuses a pin further away, and the server checks it again, so nobody can file
about a place they are not at.

- [Distance rules](../src/lib/rules/geo.ts)
- [Migration](../supabase/migrations/20261203000000_location_check.sql)

## Public board `public-board`

- The front door at `/` is the landing page: [page](../src/app/%28landing%29/page.tsx), [its shell](../src/app/%28landing%29/layout.tsx), scenes [hero](../src/components/landing/HeroScene.tsx), [longest wait](../src/components/landing/WaitScene.tsx), [proof](../src/components/landing/ProofScene.tsx) with its [3D street](../src/components/landing/ProofRoad.tsx) ([scene](../src/components/landing/proofScene3d.ts), [timeline](../src/components/landing/proofTimeline.ts) with [tests](../src/components/landing/proofTimeline.test.ts)) with its [duplicates](../src/components/landing/MergeScene.tsx), [offices](../src/components/landing/OfficeScene.tsx), [close](../src/components/landing/CloseScene.tsx), plus the [city drawing](../src/components/landing/CityPlane.tsx), [report button](../src/components/landing/FileReportLink.tsx), [pause control](../src/components/landing/MotionToggle.tsx), [header watcher](../src/components/landing/HeaderWatch.tsx), [board read](../src/components/landing/readOpenReports.ts), [clock labels](../src/components/landing/labels.ts) with [tests](../src/components/landing/labels.test.ts) and [projection](../src/lib/rules/project.ts). The drawing is made once by `scripts/city-lines.mjs`.
- `/board` is the live clock map, and `/board?view=list` is the plain list without the map. It reads the board through one server loader in a full-bleed map shell: [board](../src/app/%28map%29/board/page.tsx), [map layout](../src/app/%28map%29/layout.tsx), [loader](../src/components/map/MapScreen.tsx), [app shell](../src/components/map/MapApp.tsx), [header clock](../src/components/map/HeaderClock.tsx), [clock map](../src/components/map/ClockMap.tsx), [pin](../src/components/map/pinDom.ts), [pin type](../src/components/map/mapTypes.ts), [report card](../src/components/map/ReportCard.tsx), [counters](../src/components/map/StatusCounters.tsx), [list row](../src/components/map/MapRow.tsx), [small map](../src/components/ReportMap.tsx), [barangay filter](../src/components/BarangayFilter.tsx). The story page lives at `/about`: [page](../src/app/%28public%29/about/page.tsx), [styles](../src/app/styles/about.css). Sign-in, public pages and dashboards each use their own shell: [shell](../src/components/SiteShell.tsx), [logo](../src/components/Logo.tsx), layouts for [auth](../src/app/%28auth%29/layout.tsx), [public](../src/app/%28public%29/layout.tsx) and [staff](../src/app/%28staff%29/layout.tsx). Also: [row](../src/components/ReportRow.tsx), [status stamp](../src/components/StatusStamp.tsx), [category icon](../src/components/CategoryIcon.tsx), [bottom nav](../src/components/BottomNav.tsx), [not found](../src/app/not-found.tsx), [not found body](../src/components/NotFoundMessage.tsx), [public not found](../src/app/%28public%29/not-found.tsx), [staff not found](../src/app/%28staff%29/not-found.tsx), error pages ([body](../src/components/ErrorMessage.tsx), [public](../src/app/%28public%29/error.tsx), [staff](../src/app/%28staff%29/error.tsx), [any layout](../src/app/error.tsx), [root layout](../src/app/global-error.tsx)), [auto refresh](../src/components/AutoRefresh.tsx)
- [Data](../src/lib/data/publicReports.ts)
- Open: live updates need a design. The public cannot read the `reports` table, so a Realtime subscription to it delivers nothing. Until then the board re-reads itself every minute.

## Report detail `report-detail`

- Screen at `/reports/[id]`: [page](../src/app/%28public%29/reports/%5Bid%5D/page.tsx), [timeline](../src/components/Timeline.tsx), [photos](../src/components/ProofPhotos.tsx)

## Fix check `fix-check`

Staff close reports with proof. A resident who filed or confirmed a fixed report can say it is still broken. It adds to a public count and nothing else: no reopening, no status change, the clock stays stopped.

- Screen: the "Did the fix hold?" block on [report detail](../src/app/%28public%29/reports/%5Bid%5D/page.tsx), from [the component](../src/components/StillBroken.tsx)
- Server: [action](../src/app/%28public%29/reports/%5Bid%5D/actions.ts), [data](../src/lib/data/fixFlags.ts)
- Staff see the count on the report page and in the Done list.
- Database: [migration](../supabase/migrations/20261206000000_still_broken.sql), with [tests](../tests/db/stillBroken.test.ts). The database decides who may flag.
- Open: needs Theodore's approval (outside the Must and Should lists), and it is a count only, so it never ranks an office.

## Resident dashboard `resident-dashboard`

A resident sees the reports filed from this phone, found by the scrambled device code. No name or number is kept.

- Dashboard menu: [dashboard nav](../src/components/DashboardNav.tsx).
- Screen at `/me`: [page](../src/app/%28public%29/me/page.tsx), [data](../src/lib/data/residentReports.ts)

## Staff login `staff-login`

- One sign-in for residents and offices at `/signin`: [page](../src/app/%28auth%29/signin/page.tsx), [form](../src/components/LoginForm.tsx). Demo accounts sign in with one tap. `/staff/login` redirects there: [old address](../src/app/%28staff%29/staff/login/page.tsx).
- Clients: [server](../src/lib/supabase/server.ts), [browser](../src/lib/supabase/browser.ts). Session refresh: [proxy](../src/proxy.ts). Account lookup and sign-in: [staff auth](../src/lib/auth/staff.ts), [demo accounts](../src/lib/auth/demoAccounts.ts), offered only when `DEMO_LOGINS=on` ([rule](../src/lib/rules/demoLogins.ts), [tests](../src/lib/rules/demoLogins.test.ts)).
- A login can act only if it has a row in the `profiles` table.
- The city office adds barangay staff at `/staff/accounts`, picking the barangay by typing: [page](../src/app/%28staff%29/staff/accounts/page.tsx), [form](../src/app/%28staff%29/staff/accounts/AccountForm.tsx), [action](../src/app/%28staff%29/staff/accounts/actions.ts), [input rules](../src/lib/schemas/staffAccount.ts), [barangay lookup](../src/lib/rules/staffAccounts.ts) with [tests](../src/lib/rules/staffAccounts.test.ts). Only an administrator (`profiles.is_admin`, set by hand in SQL) may create; the demo logins are not administrators.
- An administrator can disable or enable a barangay login, or set a temporary password, which signs that login out everywhere: [list](../src/app/%28staff%29/staff/accounts/AccountList.tsx), [data](../src/lib/data/staffAccounts.ts). The database function `active_profile` decides who counts as signed in.

## Staff dashboard `staff-dashboard`

Acknowledge, pass on, and close with proof.

- Screen at `/staff`: [page](../src/app/%28staff%29/staff/page.tsx), [report](../src/app/%28staff%29/staff/reports/%5Bid%5D/page.tsx), [close form](../src/app/%28staff%29/staff/reports/%5Bid%5D/CloseForm.tsx), [shared action helper](../src/app/%28staff%29/staff/act.ts), [submit button](../src/components/SubmitButton.tsx)
- [Data](../src/lib/data/staffReports.ts), [error codes](../src/lib/data/staffErrors.ts), [actions](../src/app/%28staff%29/staff/actions.ts)
- Database functions `acknowledge_report` and `close_report` are built.
- [Message slip](../src/components/Notice.tsx) for flash messages and location warnings (never blocks).
- Each dashboard row has the same folded referral form as the report page: [refer form](../src/components/ReferForm.tsx).
- Frame: a full-height sidebar with the logo, three groups and who you are, plus a top bar with breadcrumb, search and the waiting count ([shell](../src/components/DashboardShell.tsx)). CSV export of the office's reports with the list filters: [route](../src/app/%28staff%29/staff/export/route.ts), [CSV rules](../src/lib/rules/csv.ts).
- Layout: a sidebar in three groups (Work, Insights, Records) with a count badge on Reports ([nav](../src/components/DashboardNav.tsx)), and a breadcrumb above each page ([crumbs](../src/components/DashboardCrumbs.tsx)). The overview shows a weekly chart ([chart](../src/components/WeeklyChart.tsx)) and open reports by category ([bars](../src/components/CategoryBars.tsx)).
- Sidebar pages, all limited to the reports the office holds: [overview](../src/app/%28staff%29/staff/page.tsx), [reports with filters](../src/app/%28staff%29/staff/reports/page.tsx) ([filter form](../src/components/ReportFilterForm.tsx), [filter rules](../src/lib/rules/reportFilter.ts)), [map](../src/app/%28staff%29/staff/map/page.tsx), [analytics](../src/app/%28staff%29/staff/analytics/page.tsx) ([data](../src/lib/data/officeStats.ts), SQL functions `office_category_stats` and `office_weekly`), [audit log](../src/app/%28staff%29/staff/audit/page.tsx) ([filter rules](../src/lib/rules/auditFilter.ts)). `/staff/activity` redirects to the audit log: [old address](../src/app/%28staff%29/staff/activity/page.tsx).
- Every office uses the same dashboard with its own scope line, tabs (To do, Passed to us, Done) and four counts. The audit log lists the office's own steps from the append-only events. There are no response times and no comparison between offices.

## Referral between responders `referral`

- [Action](../src/app/%28staff%29/staff/referActions.ts), [form](../src/components/ReferForm.tsx)
- Database function `refer_report` is built. A referred report keeps its status and its clock.
- Staff pass a report on from the staff dashboard or the report page, and the public board and report page show who holds it.

## Duplicate merging `duplicates`

- [Notes for the migration](../supabase/drafts/duplicates.sql)

## Spam limit `spam-limit`

- [Device hash](../src/lib/reports/deviceHash.ts)
- [Notes for the migration](../supabase/drafts/spam_limit.sql)

## Neutral stats `stats`

- Screen at `/stats`: [page](../src/app/%28public%29/stats/page.tsx)
- [Data](../src/lib/data/stats.ts)

## Withdraw a report `withdraw`

A resident can withdraw a report they filed by mistake: only from the phone that filed it, only while it is Received, and only if no one else has confirmed it. A phone that only confirmed a report can take its confirmation back. The row and its events stay; the report leaves every public and staff list.

- [Migration](../supabase/migrations/20261209000100_withdraw_report.sql), [tests](../tests/db/withdraw.test.ts)
- [Data access](../src/lib/data/withdraw.ts), [button](../src/components/WithdrawReport.tsx)
- Action: [reports/[id]/actions.ts](../src/app/%28public%29/reports/%5Bid%5D/actions.ts)

## Hide a report or photo `moderation`

An administrator hides the photos of a report, or the whole report, with a fixed reason, and can restore it. Nothing is deleted, no status or clock changes, and the reason and the totals are public.

- Screen at `/staff/moderation`: [page](../src/app/%28staff%29/staff/moderation/page.tsx), [card](../src/app/%28staff%29/staff/moderation/ModerationCard.tsx), [actions](../src/app/%28staff%29/staff/moderation/actions.ts), [id from a link](../src/lib/rules/reportId.ts) ([tests](../src/lib/rules/reportId.test.ts))
- [Data](../src/lib/data/moderation.ts), [moving files to the private bucket](../src/lib/photos/hiddenPhotos.ts)
- Database: [event kinds](../supabase/migrations/20261222000100_moderation_kinds.sql), [migration](../supabase/migrations/20261222000200_moderation.sql), [tests](../tests/db/moderation.test.ts)

## Privacy page `privacy`

- Screen at `/privacy`: [page](../src/app/%28public%29/privacy/page.tsx). The contact comes from `PRIVACY_CONTACT`. It describes what the code stores and shows, so change them together.

## Barangay filter `barangay-filter`

- [Component](../src/components/BarangayFilter.tsx)
- [Shared dropdown](../src/components/Select.tsx)

## Preloader `preloader`

The Takda mark with its hands swinging while something loads. No `loading.tsx` on purpose: it would answer missing reports with 200 and strand visitors without JavaScript.

- Drawing and GSAP motion: [TakdaLoader](../src/components/loader/TakdaLoader.tsx), [loaderMotion](../src/components/loader/loaderMotion.ts), [loadMotion](../src/components/loader/loadMotion.ts), [styles](../src/app/styles/loader.css)
- Between pages: [route start signal](../src/instrumentation-client.ts), [rules](../src/components/loader/routeWait.ts), [RouteLoader](../src/components/loader/RouteLoader.tsx)
- Landing page map: [OpeningLoader](../src/components/loader/OpeningLoader.tsx)
- Tests: [routeWait.test.ts](../src/components/loader/routeWait.test.ts)

## Labels `language`

Every visible string, in English.

- [Dictionary](../src/lib/i18n/dictionary.ts), [server](../src/lib/i18n/server.ts), [client](../src/lib/i18n/client.tsx)

## Offline queue `offline-queue`

- [Queue](../src/lib/offline/reportQueue.ts)

## Shared pieces

- [Not-built error](../src/lib/notImplemented.ts)
- Design tokens: [globals.css](../src/app/globals.css)
- [App layout](../src/app/layout.tsx), [environment variables](../.env.example), [CI](../.github/workflows/ci.yml)
