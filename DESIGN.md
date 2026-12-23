---
name: Garmin Health Widget
description: Garmin data on the iPhone's Home and Lock Screen widgets as tanks that fill up to today's goal; the website sets the widgets on a light grey ground as the only objects on the page and keeps its one accent, cobalt, for actions; inside the widgets colour only means status.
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
  good: "#1f9d55"
  good-deep: "#17804a"
  bad: "#b87200"
  code-bg: "#12161d"
  code-ink: "#dfe4ee"
  selection: "rgb(47 91 255 / 0.22)"
  # Widget palettes (THEMES and AUTO_DRAWN in scriptable/Garmin Health.js); the mockups use the same values
  widget-white-tile-top: "#ffffff"
  widget-white-tile-bottom: "#f4f6f9"
  widget-white-ink: "#12161d"
  widget-white-good: "#1f9d55"
  widget-white-bad: "#b87200"
  widget-white-bar: "#d5dae2"
  widget-white-tick: "#12161d"
  widget-white-fill: "rgb(18 22 29 / 0.1)"
  widget-white-solid: "#17804a"
  widget-black-tile-top: "#1c212b"
  widget-black-tile-bottom: "#161a22"
  widget-black-ink: "#f3f5f8"
  widget-black-good: "#3ddc84"
  widget-black-bad: "#ffb224"
  widget-black-bar: "#363d4a"
  widget-black-tick: "#f3f5f8"
  widget-black-fill: "rgb(255 255 255 / 0.13)"
  widget-black-solid: "#17804a"
  widget-auto-line: "#8a94a6"
  widget-auto-solid: "#17804a"
  widget-auto-good: "#22a95c"
  widget-auto-bad: "#d48a00"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.4rem, 2.6vw + 1.3rem, 3.6rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.9rem, 1.2vw + 1.4rem, 2.5rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.03em"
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
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, system-ui, sans-serif"
    fontSize: "42px"
    fontWeight: 800
    letterSpacing: "-0.02em"
  widget-label:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
rounded:
  widget: "22px"
  inner: "18px"
  control: "16px"
  small: "6px"
spacing:
  gap: "20px"
  section: "clamp(72px, 9vw, 120px)"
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
    backgroundColor: "{colors.good-deep}"
  copy-button-failed:
    backgroundColor: "{colors.bad}"
    textColor: "{colors.ink}"
  step-marker:
    textColor: "{colors.accent}"
    typography: "{typography.code}"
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
screens of the install are the only objects with a shape: everything else (headline, steps, help) is text on
the ground, separated by rules, never wrapped in a card. The page and the widget share their ink, greys, green and
amber, so a widget seen on a phone looks at home on the page.

It is simple on purpose: one grey ground, one accent, the system font. The visual interest comes from the widgets
themselves (in the hero their tanks fill up), not from decoration.

**Key Characteristics:**
- A light grey ground; widgets keep the iOS radius of 22px and the step mockups are white with the same radius. Text
  sections are not cards: rules separate them.
- One accent, **cobalt**, for actions, step markers and the highlighted row of the screen mockups. It never
  enters a widget.
- In the widgets colour means status and nothing else has one: grey while you get there, green for a goal met or in
  range, amber worth a look.
- The system font (SF Pro on Apple devices), heavy and tightly tracked in headings: the iOS look, no web font.
- No template blocks: no stat rows, no check-pill rows, no icon tiles, no closing banner, no scroll reveal.

## Colors

### Accent
- **Cobalt** (`accent`): primary button, copy button, step markers, the
  brand mark. **Cobalt Deep** on hover. Text on cobalt is white.

### Status
- **Good** (`good`): in range or a good deviation; the green chip of the colour key. **Good Deep** (`good-deep`): the
  copied state, where white text needs it (5:1).
- **Bad** (`bad`): worth a look; the copy-failed state and the amber chip of the colour key. No warning boxes: the "shown only once"
  line of step 3 is a bold instruction with a reassuring follow-up, not an alarm.

### Neutral
- **Ground**; **Tile** for the step mockups and the troubleshooting table.
- **Ink** and **Muted**: text; muted for leads, captions and nav links at rest.
- **Line**: table rules and the rule above each step.

