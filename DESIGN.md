---
name: Takda
description: A public response clock for civic reports in Iloilo City. Every report gets a clock, and the clock stops only with proof.
colors:
  wall: "#e8f1f0"
  paper: "#ffffff"
  ink: "#0b2e33"
  soft: "#3c5c60"
  rule: "#c6dad8"
  on-strong: "#ffffff"
  river: "#0d4a52"
  river-deep: "#083940"
  river-tint: "#d3ecef"
  ochre: "#b07a00"
  ochre-deep: "#5a4100"
  ochre-tint: "#fdecc0"
  slate: "#1d7380"
  slate-deep: "#0d4a52"
  slate-tint: "#d3ecef"
  brick: "#b3342b"
  brick-tint: "#f6dcd9"
typography:
  clock:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 11vw, 5.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Lexend, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.025em"
rounded:
  control: "0.5rem"
  card: "0.75rem"
  pill: "9999px"
  pin: "9999px"
spacing:
  touch: "2.75rem"
  stamp-x: "0.75rem"
  control-x: "1rem"
  field-x: "0.75rem"
components:
  button-primary:
    backgroundColor: "{colors.river}"
    textColor: "{colors.on-strong}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
    height: "{spacing.touch}"
  button-primary-hover:
    backgroundColor: "{colors.river-deep}"
  button-quiet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.river}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
    height: "{spacing.touch}"
  button-quiet-hover:
    backgroundColor: "{colors.river-tint}"
  button-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    height: "{spacing.touch}"
  button-danger:
    backgroundColor: "{colors.brick}"
    textColor: "{colors.on-strong}"
    rounded: "{rounded.control}"
    height: "{spacing.touch}"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0.5rem 0.75rem"
    height: "{spacing.touch}"
  stamp-received:
    backgroundColor: "{colors.ochre-tint}"
    textColor: "{colors.ochre-deep}"
    rounded: "{rounded.control}"
    padding: "0.125rem 0.75rem"
  stamp-acknowledged:
    backgroundColor: "{colors.slate-tint}"
    textColor: "{colors.slate-deep}"
    rounded: "{rounded.control}"
    padding: "0.125rem 0.75rem"
  stamp-fixed:
    backgroundColor: "{colors.river}"
    textColor: "{colors.on-strong}"
    rounded: "{rounded.control}"
    padding: "0.125rem 0.75rem"
---

# Design System: Takda

## Overview

**Creative North Star: "The River Map"**

Takda takes its colours from a map of the city read beside the Iloilo River: a sea-glass wall and a deep river teal for everything that matters. Its layout and type follow a national service page (after e.gov.ph): a banner that says what kind of site this is, plain sections, gently rounded controls, Lexend headings over Public Sans text. The system is calm, civic and plain. Nothing competes with the one thing that matters, the live clock counting how long a report has waited.

Density is moderate and list-led. Status is a stamp: a word, an icon and a colour together, so no one has to rely on colour alone. Fixed is the only solid stamp, because it is the only status that ends the clock.

The system is built for phones in the hand of a resident and for a projector in front of a judge. It must read at a glance at 320 px wide and from across a room.

**Key Characteristics:**
- Sea-glass wall, white surfaces, one deep teal. Shadows are soft and rare.
- One loud element per screen: the clock, in tabular Public Sans digits.
- Three status stamps with fixed colours and icons: Received (amber tint), Acknowledged (teal tint), Fixed (solid teal).
- Every tappable control is at least 44 px (2.75rem) tall.
- Neutral by design: it never ranks barangays or officials, and never uses red for "worst".

## Colors

A sea-glass neutral base, one deep teal, and a warm amber for "Received". Each colour does one job.

