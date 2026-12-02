# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: residents of Iloilo City who see a problem (pothole, dead streetlight, blocked drain, garbage, dangling wire, broken water pipe) and report it from a phone in seconds, with no account.

Secondary: responder staff who hold and close reports: barangay staff, city offices, the electric utility and the water utility. Each has its own login and sees only the reports it holds.

Judges and city leaders at Demo Day evaluate the product but are not its users.

## Product Purpose

Takda is a public response clock for civic reports. After a resident files a report with a map pin and a photo, a public clock starts, and it stops only when responder staff close the report with before and after photo proof. Success means residents can see where a report stands, staff see one problem instead of many repeats, and "closed" is checkable.

Built for Code 99: CSS Hackathon 2027, Track 2 (Smart Cities and Civic Tech). Demo Day is Dec 12, 2026.

## Positioning

Most report apps stop at a form. Takda treats a report as something with a set time attached. Three mechanisms a neighbouring product would not copy by default: duplicate merging (same category within 30 m becomes one report with confirmations), proof-to-close (the database refuses Fixed without both photos), and a server-side clock that cannot drift or reset.

## Operating Context

- Residents use phones, often on slow networks.
- Staff work from a dashboard, oldest report first, and acknowledge in two taps.
- At Demo Day the public board runs on a projector and a report filed on a phone appears live.
- The app must also run on standard school computers.
- Status moves forward only: Received, Acknowledged, Fixed. A referral between responders is saved as an event, and the clock never resets.

## Capabilities and Constraints

- Reports are anonymous. Only a hashed device id is kept, for rate limiting (5 reports per device per hour).
- Stats are median days open by category. Takda never ranks or labels barangays, officials, offices or companies.
- Takda is not an emergency line. Electrical reports tell residents to stay away from the wire and call the utility.
- Takda records referrals but does not message utilities. Real integration is a next step.
- AI features are limited, server-side only, and behind a feature flag. Rules decide urgency; AI may only suggest a category and a hazard flag. The app works fully without it.
- Hackathon rules: no political or religious themes, no NSFW content, no brand logos on the poster, no AI-generated poster art.
- Stack already chosen: Next.js, TypeScript, Supabase with PostGIS, Tailwind, Leaflet with OpenStreetMap, Vercel.
- Undecided: team name, final live URL (target takda.vercel.app), Demo Day time and venue.

## Brand Commitments

The name is Takda, from the Filipino and Hiligaynon idea of *takdang oras*, a set time. The tagline is "Every report gets a clock, and the clock stops only with proof." Status words are exactly Received, Acknowledged and Fixed, used everywhere. The existing visual system is documented in DESIGN.md.

## Evidence on Hand

- A working demo build with seeded Iloilo data.
- The README and the team command center describe the plan.

Absent, and not to be invented: any pilot or real-world result, any testimonial or real staff quote (Herminio's interview with barangay staff is pending), and a confirmed Hiligaynon meaning and spelling of "Takda" (to be checked with native speakers). All report data in the demo is seeded.

## Product Principles

1. Waiting must be visible: every report shows its clock to everyone.
2. Closing must be checkable: Fixed requires proof, enforced by the database.
3. Neutral, not shaming: measure service by category, never by person or office.
4. Fast and anonymous for residents: a report in under 30 seconds on one thumb.
5. Honest about limits: claim what the design makes possible, not results we have not measured.

## Accessibility & Inclusion

Text meets WCAG AA contrast. Every tappable control is at least 44 px tall.
