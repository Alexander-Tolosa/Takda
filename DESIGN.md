---
name: Takda
description: A public response clock for civic reports in Iloilo City. Every report gets a clock, and the clock stops only with proof.
colors:
  wall: "#e7ece3"
  paper: "#f7f8f3"
  ink: "#12312b"
  soft: "#41574f"
  rule: "#c6d0c1"
  on-strong: "#ffffff"
  cobalt: "#1f4fd6"
  cobalt-deep: "#173da8"
  cobalt-tint: "#d3def8"
  ochre: "#c08a1a"
  ochre-deep: "#7a5a10"
  ochre-tint: "#f4e6c0"
  slate: "#3d7383"
  slate-deep: "#2d5866"
  slate-tint: "#d6e3e6"
  moss: "#2f7d4f"
  moss-deep: "#256240"
  moss-tint: "#d2e6da"
  brick: "#b3342b"
  brick-tint: "#f6dcd9"
typography:
  clock:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(2.5rem, 11vw, 5.5rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
    fontVariation: "SOFT 100, opsz 144"
  headline:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.01em"
    fontVariation: "SOFT 100"
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.025em"
rounded:
  stamp: "0.25rem"
  control: "0.5rem"
  pin: "9999px"
spacing:
  touch: "2.75rem"
  stamp-x: "0.5rem"
  control-x: "1rem"
  field-x: "0.75rem"
components:
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.on-strong}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
    height: "{spacing.touch}"
  button-primary-hover:
    backgroundColor: "{colors.cobalt-deep}"
  button-quiet:
    backgroundColor: "transparent"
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
  stamp-received:
    backgroundColor: "{colors.ochre-tint}"
    textColor: "{colors.ochre-deep}"
    rounded: "{rounded.stamp}"
    padding: "0.125rem 0.5rem"
  stamp-acknowledged:
    backgroundColor: "{colors.slate-tint}"
    textColor: "{colors.slate-deep}"
    rounded: "{rounded.stamp}"
    padding: "0.125rem 0.5rem"
  stamp-fixed:
    backgroundColor: "{colors.moss-tint}"
    textColor: "{colors.moss-deep}"
    rounded: "{rounded.stamp}"
    padding: "0.125rem 0.5rem"
---

# Design System: Takda

## Overview

**Creative North Star: "The Notice Board"**

Takda looks like the notice board in a barangay hall: pale sage paint, paper pinned flat to it, ruled lines, and a stamp on every notice. The system is calm and civic. Nothing competes with the one thing that matters, the live clock counting how long a report has waited. Everything else is deliberately quiet so that the clock, and the stamp that stops it, are read first.

Density is moderate and list-led. Reports are ledger rows, not floating cards. Depth comes from ink rules and paper laid on wall, never from decoration. Status is a physical stamp: a word, an icon and a colour together, so no one has to rely on colour alone.

The system is built for phones in the hand of a resident and for a projector in front of a judge. It must read at a glance at 320 px wide and from across a room.

**Key Characteristics:**
- Flat surfaces, ruled with 2 px ink lines; shadows appear only on map pins.
- One loud element per screen: the clock in Fraunces at display size.
- Three status stamps with fixed colours and icons: Received, Acknowledged, Fixed.
- Every tappable control is at least 44 px (2.75rem) tall.
- Neutral by design: it never ranks barangays or officials, and never uses red for "worst".

## Colors

A sage-and-pine neutral base with one cool accent and three status colours, each used for one job only.

