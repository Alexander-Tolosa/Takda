---
name: Takda
description: A public response clock for civic reports in Iloilo City, drawn as a utility meter on a galvanized post.
colors:
  steel: "#e3e7e6"
  steel-2: "#d2d8d7"
  wheel: "#fbfbfa"
  bakelite: "#151817"
  bakelite-2: "#2a2f2e"
  soft: "#44504f"
  alu: "#aeb6b7"
  on-strong: "#ffffff"
  received: "#e3a200"
  received-tint: "#fbebb9"
  acknowledged: "#2155a3"
  acknowledged-tint: "#dce7f6"
  fixed: "#157a3c"
  fixed-tint: "#d8efdf"
  brick: "#b3342b"
  brick-tint: "#f6dcd9"
typography:
  clock:
    fontFamily: "Barlow Semi Condensed, system-ui, sans-serif"
    fontSize: "clamp(1.625rem, 8.2vw, 4.25rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0"
    fontFeature: "'tnum' 1"
  h1:
    fontFamily: "Barlow Condensed, system-ui, sans-serif"
    fontSize: "clamp(2rem, 6.5vw, 3.25rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "0.02em"
  h2:
    fontFamily: "Barlow Condensed, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 4.5vw, 2rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "0.02em"
  nameplate:
    fontFamily: "Barlow Condensed, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0.08em"
  button:
    fontFamily: "Barlow Condensed, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0.06em"
  stamp:
    fontFamily: "Barlow Condensed, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0.08em"
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  help:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
rounded:
  wheel: "2px"
  housing: "6px"
  control: "6px"
  disc: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  touch: "44px"
components:
  button-primary:
    backgroundColor: "{colors.bakelite}"
    textColor: "{colors.wheel}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.bakelite-2}"
  button-quiet:
    backgroundColor: "{colors.wheel}"
    textColor: "{colors.bakelite}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "44px"
  button-quiet-hover:
    backgroundColor: "{colors.steel}"
  button-danger:
    backgroundColor: "{colors.brick}"
    textColor: "{colors.on-strong}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "44px"
  field:
    backgroundColor: "{colors.wheel}"
    textColor: "{colors.bakelite}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
    height: "44px"
  panel:
    backgroundColor: "{colors.wheel}"
    textColor: "{colors.bakelite}"
    rounded: "{rounded.housing}"
    padding: "16px"
  housing:
    backgroundColor: "{colors.bakelite}"
    textColor: "{colors.wheel}"
    rounded: "{rounded.housing}"
    padding: "16px"
  register:
    backgroundColor: "{colors.bakelite}"
    textColor: "{colors.bakelite}"
    typography: "{typography.clock}"
    rounded: "{rounded.housing}"
  register-wheel:
    backgroundColor: "{colors.wheel}"
    textColor: "{colors.bakelite}"
    rounded: "{rounded.wheel}"
  stamp-received:
    backgroundColor: "{colors.received}"
    textColor: "{colors.bakelite}"
    typography: "{typography.stamp}"
    rounded: "{rounded.control}"
    height: "28px"
  stamp-acknowledged:
    backgroundColor: "{colors.acknowledged}"
    textColor: "{colors.on-strong}"
    typography: "{typography.stamp}"
    rounded: "{rounded.control}"
    height: "28px"
  stamp-fixed:
    backgroundColor: "{colors.fixed}"
    textColor: "{colors.on-strong}"
    typography: "{typography.stamp}"
    rounded: "{rounded.control}"
    height: "28px"
  notice-error:
    backgroundColor: "{colors.brick-tint}"
    textColor: "{colors.brick}"
    rounded: "{rounded.control}"
---

# Design System: Takda

## Overview

**Creative North Star: "The Meter"**

Takda looks like the utility meter on a house post: a galvanized-steel ground, black bakelite housings, white register wheels with black digits, an aluminium disc, and crimped seal tags. Every open report is a small register whose wheels roll like an odometer as it ages; a report stops only when it is sealed with proof. The map is the front door, and the whole city reads as a field of running registers, readable across a room on a phone in daylight or a projector at Demo Day.

The meter is a material, never a word. Interface copy says clock, waiting, and the three status words (Received, Acknowledged, Fixed); the word "meter" appears nowhere in the shipped UI. The system is a restyled city rather than a default light map with coloured dots and a sidebar, and it is also not a dark command centre: the ground is light steel, and black is reserved for housings, so black always means "a case holding a reading".

