---
name: Garmin Health Widget
description: Garmin data on the iPhone's Home and Lock Screen widgets as tanks that fill up to today's goal; the website sets the widgets on a light grey ground as the only objects on the page and acts in ink; on the page and in the widgets alike, colour only means status.
colors:
  # Website (:root in web/assets/site.css)
  ground: "#eef0f4"
  tile: "#ffffff"
  tile-2: "#e3e7ee"
  ink: "#12161d"
  muted: "#545c6b"
  line: "#dde1e8"
  action: "#12161d"
  action-deep: "#2d3442"
  good: "#1f9d55"
  good-deep: "#17804a"
  bad: "#b87200"
  code-bg: "#12161d"
  code-ink: "#dfe4ee"
  selection: "rgb(18 22 29 / 0.16)"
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
    fontSize: "clamp(2.4rem, 4vw + 1rem, 4.75rem)"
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
  section: "clamp(64px, 7vw, 104px)"
  gutter: "clamp(16px, 3.5vw, 40px)"
  container: "1320px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    padding: "0 28px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.action-deep}"
  copy-button:
    backgroundColor: "{colors.tile}"
    textColor: "{colors.ink}"
    rounded: "12px"
    height: "44px"
  copy-button-copied:
    backgroundColor: "{colors.good-deep}"
  copy-button-failed:
    backgroundColor: "{colors.widget-black-bad}"
    textColor: "{colors.ink}"
  step-marker:
    textColor: "{colors.muted}"
    typography: "{typography.title}"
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

It is simple and short on purpose: one grey ground, ink, the system font, and what is not needed yet is folded. The
visual interest comes from the widgets themselves (the hero shows them at their own size, on an iPhone), not
from decoration.

**Key Characteristics:**
- A light grey ground; widgets keep the iOS radius of 22px and the step mockups are white with the same radius. Text
  sections are not cards: rules separate them.
- No accent: buttons, the brand mark and focus rings are ink.
- Colour means status, on the page and in the widgets, and nothing else has one: grey while you get there, green for a goal met or in
  range, amber worth a look.
- The system font (SF Pro on Apple devices), heavy and tightly tracked in headings: the iOS look, no web font.
- No template blocks: no stat rows, no check-pill rows, no icon tiles, no closing banner, no text revealed on scroll.

## Colors

### Action
- **Ink** (`action`): primary button, the brand mark, focus rings, the highlighted row of the screen mockups. **Action
  Deep** fills the button from the bottom on hover. On the dark code block the copy button is a white tile.

### Status
- **Good** (`good`): in range or a good deviation; the green chip of the colour key. **Good Deep** (`good-deep`): the
  copied state, where white text needs it (5:1).
- **Bad** (`bad`): worth a look; the amber chip of the colour key. No warning boxes: the "shown only once"
  line of step 3 is a bold instruction with a reassuring follow-up, not an alarm.

### Neutral
- **Ground**; **Tile** for the step mockups.
- **Ink** and **Muted**: text; muted for leads, captions and nav links at rest.
- **Line**: the rules above each step, problem and question.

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
**The No-Accent Rule.** Nothing on the page has a colour of its own: actions are ink, and green and amber always say
status (a copied installer is a goal met, so its button fills with green). No per-metric hues.

**The Status Rule.** Grey = progress, no verdict yet; green = goal met, in range or a good deviation; amber = worth a look. The arrow and the word give the
direction; the colour says whether it matters.

**The Palette Contract Rule.** Changing a widget colour changes `THEMES`/`AUTO_DRAWN`, the table above and the `--w-*` /
`--d-*` tokens in `site.css` together, and bumps `VERSION`. Mockup times read 18:32.

## Typography

The system font stack, so the page reads like iOS: SF Pro Display on Apple devices, Segoe UI or Roboto elsewhere. No web
font is downloaded. Figures inside the widgets are the heaviest text on the card (SF Pro, 800).

- **Display** (h1): 800, up to 4.75rem, line-height 1.02, tracking −0.035em, all in ink.
- **Headline** (h2): 800, up to 2.5rem, tracking −0.03em. No eyebrow labels above headings: the heading carries the section.
- **Title** (h3): 700. **Lead**: 1.15rem, muted, at most 52ch. **Body**: 1rem / 1.55.

## Layout

- Container 1320px with a fluid gutter; blocks 20px apart; sections start `clamp(64px, 7vw, 104px)` apart. The page is about four
  screens on a computer and five on a phone: a new block has to replace another or fold.
- **Widget mockups** are iPhone 15 Pro size, the size the script is laid out for: small 158px, medium 338 × 158, large
  338 × 354, with 22px between widgets as on the Home Screen. Under 386px they shrink as a whole with `zoom`; step 5's Home Screen, under 440px and again under 360px.
