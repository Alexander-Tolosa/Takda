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
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 11vw, 5.5rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.025em"
rounded:
  control: "1rem"
  card: "1.125rem"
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
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
    height: "{spacing.touch}"
  button-quiet-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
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
  tab:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "{spacing.touch}"
  tab-current:
    backgroundColor: "{colors.river}"
    textColor: "{colors.on-strong}"
  stamp-received:
    backgroundColor: "{colors.ochre-tint}"
    textColor: "{colors.ochre-deep}"
    rounded: "{rounded.pill}"
    padding: "0.125rem 0.75rem"
  stamp-acknowledged:
    backgroundColor: "{colors.slate-tint}"
    textColor: "{colors.slate-deep}"
    rounded: "{rounded.pill}"
    padding: "0.125rem 0.75rem"
  stamp-fixed:
    backgroundColor: "{colors.river}"
    textColor: "{colors.on-strong}"
    rounded: "{rounded.pill}"
    padding: "0.125rem 0.75rem"
---

# Design System: Takda

## Overview

**Creative North Star: "The River Map"**

Takda looks like a map of the city read beside the Iloilo River: a sea-glass wall, deep river teal for everything that matters, soft rounded cards, and a map that carries the board. The system is calm, civic and friendly. Nothing competes with the one thing that matters, the live clock counting how long a report has waited. Everything else is quiet so that the clock, and the solid teal stamp that stops it, are read first.

Density is moderate and list-led. Status is a pill: a word, an icon and a colour together, so no one has to rely on colour alone. Fixed is the only solid stamp, because it is the only status that ends the clock.

The system is built for phones in the hand of a resident and for a projector in front of a judge. It must read at a glance at 320 px wide and from across a room.

**Key Characteristics:**
- Sea-glass wall, white cards, one deep teal. Shadows are soft and used on cards, rows that become cards, and map pins.
- One loud element per screen: the clock in Bricolage Grotesque at display size.
- Three status pills with fixed colours and icons: Received (amber tint), Acknowledged (teal tint), Fixed (solid teal).
- Every tappable control is at least 44 px (2.75rem) tall.
- Neutral by design: it never ranks barangays or officials, and never uses red for "worst".

## Colors

A sea-glass neutral base, one deep teal, and a warm amber for "Received". Each colour does one job.