Density is moderate and mechanical. Chrome is thin (a bakelite header strip, hairlines in aluminium), edges are small (6px housings, 2px wheel windows), and state changes are instant clunks rather than fades. Neutral stats are stated as readouts (a register that shows a figure and does not run), never as rankings.

**Key Characteristics:**
- Light steel ground, black housings: contrast comes from material, not from colour.
- Status is a seal colour plus an icon plus the exact word; colour is never the only signal.
- Digits are tabular and live in white wheel windows inside a bakelite capsule.
- One shadow, soft and bakelite-tinted; everything else is a hairline, an inset, or a stacked edge.
- Motion is opt-in, small, mechanical, and always pausable.

## Colors

A cool, nearly neutral steel palette with one dark (bakelite), one paper white (wheel), and three seal colours that exist only to say what state a report is in.

### Primary
- **Bakelite Black** (`bakelite`): the housing colour. Primary buttons, registers, the header strip, the phone bottom bar and list sheet, body text on light grounds, the 4px top edge of ledgers. Text on steel is 14.3:1.
- **Wheel White** (`wheel`): the register wheel and the card. Panels, fields, quiet buttons, digit windows, and all text on bakelite (17.3:1).

### Secondary (the seals)
- **Amber Seal** (`received`): Received only. A fill behind bakelite text or icon (8.0:1): the Received stamp, pin seal, counter seal, and the demo-notice strip. Never used as text, and never as a bare graphic on a light ground; on bakelite it is allowed as a graphic accent (the report-pin register's underline, the pin-stem foot).
- **Reader Blue** (`acknowledged`): Acknowledged only, with white text (7.3:1). It is also the focus ring on light grounds.
- **Seal Green** (`fixed`): Fixed only, with white text (5.4:1). On a bakelite register it appears as a 2px inner seal edge (3.3:1) once the clock has stopped.

### Tertiary
- **Brick** (`brick`): errors and hazards only (the electrical warning, invalid fields, the danger button). White on brick is 6.1:1; brick on brick-tint is 4.7:1.

### Neutral
- **Galvanized Steel** (`steel`, `steel-2`): the page ground and its deeper step (hover fills, map container backing, scrollbar track).
- **Soft Slate** (`soft`): secondary text, help text, placeholders (6.7:1 on steel, 8.1:1 on wheel).
- **Aluminium** (`alu`): hairlines and ledger dividers on light grounds, units and the disc on dark housings (8.7:1 on bakelite). Not for text on light grounds.
- **Bakelite 2** (`bakelite-2`): the hover step of a bakelite control and the stacked edge behind a group register.
- **Tints** (`received-tint`, `acknowledged-tint`, `fixed-tint`, `brick-tint`): flat backgrounds for notices and states, always with bakelite text (14-15:1), brick text only on brick-tint.
- **On Strong** (`on-strong`): pure white for text on acknowledged, fixed, brick.

### Named Rules
**The Seal Rule.** Status colour appears on a seal tag, a pin seal, or a counter seal, together with its icon and exact word. Nowhere else carries a status colour.

**The Amber Rule.** Amber is a fill under bakelite ink. It is never a text colour and never a lone graphic on steel or wheel, because it fails contrast there.

**The Dark Ring Rule.** The focus ring is a 3px reader-blue outline on light grounds (5.8:1 on steel). On anything dark it must flip to wheel white (17.3:1) because blue on bakelite is only 2.5:1. Any new dark surface carries `surface-dark` or `housing`, or sets `--focus` to wheel.

## Typography

**Nameplate Font:** Barlow Condensed (600/700, system-ui fallback), used for headings, buttons, seal words and units.
**Digit Font:** Barlow Semi Condensed (600/700, tabular), used for register digits and counters only.
**Body Font:** Public Sans (variable, system-ui fallback).

**Character:** Stamped condensed capitals for anything that is a label on the machine, a slightly wider tabular face for the numbers in the windows, and a plain humane sans for sentences. All three are open source (SIL OFL) and credited in the footer and the README.

### Hierarchy
- **Clock** (700, `clamp(1.625rem, 8.2vw, 4.25rem)`, 1): the large register on report detail; scales with the viewport and stays inside 288px phone widths.
- **H1** (700, `clamp(2rem, 6.5vw, 3.25rem)`, 1.05, uppercase, 0.02em): one page title size on every page.
- **H2** (700, `clamp(1.5rem, 4.5vw, 2rem)`, 1.05, uppercase): section titles.
- **Nameplate** (700, 1.375rem, 0.08em, uppercase): stamped labels on housings and panels.
- **Button / Stamp** (700, 1.0625rem / 1rem, 0.06-0.08em, uppercase): controls and seal words.
- **Body** (400, 1rem, 1.6): running text; 16px is the floor in fields so iOS does not zoom. Secondary text is 0.875rem in soft slate.

### Named Rules
**The Stamped Caps Rule.** Uppercase and tracking belong to the nameplate face only (headings, buttons, seals, units). Body copy is never uppercased and never tracked.

**The Tabular Rule.** Every number that changes or lines up (ages, counts, counters) uses the digit face with tabular figures. Digits are never set in the body face.

## Layout

The map is full-bleed: a thin bakelite header, then a main that fills the remaining viewport (`100dvh`). Phone (under 48rem): the map fills the screen above a bakelite bottom sheet that peeks with the three status counters and the File a report action, grows to a card-sized sheet when a pin is open, and expands to 70% for the list; the phone bottom bar sits below it. Tablet and desktop (from 64rem): a nameplate panel floats over the left of the map (wordmark, tagline, three status counters, File a report, How it works) and the list panel is a 26rem column on the right that can be collapsed by its tab.

Inner pages (about, report, report detail, stats, staff, sign-in, resident) use a 6xl centred column with a single 24px (1.5rem) rhythm between sections and one page-title size. Spacing steps in use are 4, 8, 12, 16, 24px; sections never invent a fourth. Everything works from 320px; every tappable control is at least 44px tall, and pins carry an extra invisible touch margin so their hit area is 44px or more. Content is a whole-cell grid: counters are three equal columns, registers are fixed-width wheels, ledger rows have status and clock columns from the PC width.

On the map, registers whose boxes would collide are never shrunk into dots. They merge into one larger group register (the oldest open report seeds it) showing the seals present, the oldest age, and a count, with a second housing edge peeking behind it to read as a stack. Solo pins show days and hours, and minutes from 640px up; the compact form shows only the largest non-zero unit.

## Elevation & Depth

Depth is mostly material layering, not shadow. Surfaces are flat steel; housings are black; panels are white with a 1px aluminium border. The system has exactly one shadow, and it is soft: a hairline plus a long, low, bakelite-tinted drop. Everything else that looks raised is a ring (a wheel-white outline around pins so they read on any tile), an inset (the shade at the top and bottom of a wheel window, the window cut into a field), or a stacked offset edge in bakelite-2 behind a group register.

### Shadow Vocabulary
- **Lift** (`box-shadow: 0 1px 0 rgb(21 24 23 / 0.08), 0 12px 22px -14px rgb(21 24 23 / 0.5)`): pins, floating panels, map zoom keys, the selected map card.
- **Wheel shade** (`inset 0 0.14em 0.12em -0.1em` top and bottom, bakelite at 35%): makes a digit window read as a drum.
- **Field window** (`inset 0 2px 3px -2px rgb(21 24 23 / 0.3)`): inputs look cut into the housing.
- **Selected pin** (`0 0 0 3px wheel, 0 0 0 5px bakelite, lift`): a double ring, plus a taller stem and the full row, so selection is never colour alone.

### Named Rules
**The One Shadow Rule.** Only the Lift shadow casts. Never a hard offset, never a coloured glow. Raised-ness otherwise comes from rings and insets.

## Shapes

Small, engineered corners: 6px housings and controls, 2px wheel windows, fully round discs. The seal tag has a notch bitten from its leading edge by a circular mask (so what is behind it shows through) and a 2px leading corner against 6px trailing corners. Ledgers have a heavy 4px bakelite top edge with a 6px top radius, then aluminium hairlines between rows. Borders are 1px; the "selected" button state adds an aluminium inner line inside its bakelite border.

## Components

### Buttons
- **Shape:** 6px corners, 1px bakelite border, 44px minimum height, nameplate caps (1.0625rem, 0.06em).
- **Primary:** bakelite fill, wheel text. One per screen: File a report on the map.
- **Quiet:** wheel fill with a bakelite border; hover steps to steel. For secondary and header actions.
- **Selected:** bakelite fill with a stamped aluminium inner line; marks the chosen filter or view without competing with the primary.
- **Danger:** brick fill, white text; destructive only.
- **States:** hover, selected and pressed change instantly with no fade. Press is a 1px drop (`translateY(1px)`), a clunk, not a scale. Disabled is 50% opacity with a not-allowed cursor.

### Inputs / Fields
- **Style:** wheel fill, 1px bakelite border, 6px radius, 44px minimum height, 16px text, a soft inner shade at the top edge. Placeholder in soft slate.
- **Focus:** the 3px reader-blue outline with a 2px offset (wheel on dark surfaces).
- **Error:** brick border plus an inset brick line, with brick text beneath in 600 weight and an icon; never colour alone.

### Panels and Housings
A panel is a white card on steel with a 1px aluminium border; a housing is the black case with wheel text and a wheel focus ring. Neither is nested inside the other more than once. Do not build a grid of identical cards; use a ledger (hairline rows under a heavy top edge) for lists.

### Seal Tag (StatusStamp)
Notched display-caps tag, 28px minimum height: an icon (inbox for Received, eye for Acknowledged, badge-check for Fixed), then the exact word. Amber with bakelite ink; blue and green with white ink. Pins and counters repeat the same seal on a 2.25rem or 1.625rem tile.

### Navigation
A thin bakelite header strip: an amber demo-notice line, then the ring-and-hand mark with the wordmark in tracked caps, public links, language toggle (hidden until Hiligaynon is ready) and the Pause motion button. On phones a bottom bar carries the public links and the map screens leave room for it via `--bottom-nav-h`. Dashboards add their own tab menu under the logo on phones. A skip link and visible focus exist on every shell.

### The Register (signature component)
A bakelite capsule: an aluminium disc with one black mark, then groups of white wheel windows (days, hours, minutes, and seconds only on the large form while open), each group with a tiny aluminium unit label. Each wheel is a window 1.14em tall onto a vertical strip of 0-9 plus a spare 0; the strip slides to the digit like an odometer, and a 9 rolling to 0 rolls forward onto the spare 0 and then snaps back unseen. Sizes: large (clock), row (list rows and pins, 1.375rem, 1.625rem from 640px), compact (largest unit only). `data-open` turns the disc; `data-status="fixed"` stops it and adds the green seal edge. The same classes serve the React component and the plain-DOM map pins, so both look identical. A Readout is the same capsule without the disc turning or the ticking, used for statistics and counts, which are figures and not clocks; a still disc marks a stuck register (the not-found page). The digits are hidden from screen readers, which get one calm sentence that updates once a minute.

### Map Ground, Pins and Card
The Leaflet tiles are filtered into galvanized steel (grayscale, darkened, high contrast, a 4% steel cast) so land reads light steel and roads near white; the attribution control is outside the filtered pane, so credit stays readable. A pin is a seal tile plus a register plus an optional "+n" confirmation badge, on a 3px stem whose foot dot is the exact location, ringed in wheel white. Pins enter once on first load with a staggered 240ms clunk. Tapping a pin or group opens a white card with the register, status seal, and proof.

### Motion
Motion is opt-in and mechanical. The wheel roll (250ms ease-out-quart curve), the disc (a 14s linear turn, only while open), the pin and seal clunks, the skeleton sweep, and the summary chevron all live inside `prefers-reduced-motion: no-preference` and not `html[data-motion="paused"]`. The Pause motion button in the header (a visible, keyboard-operable control, WCAG 2.2.2) sets that attribute and remembers the choice; digits keep counting, only the roll and the disc stop. Button and state changes never animate colour or opacity.

## Do's and Don'ts

### Do:
- **Do** express status as seal colour plus icon plus the exact word Received, Acknowledged or Fixed, everywhere.
- **Do** put numbers in the digit face with tabular figures, and in a wheel window when they are a reading.
- **Do** use `.btn`, `.field`, `.panel`, `.housing`, `.ledger`, `.stamp`, `.reg` and the tokens in `globals.css` rather than hard-coded values.
- **Do** switch the focus ring to wheel on any dark surface (`surface-dark` or `housing`).
- **Do** keep every control at 44px or more and every layout working at 320px.
- **Do** gate any new animation behind `prefers-reduced-motion: no-preference` and `html:not([data-motion="paused"])`.
- **Do** write UI copy as clock, waiting and the status words; the meter stays a material.
- **Do** show statistics as neutral readouts by category.

### Don't:
- **Don't** use amber as text colour or as a bare graphic on steel or wheel.
- **Don't** use brick for anything except errors and hazards.
- **Don't** fade, scale or ease button and state changes; the press is a 1px drop.
- **Don't** add a second shadow style, a hard offset shadow, a glow, or a gradient fill.
- **Don't** shrink colliding pins into dots; group them into a register.
- **Don't** use Inter, Roboto, Arial or any other face outside the three above, and no purple.
- **Don't** rank barangays, offices or officials, or colour any statistic red as "worst".
- **Don't** let colour alone carry meaning: pair it with an icon, a word, or a shape.
- **Don't** put the word "meter" in interface copy.