### Primary
- **Clock Hand Cobalt** (#1f4fd6): the main action button, links, focus rings, and the clock hand in the logo. Never a status colour. Deep variant (#173da8) for hover. Tint (#d3def8) for quiet highlights.

### Secondary
- **Ochre Received** (#c08a1a): Received, as a map pin and a tab dot. The stamp is the tint (#f4e6c0) with deep ochre text (#7a5a10, 5.1:1).
- **Slate Acknowledged** (#3d7383): Acknowledged, as a map pin and a tab dot. The stamp is the tint (#d6e3e6) with deep slate text (#2d5866, 5.9:1). Slate, not cobalt, so a status never looks like a button.
- **Moss Proof** (#2f7d4f): Fixed (pin and dot; the stamp is the tint with moss-deep text) and confirmed states. Deep variant (#256240) where more contrast is needed. Tint (#d2e6da).
- **Brick Alert** (#b3342b): errors, invalid fields, the destructive button, and the electrical-hazard warning. Tint (#f6dcd9). Never used to label an office or barangay as slow.

### Neutral
- **Sage Wall** (#e7ece3): the page background, like painted wall.
- **Pinned Paper** (#f7f8f3): fields, the bottom bar, hover rows, anything laid on the wall.
- **Pine Ink** (#12312b): text, the 2 px rules, selected states, the header demo strip.
- **Soft Pine** (#41574f): secondary text, helper text, units.
- **Rule Sage** (#c6d0c1): hairlines between ledger rows.
- **Pure White** (#ffffff): text on strong fills (cobalt, moss, brick, ink). Named `on-strong`.

### Named Rules
**The One Cobalt Rule.** Each screen has one cobalt button, the main action. Selected filters and views use ink instead, so cobalt stays the single "do this" signal.

**The Status Is Fixed Rule.** Ochre, slate and moss mean Received, Acknowledged and Fixed everywhere. Ochre and slate appear nowhere else; moss also marks confirmed states. Stamps are soft tints with deep text, so status sits inside the sage palette instead of shouting over it.

**The Moss Is A Fill Rule.** Moss (#2f7d4f) is for fills with white text (5.0:1). As text on the wall it is only 4.2:1, below AA, so green text always uses moss-deep (6.0:1).

**The Not-A-Scoreboard Rule.** Red never labels a barangay, office or company. Brick is for errors and hazards only.

## Typography

**Display Font:** Fraunces (with Georgia, serif), soft axis at 100
**Body Font:** Plus Jakarta Sans (with system-ui, sans-serif)

**Character:** A soft, warm serif carries headings and the clock, so the numbers feel human and official at once. A clear geometric sans carries reading. Fonts are open source (SIL OFL) and credited in the footer and README.

### Hierarchy
- **Clock** (Fraunces 400, clamp(2.5rem, 11vw, 5.5rem), line-height 1): the live age of a report. Tabular figures so digits never jump. Row clocks drop to 1.875rem.
- **Headline** (Fraunces 600, about 1.5rem, line-height 1.12): page and section titles, balanced wrapping. The brand name uses 1.5rem at weight 600.
- **Body** (Plus Jakarta Sans 400, 1rem, line-height 1.6): reading text. Form inputs stay at 16 px so iOS does not zoom.
- **Small** (Plus Jakarta Sans 400, 0.875rem, line-height 1.5): helper text, error text, status stamps and secondary row details. Error text and stamps use weight 600 to 700.
- **Label** (Plus Jakarta Sans 700, 0.75rem, 0.025em tracking, uppercase): small captions such as "Waiting" and "Fixed in", and the bottom-bar labels.

### Named Rules
**The Tabular Clock Rule.** Clock digits always use tabular figures, so the clock never shakes as it ticks.

**The Never-Inter Rule.** Do not use Inter, Roboto or Arial. The team's rules ban them.

## Layout

A single column on phones, up to a 5xl (64rem) container on larger screens, with side padding of 1rem. Spacing follows the Tailwind 0.25rem step. Reports are ledger rows: a 2 px ink rule on top, 1 px sage rules between rows, and a whole-row tap target of at least 4.5rem.

On phones, navigation is a fixed bottom bar of four items within thumb reach, with safe-area padding. From the md breakpoint up, the same links move to the header. The layout must hold at 320 px wide with no horizontal scroll; the body clips overflow-x.

A hero clock sits at the top of a report's detail page. Everything else supports it.

## Elevation & Depth

Flat by default. Depth is conveyed by tonal layering (paper on sage wall) and by 2 px ink rules, not by shadows. The single shadow token, `shadow-lift` (`0 1px 0 rgb(18 49 43 / 0.08), 0 8px 24px -12px rgb(18 49 43 / 0.25)`), is used on map pins so they lift off the map.

### Named Rules
**The Flat-By-Default Rule.** Surfaces are flat at rest. Do not add card shadows to ledger rows.

## Shapes

Gently squared, never bubbly. Controls and fields use a 0.5rem radius, status stamps a tighter 0.25rem, and map pins are a rotated teardrop (fully rounded with one square corner) that holds an upright white status icon, so a pin never relies on colour alone. Controls and fields carry a 2 px ink border that goes cobalt or brick for a state. The brand mark is a plain ring with a cobalt hand.

## Components

### Buttons
- **Shape:** gently squared (0.5rem radius), 2 px border, at least 2.75rem tall.
- **Primary:** cobalt fill, white text, bold. Hover deepens to #173da8.
- **Quiet:** transparent with an ink border; hover fills with ink and paper text.
- **Selected:** ink fill, paper text, used for the chosen view.
- **Toggle:** List and Map share one 2 px ink frame, split by an ink rule; the chosen half is filled ink.
- **Status tabs:** filters are one underlined row: soft text, a status dot, the count. The chosen tab is ink text with a 3 px ink underline. On a narrow phone the row scrolls sideways instead of wrapping, and its end fades out so the hidden tabs read as "swipe for more".
- **Fold-away sections:** every `<summary>` ends in a drawn chevron that turns when open; no browser triangle.
- **Danger:** brick fill, white text.
- **Press:** scale to 0.98 over 150 ms. Disabled drops to 50% opacity.

### Status Stamps
- **Style:** small squared label (0.25rem radius), bold 0.875rem text, an icon plus the exact word.
- **Received:** ochre tint, deep ochre text, inbox icon. **Acknowledged:** slate tint, deep slate text, eye icon. **Fixed:** moss tint, moss-deep text, badge-check icon.
- Colour is never the only signal.

### Inputs / Fields
- **Style:** paper fill, 2 px ink border, 0.5rem radius, at least 2.75rem tall, 16 px text.
- **Focus:** a 3 px cobalt outline with a 2 px offset, on every control.
- **Error:** the border turns brick and a bold brick message sits below. Helper text is 0.875rem soft pine.

### Navigation
- **Phone:** a fixed bottom bar with four equal items (icon over label), at least 3.5rem tall; the current page is filled ink with paper text.
- **Desktop:** the same links in the header, at least 2.75rem tall, current page filled ink.
- A skip link appears on focus for keyboard users.

### Ledger Row (signature)
A whole row is one link: category icon and name, barangay and responder in soft text, the stamp, and the running clock on the right. Hover and focus fill the row with paper.

### Live Clock (signature)
Days, hours, minutes and, while the report is open, seconds, in Fraunces with small unit labels. The ticking digits are hidden from screen readers, which instead get a calm sentence that changes rarely. When a report is Fixed the seconds stop.

## Do's and Don'ts

### Do:
- **Do** take every colour, font and spacing from the tokens in `src/app/globals.css`; never hard-code them.
- **Do** keep every tappable control at least 2.75rem (44 px) tall.
- **Do** pair every status colour with its icon and its exact word.
- **Do** keep text on strong fills white (#ffffff) and body text ink (#12312b) for AA contrast.
- **Do** give every control a visible 3 px cobalt focus ring.
- **Do** respect `prefers-reduced-motion` by removing movement (scaling, pulsing, smooth scroll) while keeping short colour feedback (150 ms).

### Don't:
- **Don't** use Inter, Roboto or Arial, or purple gradients.
- **Don't** use generic card grids or floating shadowed cards for reports; use ledger rows.
- **Don't** use more than one cobalt button per screen.
- **Don't** use red, or any ranking language, to label barangays, officials, offices or companies.
- **Don't** let colour alone carry status.
- **Don't** add dark-mode or decorative effects; they are outside the scope.