### Primary
- **River Teal** (#0d4a52): the main action button, quiet-button outlines, links, focus rings, the current menu item, the site banner and header rule, the Fixed stamp and pin, the clock hand in the logo. Deep variant (#083940) for hover. Tint (#d3ecef) for quiet highlights, hover, footer text and the Acknowledged stamp.

### Secondary
- **Amber Received** (#b07a00): Received, as a map pin and dot. The stamp is the tint (#fdecc0) with deep amber text (#5a4100, 8:1). White on the pin is 3.7:1, above the 3:1 floor for graphics.
- **Slate Acknowledged** (#1d7380): Acknowledged, as a map pin and dot. The stamp is the tint (#d3ecef) with river text (#0d4a52, 8:1).
- **Brick Alert** (#b3342b): errors, invalid fields, the destructive button, and the electrical-hazard warning. Tint (#f6dcd9). Never used to label an office or barangay as slow.

### Neutral
- **Sea-glass Wall** (#e8f1f0): the page background.
- **White** (#ffffff): the header, fields, panels and the bottom bar.
- **Deep Ink** (#0b2e33): text, field and button borders, selected views, the footer.
- **Soft Ink** (#3c5c60): secondary text, helper text, units (6.2:1 on the wall).
- **Rule** (#c6dad8): hairlines, panel borders and map roads.
- **Pure White** (#ffffff): text on strong fills (river, slate, brick, ink). Named `on-strong`.

### Named Rules
**The One Teal Button Rule.** Each screen has one solid teal button, the main action. Selected views and filters use ink instead, so teal stays the single "do this" signal. Known exception: the office dashboard shows an Acknowledge button on every Received row, because that is the one job of each row.

**The Status Is Fixed Rule.** Amber, slate and teal mean Received, Acknowledged and Fixed everywhere. Amber appears nowhere else. Only the Fixed stamp is solid.

**The Not-A-Scoreboard Rule.** Red never labels a barangay, office or company. Brick is for errors and hazards only.

**Transitional names.** `cobalt-*`, `moss-*` and `marigold-*` are aliases onto river and amber so screens that still use the old class names pick up the palette. New code uses `river`, `ochre` and `slate`.

## Typography

**Display Font:** Lexend (with system-ui, sans-serif), `font-display`
**Body and Clock Font:** Public Sans (with system-ui, sans-serif), `font-body`

**Character:** Lexend, the face e.gov.ph uses, carries headings with clear, open shapes. Public Sans carries reading and the clock. Both are open source (SIL OFL), loaded in `src/app/layout.tsx`, and credited in the footer and README.

### Hierarchy
- **Clock** (Public Sans 700, clamp(2.5rem, 11vw, 5.5rem), line-height 1): the live age of a report on its detail page. Tabular figures so digits never jump. Row and counter clocks are 1.875rem.
- **Page title** (Lexend 600, 2.25rem, 3rem from the md breakpoint, line-height 1.15, balanced).
- **Section title** (Lexend 600, 1.5rem).
- **Body** (Public Sans 400, 1rem, line-height 1.6): reading text. Form inputs stay at 16 px so iOS does not zoom.
- **Small** (Public Sans 400, 0.875rem): helper text, error text, status stamps and secondary row details.
- **Label** (Public Sans 700, 0.75rem, tracked, uppercase): small captions such as "Waiting" and "Fixed in".

### Named Rules
**The Tabular Clock Rule.** Clock digits always use tabular figures (the `clock-digits` class), so the clock never shakes as it ticks.

**The Never-Inter Rule.** Do not use Inter, Roboto or Arial. The team's rules ban them.

## Layout

Every page sits in one of four shells (`src/components/SiteShell.tsx`):

| Shell | Used for | Header | Menu |
| :--- | :--- | :--- | :--- |
| landing | `/` | logo and Sign in | none |
| auth | `/signin` | logo and Back to home | none |
| app | board, report form, report detail, stats | logo and public menu | bottom bar on phones |
| dashboard | `/staff`, `/me` | logo and Sign out | its own menu, under the logo on phones |

All shells share a river banner that states the site is a demo, a white header with a 4 px river rule, and an ink footer with the emergency line and credits.

Content is a single column on phones, up to a 6xl (72rem) container, with side padding of 1rem. Spacing follows the Tailwind 0.25rem step. Reports are ruled ledger rows with a whole-row tap target of at least 4.5rem. The layout must hold at 320 px wide with no horizontal scroll; the body clips overflow-x.

A large clock sits at the top of a report's detail page. Everything else supports it. The board offers a List and a Map view; pins carry the status colour.

## Elevation & Depth

Flat and ruled. Lists are separated by lines, not boxes. A single shadow token, `shadow-lift` (`0 1px 0 rgb(11 46 51 / 0.06), 0 10px 20px -16px rgb(11 46 51 / 0.45)`), lifts map pins and the landing page panels.

### Named Rules
**The Quiet-Shadow Rule.** One shadow token only. No stacked or coloured shadows.

## Shapes

Gently rounded. Controls, fields and stamps use a 0.5rem radius (`--radius-control`), cards 0.75rem (`--radius-card`). Full pills are for small eyebrow labels. Map pins are a rotated teardrop that holds an upright white mark. Fields and primary buttons keep a 2 px border, which goes river or brick for a state.

The brand mark is a plain ring with a teal hand.

## Components

### Buttons (`.btn`)
- **Shape:** 0.5rem radius, 2 px border, at least 2.75rem tall, bold.
- **Primary:** river teal fill, white text. Hover deepens to #083940.
- **Quiet:** white fill, river border and text; hover fills with river tint.
- **Selected:** ink fill, paper text, used for the chosen view or filter.
- **Danger:** brick fill, white text.
- **Press:** scale to 0.98 over 150 ms. Disabled drops to 50% opacity.

### Filters
- The board's List/Map switch and status filters, and the dashboard's To do / Passed to us / Done tabs, are rows of buttons: Selected for the current one, Quiet for the rest. Counts sit inside the button in clock digits.
- `.tabs`, `.tab` and `.toggle` are still defined in `globals.css`; the board and dashboard do not use them.

### Fold-away sections
Every `<summary>` ends in a drawn chevron that turns when open; no browser triangle.

### Status Stamps
- **Style:** 0.5rem radius, bold 0.875rem text, an icon plus the exact word.
- **Received:** amber tint, deep amber text, inbox icon. **Acknowledged:** teal tint, river text, eye icon. **Fixed:** solid river teal, white text, badge-check icon.
- Colour is never the only signal.

### Inputs / Fields
- **Style:** white fill, 2 px ink border, 0.5rem radius, at least 2.75rem tall, 16 px text.
- **Focus:** a 3 px river-teal outline with a 2 px offset, on every control.
- **Error:** the border turns brick and a bold brick message sits below. Helper text is 0.875rem soft ink.

### Navigation
- **Public, phone:** a fixed bottom bar with four equal items (icon over label), at least 3.5rem tall; the current page is filled ink. The fourth item is Sign in, or the dashboard of the signed-in role.
- **Public, desktop:** the same links in the header; the current page is filled river.
- **Dashboard:** a short text menu; the current page is filled river.
- A skip link appears on focus for keyboard users.

### Ledger Row (signature)
A whole row is one link: category icon and name, barangay and responder in soft text, the stamp, confirmations, and the running clock with a chevron. Hover and focus fill the row with white. On the office dashboard, Acknowledge and the folded referral form sit under the link, never inside it.

### Live Clock (signature)
Days, hours and minutes in tabular Public Sans with small unit labels; the large clock also shows seconds while the report is open. The ticking digits are hidden from screen readers, which instead get a calm sentence that changes rarely.

## Do's and Don'ts

### Do:
- **Do** take every colour, font and spacing from the tokens in `src/app/globals.css`; never hard-code them.
- **Do** keep every tappable control at least 2.75rem (44 px) tall.
- **Do** pair every status colour with its icon and its exact word.
- **Do** keep text on strong fills white (#ffffff) and body text ink (#0b2e33) for AA contrast.
- **Do** give every control a visible 3 px river-teal focus ring.
- **Do** respect `prefers-reduced-motion` by removing movement while keeping short colour feedback (150 ms).

### Don't:
- **Don't** use Inter, Roboto or Arial, or purple gradients.
- **Don't** use generic card grids for reports. Reports are rows in one column, not a grid of tiles.
- **Don't** add a second solid teal action to a screen, beyond the exception above.
- **Don't** use red, or any ranking language, to label barangays, officials, offices or companies.
- **Don't** let colour alone carry status.
- **Don't** add dark-mode or decorative effects; they are outside the scope.