- **Hero:** on the left the headline, the lead, the button, what it takes (the free Scriptable app, a key
  from Garmin Connect, about 10 minutes) and one plain line. On the right, the upper part of an iPhone 15 Pro at its own size (393pt wide), rising from the
  hairline that closes the hero: the medium activity and metrics widgets, and blank app tiles on a
  slate wallpaper. The widgets follow the theme switch. It is a drawing, with nothing to operate. Under 960px it goes
  below the text; on phones it shrinks as a whole with `zoom`.
- **Section heads:** one column, the h2 straight above its lead and its content.
- **Widgets:** a view, drawn at every size. The picker ("Vista", a native select beside the theme switch, in two groups: several figures or a single metric) has the 11 views that draw something different
  (`pasos` and `battery` are left out: they draw the same as activity and health); under them, the exact words to type in Parameter,
  with the theme when it is fixed. The shelf has three cards: the medium with the small one and four blank apps, the
  large, and the Lock Screen (a rectangular and a round widget). Three across from 1140px, one row you swipe below. It
  opens on health, as the hero already shows activity. The theme switch, labelled "Tema" (Automático / Blanco / Negro, the script's own choices), sits in the section head and changes
  the widgets only. Automático is the default: it draws the visitor's light or dark mode, as iOS does, and follows it.
  Under the shelf, the colour key (the widget's own green and amber chips, each with its meaning) and what depends on the watch.
- **Keys:** on-screen buttons named in the steps are white chips on the ground; an arrow and a no-break space travel
  with the key after it, so a path never leaves an arrow at the end of a line.
- **Install:** the head has the requirements, one privacy note (data goes straight from Garmin to the iPhone; the project stores
  nothing; the key stays in the Keychain) and, from 960px, the page's only QR, since the widget is installed on the
  iPhone. Then the five steps, one line each under a hairline rule: they are the index and the guide at once. One is open at a
  time, the first to begin with; the title tapped stays where it is, the address keeps `#step-N` so a visitor back from
  Garmin Connect or Scriptable finds the same step open, and any link to a step, or to something inside it, opens it.
- **Inside a step:** from 960px the instructions take the left column (60ch) and the mockup or the installer code the right one. Every step carries a small brandless mockup of the screen it sends you to (the App Store listing, which is the App Store link itself, the
  key page with the start and the end of the key showing, the script's key alert, the alert that confirms how the saved key ends,
  then its menu, the Edit Widget sheet with Parameter left optional), drawn white. Steps are numbered substeps in ink, while the context above them and the notes for when something goes wrong stay
  muted and smaller; step 4's alerts carry the number of their substep (2, 3, 4), and step 3's key mockup underlines the
  last 4 characters that step 4 checks. A way round a substep
  (the link that opens the Garmin app) sits right under it. Step 5 ends on the payoff: the Home Screen with the medium widget
  on it (a dark wallpaper and four app tiles) and one optional next step that links to the widget options, which a link
  unfolds. Step 2 adds, on wide screens only, that a copy made on the computer only reaches the iPhone with Universal Clipboard.
- **Help:** two lists side by side, problems and questions, every entry a line that unfolds; problems are ordered by how often each case happens (empty
  widget first), and the steps link to the exact one, which opens on arrival. A last line for whoever is
  still stuck (GitHub, what to tell, never the key).
- **Language notice:** only when the English texts fail to load: one bilingual line under the nav, on the ground, with a
  Retry button in ink.
- **Footer:** under a hairline, the disclaimer, GitHub and report an issue.
- **Phones:** the shelf is one row you swipe (scroll snap) with the edge of the next card showing, a labelled
  region the keyboard can focus and scroll. Nav: the brand (the full name, smaller, with "Widget" on a second line under 420px, so
  it never reads as Garmin's own; the mark alone under 380px), Instalar filled in ink, Ayuda (to the help) and EN, all
  44px tall.

## Motion

What moves, fills like a tank. Text never waits for an animation, and `prefers-reduced-motion` stops all of it.

- **The glance (the one big moment):** as the page opens, the iPhone shows its Lock Screen (one rectangular widget and two round ones: two rectangular ones side by side read as six bars) while the tanks fill, unlocks upwards at
  1.7s and the Home Screen comes forward as its own tanks fill; all done in 3.2s. CSS only (`unlock`, `forward`), once, starting when the texts are in
  (`.i18n-ready`). With reduced motion, or without JavaScript, it is on the Home Screen from the start.
- **The gallery, the first time it is seen and when the view changes:** tanks and week bars fill, the gauge's line finds its place and Body Battery's day
  wipes in. Only the drawings move; the cards and their figures are there from the start.
- **Buttons fill from the bottom** on hover, and the copy button fills with green once copied.
- **Folds:** the content comes down from its title (0.35s) and the plus loses a stroke. Step 5's widget fills as it opens.
- **Theme switch:** the mockups cross-fade (0.4s).

## Do's and Don'ts

- Do put new text on the ground, separated by rules; only widgets and screen mockups get a shape.
- Do keep the widget mockups faithful to the script, and change both together.
- Don't add an accent colour, gradients outside the widgets, or shadows and coloured glows on tiles or buttons.
- Don't colour a metric by its kind.
