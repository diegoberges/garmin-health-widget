---
name: Garmin Health Widget
description: Garmin data on the iPhone's Home and Lock Screen widgets as metric cards; the website sets the widgets on a light grey ground as the only objects on the page and shares one palette with the widget, whose only accent is cobalt and whose colour otherwise means status.
colors:
  # Website (:root in web/assets/site.css)
  ground: "#eef0f4"
  tile: "#ffffff"
  tile-2: "#e3e7ee"
  ink: "#12161d"
  muted: "#545c6b"
  line: "#dde1e8"
  accent: "#2f5bff"
  accent-deep: "#1f45e0"
  accent-soft: "#e5ebff"
  good: "#1f9d55"
  bad: "#d98a00"
  code-bg: "#12161d"
  code-ink: "#dfe4ee"
  selection: "rgb(47 91 255 / 0.22)"
  # Widget palettes (THEMES and AUTO_DRAWN in scriptable/Garmin Health.js); the mockups use the same values
  widget-white-tile-top: "#ffffff"
  widget-white-tile-bottom: "#f4f6f9"
  widget-white-ink: "#12161d"
  widget-white-good: "#1f9d55"
  widget-white-bad: "#d98a00"
  widget-white-bar: "#d5dae2"
  widget-white-met: "#2f5bff"
  widget-black-tile-top: "#1c212b"
  widget-black-tile-bottom: "#161a22"
  widget-black-ink: "#f3f5f8"
  widget-black-good: "#3ddc84"
  widget-black-bad: "#ffb224"
  widget-black-bar: "#363d4a"
  widget-black-met: "#6f8cff"
  widget-auto-line: "#8a94a6"
  widget-auto-met: "#4a72ff"
  widget-auto-good: "#22a95c"
  widget-auto-bad: "#d48a00"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.75rem, 4.6vw + 1rem, 5rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.1rem, 2.6vw + 1.2rem, 3.4rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  lead:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 400
    lineHeight: 1.55
  code:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "0.8rem"
    lineHeight: 1.65
  widget-figure:
    fontFamily: "ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "30px"
    fontWeight: 700
    letterSpacing: "-0.02em"
  widget-label:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
rounded:
  tile: "28px"
  widget: "22px"
  inner: "18px"
  control: "16px"
  small: "6px"
spacing:
  gap: "20px"
  section: "clamp(72px, 9vw, 120px)"
  tile-padding: "clamp(24px, 3vw, 40px)"
  gutter: "clamp(16px, 3.5vw, 40px)"
  container: "1320px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    padding: "0 28px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.accent-deep}"
  copy-button:
    backgroundColor: "{colors.accent}"
    textColor: "#ffffff"
    rounded: "12px"
    height: "44px"
  copy-button-copied:
    backgroundColor: "{colors.good}"
  copy-button-failed:
    backgroundColor: "{colors.bad}"
    textColor: "{colors.ink}"
  tile:
    backgroundColor: "{colors.tile}"
    rounded: "{rounded.tile}"
    padding: "{spacing.tile-padding}"
  step-marker:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent}"
    rounded: "13px"
    size: "44px"
  code-block:
    backgroundColor: "{colors.code-bg}"
    textColor: "{colors.code-ink}"
    rounded: "{rounded.inner}"
  screen-mockup:
    backgroundColor: "{colors.tile-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.widget}"
  widget-tile:
    backgroundColor: "{colors.widget-white-tile-top}"
    textColor: "{colors.widget-white-ink}"
    typography: "{typography.widget-label}"
    rounded: "{rounded.widget}"
---

# Design System: Garmin Health Widget

## Overview

**Creative North Star: "Made of widgets"**

The website is built from the thing it sells. On the light grey of an iPhone Home Screen, the widgets and the
screens of the install are the only objects with a shape: everything else (headline, privacy, steps, help) is text on
the ground, separated by rules, never wrapped in a card. The page and the widget share **one palette**, so a widget
seen on a phone looks at home on the page.

It is simple on purpose: one grey ground, one accent, the system font. The visual interest comes from the widgets
themselves (in the hero their bars rise and their lines draw; light and dark side by side), not from decoration.

**Key Characteristics:**
- A light grey ground; widgets keep the iOS radius of 22px and the step mockups are white with the same radius. Text
  sections are not cards: rules separate them.
- One accent, **cobalt**, for actions, the headline's emphasis, step markers and the highlighted row of the screen mockups, and, in the widget,
  the bars of the days that met the goal. It is the only colour that is not status.
- Otherwise colour means status: green in range, amber worth a look.
- The system font (SF Pro on Apple devices), heavy and tightly tracked in headings: the iOS look, no web font.
- No template blocks: no stat rows, no check-pill rows, no icon tiles, no closing banner, no scroll reveal.

## Colors

### Accent
- **Cobalt** (`accent`): primary button, copy button, the emphasised words of the headline, step markers, the
  brand mark. **Cobalt Deep** on hover; **Cobalt Soft** behind step numbers. Text on cobalt is white.

### Status
- **Good** (`good`): in range or a good deviation; the copied state, the green chip of the colour key.
- **Bad** (`bad`): worth a look; the copy-failed state and the amber chip of the colour key. No warning boxes: the "shown only once"
  line of step 3 is a bold instruction with a reassuring follow-up, not an alarm.

### Neutral
- **Ground**; **Tile** for the step mockups and the troubleshooting table.
- **Ink** and **Muted**: text; muted for leads, captions and nav links at rest.
- **Line**: table rules and the rule above each step.