### Widget palettes (contract with `scriptable/Garmin Health.js`)
`THEMES` in the script defines `bg` (two gradient stops), `ink`, `muted` (ink alpha), `good`, `bad`, `glyph` (the mark
cut out of a chip), `bar` (rules) and the drawn colours `fill` (the level), `solid` (goal met), `tick`, `gap`, `plot`, `dot`. The mockups copy them as `--w-*` (text,
chips) and `--d-*` (charts).

| Theme | Tile | Ink / muted | Good / bad | Tank: level / met | Tick / plot |
|---|---|---|---|---|---|
| white | #ffffff → #f4f6f9 | #12161d / 62 % | #1f9d55 / #b87200 | ink 10 % / #17804a | #12161d / ink 5 % |
| black | #1c212b → #161a22 | #f3f5f8 / 60 % | #3ddc84 / #ffb224 | white 13 % / #17804a | #f3f5f8 / white 6 % |

- Without `tema=`, the widget follows iOS light/dark (`Color.dynamic`). Tanks and gauges are images and cannot switch, so
  `AUTO_DRAWN` draws them in greys (#8a94a6), green #22a95c and amber #d48a00, which
  read on both.
- **Level** is the widget's one idea: a card is a tank filled in grey up to today's share of the goal, and solid green with white
  text once it is met (a deeper green than the chips', so white reads on it at 5:1). No line crosses the card (it would strike the figures through); a short tick marks the surface.
- A body metric has a gauge instead: the normal range is its middle third, in green, and a line is today, in its status
  tone. Body Battery's medium card draws the level through the day, edge to edge.
- The large health card speaks: a three-line sentence with last night, Body Battery and, in amber, what is worth a look;
  then every metric with its range, that one first and larger.
- The Lock Screen widgets are the same tanks, drawn white and tinted by iOS, each with its symbol and figure; the mockup is
  always the dark one, whatever the theme switch says.
- On the page, `main.devices[data-widget-theme]` is `white` or `black`: it starts in the visitor's light or dark mode
  and follows it until a tab is chosen.

### Named Rules
**The One-Accent Rule.** Cobalt is the only colour that is not status, and it stays on the page: actions and step markers,
never inside a widget. No per-metric hues.

**The Status Rule.** Grey = progress, no verdict yet; green = goal met, in range or a good deviation; amber = worth a look. The arrow and the word give the
direction; the colour says whether it matters.

**The Palette Contract Rule.** Changing a widget colour changes `THEMES`/`AUTO_DRAWN`, the table above and the `--w-*` /
`--d-*` tokens in `site.css` together, and bumps `VERSION`. Mockup times read 18:32.

## Typography

The system font stack, so the page reads like iOS: SF Pro Display on Apple devices, Segoe UI or Roboto elsewhere. No web
font is downloaded. Figures inside the widgets are the heaviest text on the card (SF Pro, 800).

- **Display** (h1): 800, up to 3.6rem, line-height 1.02, tracking −0.035em, all in ink: the widgets beside it are the loudest thing.
- **Headline** (h2): 800, up to 2.5rem, tracking −0.03em. No eyebrow labels above headings: the heading carries the section.
- **Title** (h3): 700. **Lead**: 1.15rem, muted, at most 52ch. **Body**: 1rem / 1.55.

## Layout

- Container 1320px with a fluid gutter; blocks 20px apart; sections start `clamp(72px, 9vw, 120px)` apart.
- **Widget mockups** are iPhone 15 Pro size, the size the script is laid out for: small 158px, medium 338 × 158, large
  338 × 354, with 22px between widgets as on the Home Screen. Under 386px they shrink as a whole with `zoom`; step 5's Home Screen, under 440px and again under 360px.
- **Hero:** the headline on the ground (button and one plain line: free and open source, not an app by Garmin) on the left, a 2 × 3 grid
  of live widgets on the right, in the switch's theme. Under 1180px the widgets go below the headline; on phones three of
  them stay.
- **Section heads:** one column, the h2 straight above its lead and its content.
- **Widgets:** the mockup theme switch, labelled "Tema" (Automático / Blanco / Negro, the script's
  own choices), sits between the head and the gallery, right above the widgets it changes, and changes the widgets
  only. Automático is the default: it draws the visitor's light or dark mode,
  as iOS does, and follows it.
- **Keys:** on-screen buttons named in the steps are white chips on the ground; an arrow and a no-break space travel
  with the key after it, so a path never leaves an arrow at the end of a line.
  Then three columns on the ground: Activity, Health and the Lock Screen. Under them (on wide screens, in the third column, under the Lock Screen), the colour key (the widget's
  own green and amber chips, each with its meaning) and how the charts read, as plain text. In the DOM the key
  follows the first column, which is where phones show it: under the first row of widgets, before the first amber
  chip, so the gallery starts right after the head.
- **Install:** under the requirements, one privacy note with a cobalt rule on its left (data goes straight from Garmin
  to the iPhone; the project stores nothing; the key stays in the Keychain). No privacy section of its own. Then the steps on the ground, each under a hairline rule, its number on top in SF Mono and cobalt (no badge), one step per row. From 960px the
  instructions take the left column (60ch) and the mockup or the installer code the right one, top-aligned, so a long
  step never leaves a hole beside a short one. Every step carries a small brandless mockup of the screen it sends you to (the App Store listing, which is the App Store link itself, the
  key page with the start and the end of the key showing, the script's key alert, the alert that confirms how the saved key ends,
  then its menu, the Edit Widget sheet with Parameter left optional), drawn white. Steps are numbered substeps in ink, while the context above them and the notes for when something goes wrong stay
  muted and smaller; step 4's alerts carry the number of their substep (2, 3, 4), and step 3's key mockup underlines the
  last 4 characters that step 4 checks. A way round a substep
  (the link that opens the Garmin app) sits right under it. Step 5 ends on the payoff: the Home Screen with the medium widget
  on it (a dark wallpaper and four app tiles) and one optional next step that links to the widget options, which a link
  unfolds. Every step has an anchor
  (`#step-1`…) and steps 2 and 3 end with "come back here: step N". Above the steps, a step bar ("Pasos 1 2 3 4 5")
  sticks under the nav while the steps are on screen, the step in view filled cobalt, so a visitor back from Garmin
  Connect or Scriptable sees where they were.
- **Help:** one section, everything visible: the troubleshooting table, ordered by how often each case happens (empty
  widget first), each row a step links to with its own anchor and highlighted on arrival (`tile-2`), a last line for whoever is
  still stuck (GitHub, what to tell, never the key), then the questions as a two-column list of question and answer. On phones the table rows stack.
- **Language notice:** only when the English texts fail to load: one bilingual line under the nav, on the ground, with a cobalt
  Retry.
- **Footer:** under a hairline, the disclaimer, GitHub and report an issue.
- **Hero:** the button follows the lead, then one line in ink with what it takes (the free Scriptable app, a key
  from Garmin Connect, about 10 minutes), and on wide screens the text column is centred against the widgets. From
  960px a small QR sits under the button ("¿Estás en el ordenador?"), since the widget is installed on the iPhone;
  step 2 adds, on those screens only, that a copy made on the computer only reaches the iPhone with Universal Clipboard.
- **Phones (under 700px):** each widget group is one row you swipe (scroll snap), its cards top-aligned with the
  edge of the next one showing (in a row with a large widget, the shorter cards stack in one page as tall as it, so
  no empty band is left under them), a labelled region the keyboard can focus and scroll, so install comes up within a few screens. Nav: the brand (the full name, smaller, with
  "Widget" on a second line under 420px, so it never reads as Garmin's own; the mark alone under 380px), a cobalt Instalar, Ayuda (to the help) and EN, all 44px tall.

## Motion

One authored moment, and it respects `prefers-reduced-motion`: nothing on the page is hidden waiting to appear.

- **Hero widgets come alive:** as the page opens, their tanks fill from the bottom and Body Battery's day wipes in from
  the left. The widgets sit straight, as on an iPhone.
- **Theme switch:** the mockups cross-fade (0.4s).
- Buttons darken, lift 1px and nudge their arrow right on hover.

## Do's and Don'ts

- Do put new text on the ground, separated by rules; only widgets and screen mockups get a shape.
- Do keep the widget mockups faithful to the script, and change both together.
- Don't add a second accent, gradients outside the widgets, or shadows and coloured glows on tiles or buttons.
- Don't colour a metric by its kind.
