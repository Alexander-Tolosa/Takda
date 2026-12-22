# Pilot checklist

What to do before real residents use Takda, and what is still unproven. Written Dec 22, 2026. Tick a line only when someone has done it, and add their name.

**Do not run a pilot on the hackathon site.** Its database has staff logins with a public password. Hiding them on the sign-in page does not stop someone signing in through Supabase directly. Only a database that never had them is safe.

## 1. Approvals

- [ ] Theodore: the three features added after the freeze (hiding, staff login controls, privacy page).
- [ ] Alexander: reviews the four `20261222...` migrations, and is told before any `db push`.
- [ ] Theodore, Nizon and Deghne: the screens changed in their areas.
- [ ] The city office or barangays taking part agree, in writing, to answer reports.
- [ ] Someone who knows the Data Privacy Act of 2012 reviews `/privacy` and this plan. The text is a draft, not legal advice.

## 2. Decisions only the team can make

| Decision | Why it matters |
| :--- | :--- |
| Who answers removal requests, and how fast | `/privacy` tells people to ask. Someone must be there. |
| The contact shown on `/privacy` | Set `PRIVACY_CONTACT`. Until then the page says no contact is set. |
| How long reports and photos are kept | The app never deletes anything. |
| Whether hiding is enough, or some photos must be erased | Hiding moves the file to a private bucket. Erasing one needs a person with Supabase access. |
| Which barangays, for how long, and what stops the pilot | |

## 3. Set up the pilot project

Use a new Supabase project and a new Vercel project.

- [ ] Apply the migrations: `npx supabase db push`.
- [ ] Run `npm run seed -- --bucket-only`. It makes the public and the private photo buckets, and no demo logins or sample reports.
- [ ] Turn public sign-up **off** in Supabase Auth. It is on in the hackathon project.
- [ ] Set the Supabase Auth password rules, and check its sign-in limits. All staff sign-ins reach Supabase from Vercel's servers, so a limit per address is shared by everyone.
- [ ] Set the environment variables. Use a new `DEVICE_HASH_SALT`. Leave `DEMO_LOGINS` empty. Set `PRIVACY_CONTACT`.
- [ ] Make each administrator by hand ([README](../README.md#add-staff-accounts)). Make two, so one lost password does not lock the team out.
- [ ] Add Vercel Firewall rate limits for `POST /report` and `POST /signin`. Set them generously: phones on one mobile network can share an address. The limit of 5 reports an hour is per phone, and clearing cookies resets it.
- [ ] Turn on database backups. Restore one into a spare project and open the site against it. Backups of the database do not include the photo files, so copy those separately.

## 4. Must pass before launch

Everything below was tested on in-memory Postgres and against a small stand-in for Supabase, never on a real Supabase project. Do each step on the pilot project, on a real phone, **before** announcing it.

- [ ] File a report with the camera and location.
- [ ] Acknowledge it, then **close it with an after photo**. The new `close_report` reads Supabase's own `storage.objects` table. If the project does not allow that, every close fails.
- [ ] File the same problem twice from one phone, then once from another. Confirmations must read 1.
- [ ] Hide the photos of a report, then open the photo's old address in a private window. It must stop working. Note how long a saved copy lasts.
- [ ] Restore it, and check that the photo is back.
- [ ] Withdraw a report, and check the photo's old address.
- [ ] Sign in as barangay staff on a second phone. Disable that login. The phone must lose access on its next tap. Enable it: the phone must have to sign in again.
- [ ] Set a temporary password. The second phone must be signed out, and the old password must fail.
- [ ] Turn on flight mode and tap **Send report**. The form must keep the photo and the note.
- [ ] Run Supabase's security advisor and read every warning.

## 5. Merging this work into the hackathon site

The branches are stacked, so merge them in this order: `docs/claude-md-corrections`, `feat/demo-login-switch`, `fix/pilot-hardening`, `fix/pilot-reliability`, `feat/pilot-moderation`.

1. Set `DEMO_LOGINS=on` in Vercel **first**. Without it the demo buttons disappear.
2. Apply the migrations **before** the code is deployed. The new code reads columns the old database does not have, so staff could not sign in and `/stats` would fail. The old code works with the new database.
3. Run `npm run seed -- --bucket-only` to add the private bucket. It is safe on a database that has reports.
4. Give existing real city office accounts the right: `update public.profiles set is_admin = true where id = '<user id>';`. Never the demo city login.

**Rolling back:** leave the migrations in place and **leave hidden things hidden**: restoring them would publish private photos again. The old build does not know the new kinds of event and fails on any report that was ever hidden, so run this in the SQL editor first, then redeploy the old build in Vercel:

```sql
create or replace view public.public_report_events as
  select id, report_id, kind, from_responder, to_responder, public_note, created_at, hide_reason
  from public.report_events e
  where e.kind::text not in ('photos_hidden', 'photos_restored', 'report_hidden', 'report_restored')
    and not exists (select 1 from public.reports r where r.id = e.report_id and r.withdrawn_at is not null)
    and not exists (select 1 from public.public_hidden_reports h where h.id = e.report_id);
```

The old build has no page to hide or restore, so do not stay on it. Before going forward again, run the view from `20261222000200_moderation.sql`.

## 6. What was found

| Risk | Now |
| :--- | :--- |
| New Supabase projects no longer grant the app server its rights by default, so every report would have been refused | Fixed: the grants are written out and tested |
| Staff logins with a public password on the live database | Off unless `DEMO_LOGINS=on`. **Still open on the hackathon database.** |
| No way to take down a photo | Built |
| Anyone could fill the storage: photos were saved before the spam limit was checked | The limit is checked first, and a refused report's photo is removed. Needs the firewall limit too. |
| Lists silently stopped at 1,000 rows, and the office history failed with many reports | Fixed |
| A lost connection wiped the report form | Fixed |
| A withdrawn report's photo stayed public | Fixed for new withdrawals. Older ones move the next time anyone hides or withdraws something, or from `/staff/moderation`. |
| One phone could confirm its own report | Fixed |
| Staff could close a report with a made-up photo path | Fixed |
| Photos could carry their GPS position and other metadata | Fixed for new photos. Older files are unchanged. |
| Two reports of one problem at the same moment both became originals | Fixed |
| No protection against framing, and a cookie allowed on plain HTTP | Fixed |

## 7. Known limits

- The camera and location checks trust the browser. Someone with technical skill can fake both.
- Photos may show faces or plates. They are public until an administrator hides them.
- The distance between the phone and the pin is readable by anyone who queries the public database view. `/privacy` says so.
- The offline queue is not built. A resident with no signal has to try again.
- A hidden photo may stay in a browser's or network's saved copies for a while.
- Administrators cannot be disabled from the app. Use SQL: `update public.profiles set disabled_at = now() where id = '<user id>';`.

## 8. During the pilot

- [ ] Name one person who looks at new reports, `/staff/moderation` and the Vercel error log every day.
- [ ] Agree what stops the pilot: for example a private photo left public for more than a day, or closes that fail.
- [ ] Keep the emergency line visible. Takda is not one.
