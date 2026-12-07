---
version: 1
slug: "src-app-landing-page-tsx"
primary_target: "src/app/(landing)/page.tsx"
related_targets: ["src/app/styles/landing.css"]
---

# Surface brief: the public landing page (/)

Mode: persuade. Direction pinned by the user: cinematic, in the app's own light colours (a dark version was rejected); it overrides seed c3d4a48f.

Audience: residents of Iloilo City first, Demo Day judges second. Action: File a report, which opens the live map (/board).
Proof: real board reports on real city streets, the live clock, the real duplicate and proof rules. Every pin and clock is a real report from the board. No invented results. (The app-wide sample-data strip was removed on Dec 7 at the owner's request.)

## Direction contract
THESIS: The live board map as a film: every open report is a pin still counting. Refuses the hero, feature cards, steps and FAQ stack.
OWN-WORLD: DESIGN.md as shipped: white cards floating over a light street map, black pill buttons, status colours as the only colour, Figtree.
STORY: Reports wait unseen; Takda shows the wait; only proof stops it; file one.
FIRST VIEWPORT: Flat street map (a 3D tilt flickered on real hardware and was removed on Dec 8) filling the screen with live report pins; white card on the left (bottom on a phone) with headline and File a report.
FORM: Six scroll scenes; peak is the example pothole whose clock climbs with the scroll and freezes when the after picture wipes in. Native CSS scroll timelines. Seed c3d4a48f (overridden).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
