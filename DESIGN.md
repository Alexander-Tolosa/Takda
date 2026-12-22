---
name: Takda
description: A public response clock for civic reports in Iloilo City, drawn as a black and white map product.
colors:
  surface: "#ffffff"
  tint: "#f3f4f5"
  line: "#e3e4e8"
  ink: "#0b0b0d"
  ink-2: "#2b2c31"
  soft: "#5b5d66"
  on-strong: "#ffffff"
  received: "#a34a00"
  received-tint: "#fbeee2"
  acknowledged: "#1d54d6"
  acknowledged-tint: "#e8eefc"
  fixed: "#0a7350"
  fixed-tint: "#e2f2ec"
  danger: "#b3261e"
  danger-tint: "#fbeae9"
typography:
  clock: { fontFamily: "Figtree, system-ui, sans-serif", fontSize: "clamp(2.25rem, 11vw, 4rem)", fontWeight: 700, lineHeight: 1, letterSpacing: "-0.025em", fontFeature: "'tnum' 1" }
  h1: { fontFamily: "Figtree, system-ui, sans-serif", fontSize: "clamp(1.75rem, 5vw, 2.5rem)", fontWeight: 700, lineHeight: 1.15 }
  h2: { fontFamily: "Figtree, system-ui, sans-serif", fontSize: "clamp(1.25rem, 3.5vw, 1.5rem)", fontWeight: 700, lineHeight: 1.15 }
  body: { fontFamily: "Figtree, system-ui, sans-serif", fontSize: "1rem", fontWeight: 400, lineHeight: 1.6 }
rounded:
  card: "16px"
  field: "12px"
  control: "999px"
---

# Takda design

Tokens live in `src/app/globals.css`. Area styles: `src/app/styles/{map,report,staff}.css`.

## Idea

The map is the screen. Everything around it is white, black and quiet, so the only colour is a report's status, and the biggest thing after the map is the time it has waited.

## Colour

- Black (`ink`) is for text, main buttons and the current menu item.
- `received`, `acknowledged` and `fixed` mean status and nothing else. Always with an icon and the exact word.
- `danger` is for errors and hazards only.
- Light theme only. No gradients.

## Type

Figtree for everything, in sentence case. No all-capitals labels. Times use tabular figures.

## The clock

- **Large** (selected report, report page, longest wait): each number over its unit word, in the status colour.
- **Row** (lists): one line, `6d 05h 04m`, in black.
- **Compact** (crowded pins): largest unit only.
- The digits never roll or spin. (The preloader's clock hands do turn: see Loading.) Screen readers get one sentence that changes once a minute.

## Components

- **Pins:** solid status-colour pill with icon and time, white border, small tail on the exact spot. Selected pins are bigger with a ring. Overlapping reports become one black pill with an icon per status and a count.
- **Board header:** the landing page's frosted sheet over the top edge of the map. It lifts into a floating bar, in line with the panel, when the map is first touched, and stays there; while the map moves the sheet is solid, to keep dragging smooth. The plain list lifts it while scrolled. While the longest wait's big clock is out of sight, that wait runs on in the header as a white pill that opens its card. The same time is never shown large and small at once.
- **Map panel:** one floating white card on the left (PC), a bottom sheet (phone). Order: promise, File a report, longest wait, filters, list. The longest wait shows even with the sheet folded.
- **Filters:** a segmented control: grey track, chosen item raised in white.
- **Buttons:** 44 px pills. Black is the one main action; white with a hairline is everything else.
- **Surfaces:** 16 px corners, 1 px `line` border, one soft shadow for things that float.

## Loading

- One preloader everywhere, "Set the Time": the logo's outline draws itself, then both hands swing once round and settle on the logo's own time. Ink on white between pages, on the map grey over a map. Never a status colour.
- It shows only while something is really loading, and only after 300 ms, so a fast page never flashes it. It fades in and out in 200 ms.
- Four places: between pages (over the content, the menu stays usable), the landing page's map, the board's map, and the "Sending..." button (icon size, no words).
- Under reduced motion, with data saving on, or until GSAP has arrived, the still logo shows.

## Logo

A clock inside the map pin, in ink or white only, never a status colour. Files and rules: `design/logo/`.

## Landing page

`/` uses the same colours, type, cards and buttons as the board, with pins drawn like the board's. Its own parts: the city drawn from OpenStreetMap behind floating white cards, headings sized up for a first visit, and scroll scenes in `src/app/styles/landing.css`. The drawn pothole is always labelled as an example.

The hero map is alive: the city comes into focus, the open reports land oldest first with a ripple on the street, then the map drifts slowly and each pin pulses on its own beat. The oldest waits carry a running clock with seconds (`live` register size), chosen so labels never overlap (`src/components/landing/labels.ts`). A Pause motion button in the hero card stops the drift and pulses; the clocks keep running. Under reduced motion everything rests.

The header is a frosted sheet that lifts into a floating bar over the first scroll. Once the big clock of the longest wait has passed under it, that wait carries on in the header as a running clock in a white pill, so the same time is never shown large and small at once. This header and the board's are the only translucent surfaces and share one material (`.frosted` in `globals.css`); it turns solid where blur is unsupported or reduced transparency is asked for. Below 768 px the header's report button only appears after the hero's has gone. The whole page sits on the map grey, and the proof and duplicate scenes share the same streets.

The proof section is a small 3D street drawn with three.js (`ProofRoad.tsx`, `proofScene3d.ts`): scrolling fills a pothole with fresh asphalt, in step with the example clock (`proofTimeline.ts` shares its 22% and 70% stops). Shapes and textures are built in code from the colour tokens. three.js loads only near the section. A still poster of the finished repair (`public/landing/proof-poster.webp`) shows first, and stays under reduced motion, without WebGL, or on short screens.

## About page

`/about` is a page to read, deliberately calmer than the landing page: one column on white, the English headline beside a grey panel of equal height holding the mark and *takdang oras* set like a dictionary entry, small drawings of why reports go quiet, then one report's life along a single line. No city map, no giant type; the line filling with the scroll is its only motion. Styles: `src/app/styles/about.css`.

## Do not

- Black title bands, boxed digits, notched tags (the earlier "Meter" look).
- A coloured side stripe on cards or alerts.
- Any ranking, or red "worst" labels, in stats.
- Inter, Roboto, Arial or purple.
