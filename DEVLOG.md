# Takda devlog

A few lines each working day: what was built, what broke, what was decided. Newest day first. Dates are Philippine time.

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
