---
name: Garmin Health Widget
description: Garmin data on the iPhone's Home and Lock Screen widgets as metric cards; the website is made of widgets (white tiles with the widgets' radius on a light grey ground) and shares one palette with the widget, whose only accent is cobalt and whose colour otherwise means status.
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
  night: "#161a22"
  night-ink: "#f3f5f8"
  night-muted: "#a3abb9"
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
  closing-tile:
    backgroundColor: "{colors.night}"
    textColor: "{colors.night-ink}"
    rounded: "36px"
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

The website is built from the thing it sells. Every block of the page is a tile with the widgets' rounded corners, set
on the light grey of an iPhone Home Screen: the headline sits in a white tile beside live widget mockups, the install
steps are tiles, the questions are tiles, the call to action is a dark tile with two dark widgets in it. The page and the
widget share **one palette**, so a widget seen on a phone looks at home on the page.

It is simple on purpose: one grey ground, white tiles, one accent, the system font. The visual interest comes from the
widgets themselves (bars rise, lines draw, light and dark side by side) and from tiles of different sizes, not from
decoration.

**Key Characteristics:**
- A light grey ground with white tiles of radius 28px; widgets keep the iOS radius of 22px.
- One accent, **cobalt**, for actions, the headline's emphasis, step markers and the highlighted row of the screen mockups, and, in the widget,
  the bars of the days that met the goal. It is the only colour that is not status.
- Otherwise colour means status: green in range, amber worth a look.
- The system font (SF Pro on Apple devices), heavy and tightly tracked in headings: the iOS look, no web font.
- Bento composition: tiles of different sizes in a grid, never a row of equal cards.

## Colors

### Accent
- **Cobalt** (`accent`): primary button, copy button, the emphasised words of the headline, step markers, the
  brand mark. **Cobalt Deep** on hover; **Cobalt Soft** behind step numbers. Text on cobalt is white.

### Status
- **Good** (`good`): in range or a good deviation; the "Listo" check, the copied state, the green explanation tile.
- **Bad** (`bad`): worth a look; the copy-failed state and the amber tile. No warning boxes: the "shown only once"
  line of step 3 is a bold instruction with a reassuring follow-up, not an alarm.

### Neutral
- **Ground** and **Tile**; **Tile 2** for the Lock Screen group, which is set apart.
- **Ink** and **Muted**: text; muted for leads, captions and nav links at rest.
- **Line**: table rules.
- **Night**: the closing tile, the installer, and the hero tiles while the mockups are switched to black.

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

- Container 1320px with a fluid gutter; tiles 20px apart; sections start `clamp(72px, 9vw, 120px)` apart.
- **Widget mockups** are iPhone 15 Pro size, the size the script is laid out for: small 158px, medium 338 × 158, large
  338 × 354, with 22px between widgets as on the Home Screen. Under 386px they shrink as a whole with `zoom`.
- **Hero:** the headline tile (button and three check chips: free, not affiliated, no servers) on the left, a 2 × 3 grid
  of live widgets on the right, in the switch's theme. Under 1180px the widgets go below the headline; on phones three of
  them stay.
- **Section heads:** h2 on the left, lead on the right, both from the top.
- **Widgets:** the head carries the mockup theme switch (Blanco / Negro), which changes the widgets only and starts in
  the visitor's light or dark mode, as iOS does.
  Then three columns: Activity, Health, and a
  side column with the Lock Screen tile over the green and amber tiles. A full-width legend tile closes it.
- **Privacy:** three fact tiles in a row, each a big cobalt figure that the line under it completes: 0 servers, 1 place
  for the key, 0 € to pay.
- **Install:** the steps as a grid of tiles, number on top: steps 1–3 in a row of three, 4 and 5 in a row of two
  wider tiles, each as tall as its content. Every step carries a small brandless mockup of the screen it sends you to
  (the App Store listing, the key page, the script's key alert, the Edit Widget sheet), drawn on Tile 2 with white rows.
  Every step has an anchor (`#step-1`…) and steps 2 and 3 end with "come back here: step N". Then the "Listo" tile,
  with three shortcuts (empty widget, parameters, troubleshooting), and the troubleshooting tile, always open; on
  phones its rows stack (symptom over fix).
- **FAQ:** a sticky heading on the left, the questions as tiles on the right.
- **Closing tile:** dark, with the call to action, a line for people who already have it, and two dark widgets.
- **Phones (under 700px):** each widget group is one row you swipe (scroll snap), so trust and install come up within a
  few screens. Nav: the brand (its mark alone under 420px, never cut to "Garmin Health"), a cobalt Instalar, Ayuda
  (to troubleshooting) and EN, all 44px tall.

## Motion

Everything respects `prefers-reduced-motion`, and nothing is hidden without JavaScript: `app.js` adds `motion` to
`<html>` only when it can reveal the tiles.

- **Reveal:** tiles with `.reveal` rise 28px and fade in as they enter the viewport (0.7s, ease-out), neighbours in a row
  90ms apart.
- **Widgets come alive:** in view, their bars grow from the baseline and their lines and areas wipe in from the left.
- **Hero tilt:** the hero widgets sit slightly askew (±1.5°) and square up under the pointer; on narrow screens they are
  straight.
- **Theme switch:** the mockups and, in black, the hero tiles cross-fade (0.4s).
- **Done:** the green check draws itself once.
- Buttons darken, lift 1px and nudge their arrow right on hover.

## Do's and Don'ts

- Do build new blocks as tiles, and vary their size rather than repeating equal cards.
- Do keep the widget mockups faithful to the script, and change both together.
- Don't add a second accent, gradients outside the widget tiles, or shadows and coloured glows on tiles or buttons.
- Don't colour a metric by its kind.
