---
version: 1
slug: "src-app-landing-page-tsx"
primary_target: "src/app/(landing)/page.tsx"
related_targets: ["src/app/(public)/board/page.tsx"]
---

Scope: Takda's whole public and staff app, led by the live clock map at `/` (and `/board`). Visitor mode: Persuade on first viewport (judges, residents), Operate everywhere after (residents filing, staff closing).

Audience and job: Iloilo residents on phones in daylight; staff on dashboards; a projector at Demo Day. Job: see every open report counting, open one, file one. One main action: File a report.

Proof and content: seeded demo reports (17, labelled demo), status words Received / Acknowledged / Fixed, before and after proof photos. No invented results.

Constraints: CLAUDE.md domain and UI rules; logo (ring and hand) stays; neutral stats; OSM credit visible; 320 px, 44 px targets; dictionary labels; no new dependencies.

Memorable moment: a city of registers whose wheels roll as reports age; a new report's register starting from zero.

Unresolved: Hiligaynon labels for new keys; Theodore's OK on feature-freeze timing.

## Direction contract

THESIS: Takda is a city of running registers. The map is the front door; every pin is a small register whose wheels roll as a report ages, and a report ends only when it is sealed with proof. Refuses the category default (light map, coloured dots, sidebar list) and its dark command-centre opposite.

OWN-WORLD: galvanized-steel ground (#e3e7e6), bakelite-black housings (#151817), white register wheels with black digits, aluminium disc with one black mark, crimped seal tags. Seal colours carry status: Received amber #e3a200, Acknowledged reader-blue #2155a3, Fixed seal-green #157a3c. Nameplate caps in Barlow Condensed, digits in Barlow Semi Condensed tabular, body Public Sans. Whole-cell grid, hairline chrome, 6px housings, 2px wheel windows.

STORY: A visitor lands on Iloilo with every open report visibly counting. They understand every report gets a clock, tap a register to see its card and proof, and file their own.

FIRST VIEWPORT: full-bleed steel-tinted Iloilo map under a thin bakelite header. Desktop: nameplate panel at left (wordmark, tagline, three status wheel counters, File a report, How it works), list panel at right, collapsible. Phone: map fills the screen; bottom sheet peeks with counters and File a report, expands to the list. Pins are registers readable across a room.

FORM: The Meter, candidate 6 of 7 on the grounded list; seed key fad0cb58. Raises: total material commitment (one-bit desktop); hard clunk state changes, no fades (rebel menu); whole-cell grid (azulejo); the map owns the space with thin chrome (fashion flagship); restyled city ground, not stock tiles (sleeping city). Signature interaction: odometer roll of register digits; disc turns on open reports; seals clunk on.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