### Primary
- **River Teal** (#0d4a52): the main action button, links, focus rings, the chosen tab, the Fixed stamp and pin, the clock hand in the logo. Deep variant (#083940) for hover. Tint (#d3ecef) for quiet highlights and the Acknowledged stamp.

### Secondary
- **Amber Received** (#b07a00): Received, as a map pin and a tab dot. The stamp is the tint (#fdecc0) with deep amber text (#5a4100, 8:1). White on the pin is 3.7:1, above the 3:1 floor for graphics.
- **Slate Acknowledged** (#1d7380): Acknowledged, as a map pin and a tab dot. The stamp is the tint (#d3ecef) with river text (#0d4a52, 8:1).
- **Brick Alert** (#b3342b): errors, invalid fields, the destructive button, and the electrical-hazard warning. Tint (#f6dcd9). Never used to label an office or barangay as slow.

### Neutral
- **Sea-glass Wall** (#e8f1f0): the page background.
- **White Card** (#ffffff): fields, cards, the bottom bar, tabs at rest.
- **Deep Ink** (#0b2e33): text, field and button borders, selected views.
- **Soft Ink** (#3c5c60): secondary text, helper text, units (6.2:1 on the wall).
- **Rule** (#c6dad8): hairlines and map roads.
- **Pure White** (#ffffff): text on strong fills (river, slate, brick, ink). Named `on-strong`.

### Named Rules
**The One Teal Button Rule.** Each screen has one solid teal button, the main action. Selected views use ink instead, so teal stays the single "do this" signal. The chosen filter tab is teal because it is a state, not an action.

**The Status Is Fixed Rule.** Amber, slate and teal mean Received, Acknowledged and Fixed everywhere. Amber and slate appear nowhere else. Only Fixed is solid.

**The Not-A-Scoreboard Rule.** Red never labels a barangay, office or company. Brick is for errors and hazards only.

**Transitional names.** `cobalt-*`, `moss-*` and `marigold-*` are aliases onto river and amber so screens that still use the old class names pick up the new palette. New code uses `river`, `ochre` and `slate`.

## Typography

**Display Font:** Bricolage Grotesque (with system-ui, sans-serif)
**Body Font:** Figtree (with system-ui, sans-serif)

**Character:** A friendly grotesque with real weight carries headings and the clock, so the numbers feel confident and approachable. A clean humanist sans carries reading. Fonts are open source (SIL OFL) and credited in the footer and README.

### Hierarchy
- **Clock** (Bricolage 800, clamp(2.5rem, 11vw, 5.5rem), line-height 1): the live age of a report. Tabular figures so digits never jump. Row clocks drop to 1.875rem.
- **Headline** (Bricolage 800, about 1.5rem, line-height 1.1): page and section titles, balanced wrapping.
- **Body** (Figtree 400, 1rem, line-height 1.6): reading text. Form inputs stay at 16 px so iOS does not zoom.
- **Small** (Figtree 400, 0.875rem, line-height 1.5): helper text, error text, status stamps and secondary row details.
- **Label** (Figtree 700, 0.75rem, 0.025em tracking, uppercase): small captions such as "Waiting" and "Fixed in", and the bottom-bar labels.

### Named Rules
**The Tabular Clock Rule.** Clock digits always use tabular figures, so the clock never shakes as it ticks. If Bricolage's figures are not tabular in a build, switch the clock to Figtree rather than accept a jitter.

**The Never-Inter Rule.** Do not use Inter, Roboto or Arial. The team's rules ban them.

## Layout

A single column on phones, up to a 5xl (64rem) container on larger screens, with side padding of 1rem. Spacing follows the Tailwind 0.25rem step. Reports are rows with a whole-row tap target of at least 4.5rem. The target direction lays each row on a white card with a 1.125rem radius and a 0.625rem gap; the current markup still draws them as ruled lines until the board screen is updated.

On phones, navigation is a fixed bottom bar of four items within thumb reach, with safe-area padding. From the md breakpoint up, the same links move to the header. The layout must hold at 320 px wide with no horizontal scroll; the body clips overflow-x.

A hero clock sits at the top of a report's detail page. Everything else supports it. The board's Map view is the lead: pins carry the status colour and icon, and the list sits below it.

## Elevation & Depth

Soft and shallow. Depth is conveyed by white cards on the sea-glass wall and a single shadow token, `shadow-lift` (`0 1px 0 rgb(11 46 51 / 0.06), 0 10px 20px -16px rgb(11 46 51 / 0.45)`), used on cards and map pins so they lift off the surface.

### Named Rules
**The Quiet-Shadow Rule.** One shadow token only. No stacked or coloured shadows.

## Shapes

Rounded and friendly, never sharp. Controls and fields use a 1rem radius (`--radius-control`), cards 1.125rem (`--radius-card`), and stamps, tabs and the view switch are full pills. Map pins stay a rotated teardrop that holds an upright white status icon, so a pin never relies on colour alone. Controls and fields keep a 2 px ink border, which goes river or brick for a state. The brand mark is a plain ring with a teal hand.

## Components

### Buttons
- **Shape:** rounded (1rem radius), 2 px border, at least 2.75rem tall.
- **Primary:** river teal fill, white text, bold. Hover deepens to #083940.
- **Quiet:** white fill with an ink border; hover fills with ink and white text.
- **Selected:** ink fill, paper text, used for the chosen view.
- **Toggle:** List and Map share one pill-shaped 2 px ink frame, split by an ink rule; the chosen half is filled ink.
- **Status tabs:** filters are one row of pills: ink text on white, a status dot, the count. The chosen tab is solid river teal with white text. On a narrow phone the row scrolls sideways instead of wrapping, and its end fades out so the hidden tabs read as "swipe for more".
- **Fold-away sections:** every `<summary>` ends in a drawn chevron that turns when open; no browser triangle.
- **Danger:** brick fill, white text.
- **Press:** scale to 0.98 over 150 ms. Disabled drops to 50% opacity.

### Status Stamps
- **Style:** pill, bold 0.875rem text, an icon plus the exact word.
- **Received:** amber tint, deep amber text, inbox icon. **Acknowledged:** teal tint, river text, eye icon. **Fixed:** solid river teal, white text, badge-check icon.
- Colour is never the only signal.

### Inputs / Fields
- **Style:** white fill, 2 px ink border, 1rem radius, at least 2.75rem tall, 16 px text.
- **Focus:** a 3 px river-teal outline with a 2 px offset, on every control.
- **Error:** the border turns brick and a bold brick message sits below. Helper text is 0.875rem soft ink.

### Navigation
- **Phone:** a fixed bottom bar with four equal items (icon over label), at least 3.5rem tall; the current page is filled ink with paper text.
- **Desktop:** the same links in the header, at least 2.75rem tall, current page filled ink.
- A skip link appears on focus for keyboard users.

### Ledger Row (signature)
A whole row is one link: category icon and name, barangay and responder in soft text, the stamp, and the running clock on the right. Hover and focus fill the row with white.

### Live Clock (signature)
Days, hours, minutes and, while the report is open, seconds, in Bricolage Grotesque with small unit labels. The ticking digits are hidden from screen readers, which instead get a calm sentence that changes rarely. When a report is Fixed the seconds stop.

## Do's and Don'ts

### Do:
- **Do** take every colour, font and spacing from the tokens in `src/app/globals.css`; never hard-code them.
- **Do** keep every tappable control at least 2.75rem (44 px) tall.
- **Do** pair every status colour with its icon and its exact word.
- **Do** keep text on strong fills white (#ffffff) and body text ink (#0b2e33) for AA contrast.
- **Do** give every control a visible 3 px river-teal focus ring.
- **Do** respect `prefers-reduced-motion` by removing movement (scaling, pulsing, smooth scroll) while keeping short colour feedback (150 ms).

### Don't:
- **Don't** use Inter, Roboto or Arial, or purple gradients.
- **Don't** use generic card grids for reports. Cards are stacked rows in one column, not a grid of tiles.
- **Don't** use more than one solid teal button per screen.
- **Don't** use red, or any ranking language, to label barangays, officials, offices or companies.
- **Don't** let colour alone carry status.
- **Don't** add dark-mode or decorative effects; they are outside the scope.