### Widget palettes (contract with `scriptable/Garmin Health.js`)
`THEMES` in the script defines `bg` (two gradient stops), `ink`, `muted` (ink alpha), `good`, `bad`, `glyph` (the mark
cut out of a chip) and the drawn colours `line`, `plot`, `bar`, `met`, `dot`. The mockups copy them as `--w-*` (text,
chips) and `--d-*` (charts).

| Theme | Tile | Ink / muted | Good / bad | Bar / met | Line / plot |
|---|---|---|---|---|---|
| white | #ffffff → #f4f6f9 | #12161d / 62 % | #1f9d55 / #d98a00 | #d5dae2 / #2f5bff | #12161d / ink 5 % |
| black | #1c212b → #161a22 | #f3f5f8 / 60 % | #3ddc84 / #ffb224 | #363d4a / #6f8cff | #f3f5f8 / white 6 % |

- Without `tema=`, the widget follows iOS light/dark (`Color.dynamic`). Charts are images and cannot switch, so
  `AUTO_DRAWN` draws them in a grey that reads on both (#8a94a6), cobalt #4a72ff for met days, green #22a95c and amber
  #d48a00.
- The Lock Screen widget is drawn white and tinted by iOS; its mockup is always the dark one, whatever the theme switch says.
- Lock Screen: three concentric rings (four were too many to tell apart), each with its symbol where it starts; the rectangular one names every ring in a
  legend with its figure. A body metric's ring shows the normal range as a band and today as a dot. Charts grow to fill a card; a card never keeps an empty band above its chart.
- On the page, `main.devices[data-widget-theme]` is `white` or `black`: it starts in the visitor's light or dark mode
  and follows it until a tab is chosen.

### Named Rules
**The One-Accent Rule.** Cobalt is the only colour that is not status, on the page and in the widget. No per-metric hues.

**The Status Rule.** Green = in range or a good deviation; amber = worth a look. The arrow and the word give the
direction; the colour says whether it matters.

**The Palette Contract Rule.** Changing a widget colour changes `THEMES`/`AUTO_DRAWN`, the table above and the `--w-*` /
`--d-*` tokens in `site.css` together, and bumps `VERSION`. Mockup times read 18:32.

## Typography

The system font stack, so the page reads like iOS: SF Pro Display on Apple devices, Segoe UI or Roboto elsewhere. No web
font is downloaded. Figures inside the widget mockups use SF Mono, as the script does.

- **Display** (h1): 800, line-height 0.98, tracking −0.045em; its key words in cobalt (`<em>`).
- **Headline** (h2): 800, tracking −0.04em. No eyebrow labels above headings: the heading carries the section.
- **Title** (h3): 700. **Lead**: 1.15rem, muted, at most 52ch. **Body**: 1rem / 1.55.

## Layout

- Container 1320px with a fluid gutter; blocks 20px apart; sections start `clamp(72px, 9vw, 120px)` apart.
- **Widget mockups** are iPhone 15 Pro size, the size the script is laid out for: small 158px, medium 338 × 158, large
  338 × 354, with 22px between widgets as on the Home Screen. Under 386px they shrink as a whole with `zoom`.
- **Hero:** the headline on the ground (button and one plain line: free and open source, not an app by Garmin) on the left, a 2 × 3 grid
  of live widgets on the right, in the switch's theme. Under 1180px the widgets go below the headline; on phones three of
  them stay.
- **Section heads:** h2 on the left, lead on the right, both from the top.
- **Widgets:** the head carries the mockup theme switch (Blanco / Negro), which changes the widgets only and starts in
  the visitor's light or dark mode, as iOS does.
  Then three columns on the ground: Activity, Health and the Lock Screen. Under them, the colour key (the widget's
  own green and amber chips, each with its meaning) and how the charts read, as plain text.
- **Privacy:** the path the data takes, in three steps under a dark rule: your watch → Garmin Connect → your iPhone.
- **Install:** the steps on the ground, each under a hairline rule, number on top: steps 1–3 in a row of three, 4 and 5
  in a row of two. Every step carries a small brandless mockup of the screen it sends you to (the App Store listing, the
  key page, the script's key alert, the Edit Widget sheet), drawn white. Every step has an anchor (`#step-1`…) and steps
  2 and 3 end with "come back here: step N". Then "¿Ya lo ves en tu iPhone?" with three shortcuts (empty widget,
  parameters, troubleshooting), and the troubleshooting table, always open; on phones its rows stack.
- **FAQ:** a sticky heading on the left, the questions as tiles on the right.
- **Footer:** the disclaimer, GitHub, report an issue, and how to update if you already have it.
- **Phones (under 700px):** each widget group is one row you swipe (scroll snap), so privacy and install come up within a
  few screens. Nav: the brand (its mark alone under 420px, never cut to "Garmin Health"), a cobalt Instalar, Ayuda
  (to troubleshooting) and EN, all 44px tall.

## Motion

One authored moment, and it respects `prefers-reduced-motion`: nothing on the page is hidden waiting to appear.

- **Hero widgets come alive:** as the page opens, their bars grow from the baseline and their lines and areas wipe in
  from the left. The widgets sit straight, as on an iPhone.
- **Theme switch:** the mockups cross-fade (0.4s).
- Buttons darken, lift 1px and nudge their arrow right on hover.

## Do's and Don'ts

- Do put new text on the ground, separated by rules; only widgets and screen mockups get a shape.
- Do keep the widget mockups faithful to the script, and change both together.
- Don't add a second accent, gradients outside the widgets, or shadows and coloured glows on tiles or buttons.
- Don't colour a metric by its kind.
