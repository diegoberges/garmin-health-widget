---
name: Garmin Health Widget
description: Garmin data on the iPhone's Home and Lock Screen widgets as metric cards; the website is a sports-event programme on one dark ground with grey charts whose only colour is status, and the widget draws in two fixed themes (white, black) or follows iOS light/dark.
colors:
  # Website (one dark world; :root in web/assets/site.css)
  ground: "#0b0e13"
  ink: "#eef2f7"
  muted: "#9ba8ba"
  panel: "#151a22"
  track: "#2a313c"
  good: "#27d271"
  warn: "#e6a400"
  bar: "#454c57"
  met: "#2f8a5a"
  range: "rgb(39 210 113 / 0.16)"
  lemon: "#f2d43a"
  lemon-light: "#f7e27a"
  navy: "#13294b"
  code-ink: "#d6dde8"
  warn-ink: "#f2c75c"
  warn-wash: "rgb(230 164 0 / 0.12)"
  selection: "rgb(242 212 58 / 0.35)"
  line: "rgb(255 255 255 / 0.14)"
  grid: "rgb(255 255 255 / 0.045)"
  # Widget palettes (THEMES and AUTO_DRAWN in scriptable/Garmin Health.js); the web mockups use white and black
  widget-white-tile-top: "#ffffff"
  widget-white-tile-bottom: "#eef1f5"
  widget-white-ink: "#13294b"
  widget-white-good: "#05773b"
  widget-white-bad: "#875900"
  widget-white-bar: "#c9d0da"
  widget-white-met: "#4fa97a"
  widget-black-tile-top: "#272c35"
  widget-black-tile-bottom: "#15181e"
  widget-black-ink: "#ffffff"
  widget-black-good: "#27d271"
  widget-black-bad: "#e6a400"
  widget-black-bar: "#454c57"
  widget-black-met: "#2f8a5a"
  widget-auto-line: "#8a94a6"
  widget-auto-met: "#3a9d68"
  widget-auto-good: "#22a95c"
  widget-auto-bad: "#d48a00"
typography:
  display:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.4rem, 5.4vw + 0.6rem, 4.75rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 115"
  headline:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2rem, 3.2vw + 1rem, 3.25rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 112"
  title:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 106"
  figure:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.6rem, 1.6vw + 1.1rem, 2.15rem)"
    fontWeight: 750
    lineHeight: 1.1
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 75"
  action:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 700
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 110"
  body:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  lead:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.1rem, 0.6vw + 1rem, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 600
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
  control: "2px"
  code: "3px"
  widget-chip: "3px"
  widget-plot: "5px"
  widget: "22px"
spacing:
  half-module: "24px"
  module: "48px"
  section: "72px"
  section-wide: "96px"
  gutter: "clamp(20px, 4vw, 40px)"
  container: "1152px"
components:
  button-primary:
    backgroundColor: "{colors.lemon}"
    textColor: "{colors.navy}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "0 28px"
    height: "56px"
  button-primary-hover:
    backgroundColor: "{colors.lemon-light}"
  copy-button:
    backgroundColor: "{colors.lemon}"
    textColor: "{colors.navy}"
    rounded: "{rounded.control}"
    padding: "0 22px"
    height: "44px"
  copy-button-hover:
    backgroundColor: "{colors.lemon-light}"
  copy-button-copied:
    backgroundColor: "{colors.widget-black-ink}"
    textColor: "{colors.navy}"
  copy-button-failed:
    backgroundColor: "{colors.warn}"
    textColor: "{colors.navy}"
  code-block:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.code-ink}"
    typography: "{typography.code}"
    padding: "18px"
  note:
    backgroundColor: "{colors.warn-wash}"
    textColor: "{colors.warn-ink}"
    padding: "14px 18px"
  nav-link:
    textColor: "{colors.muted}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "44px"
  lang-switch:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "44px"
  step-marker:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.lemon}"
    size: "44px"
  widget-tile:
    backgroundColor: "{colors.widget-black-tile-top}"
    textColor: "{colors.widget-black-ink}"
    typography: "{typography.widget-label}"
    rounded: "{rounded.widget}"
    padding: "14px 14px 10px"
---

# Design System: Garmin Health Widget

## Overview

**Creative North Star: "The Sports Programme"**

The website is the printed programme of a sports event, set on a near-black ground: a visible 48px grid ruled across the page, big figures and headings in one grotesque, and charts drawn like the widget's own: grey bars and lines, with green and amber only where a value says something. It is deliberately not an Apple product page (no pure OLED black, no neon, no SF display type) and not a generic app landing.

The widget shows metric cards: one big figure, its status against your normal range and the last days with that range shaded. **Colour means status only**, on the page as in the widget: green when a value is in range, a deviation is the good one or a goal is met; amber when it is worth a look. No metric has a colour of its own. Lemon is the page's action colour and never enters a chart.

The website has one world, dark. The widget follows iOS light/dark by default, or a fixed theme (white or black) chosen by a widget parameter. The mockups are in the black theme, and a two-button preview (Negro / Blanco) recolours the Home Screen mockups.

Density is generous and rhythmic: every section is a whole number of grid modules. Flat, square, unshadowed.

**Key Characteristics:**
- One family, Archivo variable, used across its width axis: expanded heavy headings, condensed tabular figures, normal-width body.
- A visible 48px grid as the layout module; sections are 2 (phone) or 3 (desktop) modules of padding.
- The normal-range band (a green-tinted strip with an ink line running through it) is the page's motif: one module tall across the hero, on the legs of the data route and, thin, on the footer.
- The hero figure is fourteen days of steps: grey bars, the days that met the goal in muted green, today inside its goal-high slot.
- Square controls (2px), rectangular lemon action with navy text, no shadows, no gradients outside the widget tile.
- The widget's palettes are a contract with the script, recorded below.

## Colors

The page is near-black with light ink; colour comes only from status (green, amber) and lemon.

### Primary
- **Action Lemon** (lemon): the primary action, the copy button, step markers and progress ring, focus outline, selection wash and the installer's keywords. Lemon Light on hover. Text on lemon is always **Programme Navy** (navy).

### Status
- **Good** (good): in range, a good deviation, a goal met. On the page: the met bar of the brand mark and favicon, the "Listo" check. The tint **Range** (range) shades the normal band.
- **Warn** (warn): worth a look, and failures: the copy-failed state, the struck server on the data route; the warning note is its wash (warn-wash, warn-ink).
- **Met** (met): bars of days that met the goal, a muted green so a chart of good days does not shout.

### Neutral
- **Night Ground** (ground): the page, with the grid ruled over it in grid lines.
- **Ink** (ink) and **Muted Ink** (muted): text; muted for leads, labels, captions and nav links at rest. Links are ink with an underline.
- **Panel** (panel): the privacy band and the code block.
- **Bar** (bar): bars of days that missed the goal. **Track** (track): the empty part of the install progress ring.
- **Line** (line): rules, the steps line, accordion dividers and 1px inset hairlines.

### Widget palettes (contract with `scriptable/Garmin Health.js`)
`THEMES` in the script defines two palettes with `bg` (two vertical gradient stops), `ink`, `muted` (ink alpha), `good`, `bad`, `glyph` (the mark cut out of a chip), and the drawn colours `line`, `plot`, `bar`, `met`, `dot`. The mockups copy them as `--w-*` (text, chips) and `--d-*` (charts) tokens.

| Theme | Tile | Ink / muted | Good / bad | Bar / met | Line / plot |
|---|---|---|---|---|---|
| white | #ffffff → #eef1f5 | #13294b / 72 % | #05773b / #875900 | #c9d0da / #4fa97a | #13294b / ink 6 % |
| black | #272c35 → #15181e | #ffffff / 55 % | #27d271 / #e6a400 | #454c57 / #2f8a5a | #ffffff / ink 7 % |

- **Choice:** the parameter `tema=blanco|negro` (or `theme=white|black`) fixes a theme. Without it the widget follows iOS light/dark: text, background and chips through `Color.dynamic`.
- **Drawn images in the automatic theme:** charts are images and cannot switch with the system, so `AUTO_DRAWN` draws them in a grey that reads on both grounds (line #8a94a6, plot and bars in it at 14 % and 38 %, met #3a9d68, good #22a95c, bad #d48a00).
- **Lock Screen:** the widget draws white and iOS tints it; the web mockup puts it on the same tile as the others so every mockup shares one background.

### Named Rules
**The Status-Only Rule.** Colour says whether a value matters, never which metric it is. Green = in range, good deviation or goal met; amber = worth a look; everything else is ink, muted ink or grey. The arrow and the word give the direction. No blue for steps, orange for calories or any per-metric hue, on the page or in the widget.

**The Muted-Met Rule.** Bars of met days use the muted green (`met`), not the status green: a good week should read calm.

**The Lemon-Is-Action Rule.** Lemon is the action and the selection. It never colours a chart, a band or a figure.

**The Palette Contract Rule.** A change to a widget palette changes `THEMES` (or `AUTO_DRAWN`) in the script, the tokens here and the `--w-*` / `--d-*` mockup tokens in `site.css` together. Mockup times read 18:32, never 9:41.

## Typography

**Display Font:** Archivo variable (wght 100-900, wdth 62-125), self-hosted woff2 in latin and latin-ext, with -apple-system, Helvetica Neue, Arial fallback.
**Body Font:** Archivo at normal width.
**Label/Mono Font:** system monospace (ui-monospace, SF Mono, Menlo) only for code and the installer.

**Character:** One grotesque stretched to do every job, like a race programme set from one type case: wide and heavy for headings, narrow and tabular for figures, plain in between.

### Hierarchy
- **Display** (800, wdth 115, clamp 2.4-4.75rem, 0.98): the hero headline; also "Listo" at the end of the install (clamp 2.6-4.5rem).
- **Headline** (800, wdth 112, clamp 2-3.25rem, 1.02): section titles.
- **Title** (700, wdth 106, 1.3rem, 1.2): sub-heads; install step titles grow to clamp(1.3rem, 1vw + 1rem, 1.6rem).
- **Figure** (750, wdth 75, tabular, clamp 1.6-2.15rem, 1.1): the condensed cut for numbers set on the page; step numbers use it at 800, 1.35rem.
- **Action** (700, wdth 110, 1.1rem): the primary button; the language switch uses wdth 112.
- **Body** (400, 1rem, 1.6), leads at clamp 1.1-1.3rem, line length capped at 40-64ch.
- **Label** (600, 0.78rem): figure labels and table heads (0.85rem), muted, never uppercase.

### Named Rules
**The One-Family Rule.** Archivo is the only typeface on the page. Width, not a second family, separates headings from figures from text. Inside widget mockups the system face draws what the widget draws: bold SF Mono for figures (with a narrowed thousands separator and the unit lower and lighter in SF), SF for labels. Mono also sets code.

**The Tabular Figures Rule.** Every number that can change is tabular (Archivo `tnum` on the page, monospaced in the mockups).

## Layout

The ground carries a visible 48px grid (1px grid lines), centred at the top, so the module is literal. Sections take a module and a half (72px) of vertical padding on phones and 2 modules (96px) from 880px. The hero starts one module below the nav. The container is 1152px with gutters of clamp(20px, 4vw, 40px); hero columns are 1.1fr / 1fr with a one-module gap; the lock-screen phone is 9 modules tall; home-screen widgets sit on a 3-column grid with a one-module row gap from 1152px.

The normal band breaks the container: a strip one module tall, bled to the full viewport width, shaded in range with an ink line (2px, non-scaling) wandering through it and leaving it once. On desktop it crosses the page under the headline and the chart; on phones the visitor first reads what it is: headline, lead, action and trust line fit the first screen, then the band and the chart follow. The hero chart carries no figures or labels on purpose; the example values live in the figure's accessible name. The footer repeats the band at 12px with a 2px line across its top edge.

Breakpoints observed: 480, 640, 760, 880, 960, 1152px. Install becomes two columns (5fr / 7fr, sticky head with a 168px progress ring) at 960px; below that a 44px progress ring sticks above the steps.

### Named Rules
**The Whole-Module Rule.** Vertical rhythm is counted in 48px modules (24px halves inside groups). Section padding that is not a multiple of the module breaks the programme.

## Elevation & Depth

None. The system is flat: no drop shadows, no glow, no blur, no gradients on the page. Depth is planes of colour: the privacy band, the code block, the normal band. Where an edge is needed it is a 1px inset hairline in line (language switch) or the widget edge (mockups). The small progress ring sits on a disc of the ground so the grid does not run through it; the hero chart lets the grid run behind it, like graph paper.

### Named Rules
**The Flat Programme Rule.** Nothing floats. Hover lifts the action 2px in position, never with a shadow.

## Shapes

Square by default. Controls take 2px corners (buttons, nav links, focus ring); inline code and keys 3px. Step markers (44px) are squares drawn with a 3px inset stroke, joined by a 2px line that ends at the last marker. Rounded forms belong only to the objects being depicted: widget mockups (22px tiles, 5px chart plots, 3px chips) and the lock-screen card; and the big "Listo" check, which is the widget's chip.

Rings remain only in the install progress ring and on the Lock Screen mockup (in the tile's ink, on the same tile as every other mockup): SVG circles with `pathLength="100"`, square arc ends, filling clockwise from the top. The brand mark is a tiny bar chart: two grey bars rising to a green one, the day the goal was met; the favicon puts it on the widget's black ground.

## Components

### Buttons
- **Shape:** rectangular, nearly square corners (2px).
- **Primary:** lemon with navy text, 56px tall, 28px side padding, Archivo 700 at wdth 110.
- **Hover / Focus:** Lemon Light and a 2px lift over 0.25s ease-out; press scales to 0.98. Focus is a 3px lemon outline offset 3px.
- **Copy button:** lemon on the code bar, 44px tall, always at the bar's end; white with navy when copied (2s), amber with navy when copying failed (10s, or until the next attempt). On failure the text appears on its own line under the button, the code opens, wraps its lines and is left selected.

### Navigation
- **Style:** a 68px row on the grid: brand (mark + name, 700), Instalar, Ayuda, GitHub, language switch. Links muted, 500, 44px targets, ink on hover. The language switch is a 1px inset box in ink at wdth 112.
- **Mobile:** the help link reads "Ayuda", like the section it opens ("Ayuda": the FAQ and troubleshooting). Below 640px GitHub hides; below 480px the name shortens to "Garmin Health" (the name Scriptable shows) and Instalar hides, since the hero button sits right under it.

### Privacy band
- **Style:** no panel. The heading ("Tus datos no pasan por nadie más") and the lead side by side from 880px, then the route the data takes: three stops (watch → Garmin Connect → iPhone) as 56px square tiles with icons drawn in one stroke, joined by legs drawn as the normal band (18px, a 2px ink line through a green tint). The first leg reads "Sincroniza con la app Garmin Connect"; the second reads "Directo · sin servidor intermedio" and the band runs straight through a ghost stop: a 56px dashed tile struck corner to corner in warn amber, captioned with a struck "Servidor" (under the tile on desktop; on phones in the text column, just above the leg's label). The list is named "Camino de tus datos". The iPhone tile has a 2px ink frame and "Tu clave, solo en el Keychain". Below 880px the route runs top to bottom with the band vertical.

### Install steps
- **Style:** an ordered list of five; numbered square markers joined by a 2px line. With JavaScript the step crossing the middle of the screen is current (`aria-current="step"`, a lemon marker with a double frame); every other step is neutral (line-colour frame, muted number; the title keeps the ink). Scrolling past a step does not mark it done: the page cannot know what the user did. Without JavaScript every marker shows the lemon frame.
- **Where you are:** on desktop the sticky ring holds the step number at display size, "de 5" and the step's title; on phones a sticky bar reads "Paso N de 5 · title" beside a small ring. The ring's fill is the step (n/5), set by app.js with the number, so the two never disagree; scrolling back above the list returns to step 1.
- **Installer syntax:** keywords lemon, strings ink, names muted: no status colour in code. A warning note is a flat amber wash with its strong text in warn-ink.
- **Code block:** panel ground, mono 0.8rem/1.65, with a bar holding only the copy button (left, under "Copia el instalador:"); the code itself sits in a collapsed "Ver código del instalador" details, which also holds the manual-install path.
- **Step 5:** leads with the one step people miss (choose Garmin Health under Script); the optional widget parameters sit in a collapsed details with a table.
- **Close:** the widget's "done" chip drawn big (a green square whose check draws once) and "Listo" at display size, with a link to troubleshooting.
- **Open on iPhone (from 960px):** under the section lead, a 104px QR (`web/assets/qr.svg`, static, ink on light with a 4-module quiet zone, encodes the site root so the phone picks its own language) beside "Ábrelo en tu iPhone", the short URL and a note that the key can be created on the computer. Hidden on phones.
- **Step 2:** in the order you act: copy, then what the installer does as an aside under the box, then a short numbered sequence (lemon numbers: open Scriptable and tap +; paste and tap ▶; on "Instalado ✅" go to step 3) and "¿No aparece?" linking to troubleshooting.
- **Step 5:** the lead warns about the last point (choosing the script) and links to troubleshooting.
- **Wording:** the key is "tu clave" everywhere (the step 3 title adds "Personal API Key" once); in Spanish the Keychain is "el llavero (Keychain) del iPhone" on first use.

### Accordion (FAQ)
- **Style:** rows between 1px lines, 64px minimum, 600 weight question; a drawn plus rotates 135deg into a cross; content height animates over 0.35s.
- **Troubleshooting** is the last row (`#trouble`), a symptom/fix table; its first row covers an installer that errors or never says "Instalado ✅". Any in-page link to a collapsed `details` opens it before the browser scrolls, also when the hash is already in the address.

### Widget mockups (signature)
- Bare widget tiles on the grid, no phone frames, in three columns from 1152px (two from 880px, one on phones), each under a muted heading: **Actividad (por defecto)**: medium, large, and the small `pasos` and `min`; **Salud**: medium `salud` (Body Battery), medium `metricas`, small `reposo` and `hrv`; **Pantalla de bloqueo**: one card with the inline line, the clock, the activity circular and rectangular widgets and, below, the `salud` ones. A caption under each tile names its size and parameter; one muted line above says how the parameter picks the view (linking to `#params`) and one under the grid explains the colours and the normal range.
- Widgets sit at their iOS point sizes (170, 364 × 170, 364 × 382) and copy what the script draws, element for element: header (symbol, name, sync time at the right), the figure in bold mono, the status chip, and the charts as inline SVG at the script's pixel sizes (sparklines with the normal band, daily bars with the dashed goal and today's slot, the cumulative week, the Body Battery curve, progress bars). Chart parts are classes (`d-plot`, `d-band`, `d-line`, `d-bar`, `d-met`…) coloured by the `--d-*` tokens, so the theme preview recolours them.
- The sample data are the proposal's: 7.643 steps of 10.000, 320 of 500 kcal, 190 of 500 weekly minutes (27 today), Body Battery 72, resting 49 (low, green), stress 45 (high, amber). Values that change with the language (separators, words) carry i18n keys.
- Below 404px the medium and large tiles, the pairs of small ones and the lock card scale as a whole with `zoom` (0.92, 0.76 below 360px) instead of squeezing their contents.
- **Theme preview:** two square buttons (Negro / Blanco, `aria-pressed`; the section lead says the default follows iOS), sticky at the top on phones (below 880px), set `data-widget-theme` on the grid; it recolours every tile, the lock card included: all mockups share one tile background.

### Motion
- Ease-out `cubic-bezier(0.16, 1, 0.3, 1)` throughout; nothing re-animates.
- On load (after texts are applied): the hero bars rise from the baseline (0.9s, `--ease-count`), staggered 45ms from 120ms; the band's line runs in from the left over 1.4s.
- The install progress ring moves to the current step over 0.6s ease-out.
- The "Listo" check waits undrawn (`data-draw`, set by JS only when motion is allowed) and draws once as it enters the screen (`is-drawn`). Without JS it shows complete.
- `prefers-reduced-motion: reduce`: every element shows its final state.

## Do's and Don'ts

### Do:
- **Do** put every page colour on a `:root` custom property; literal colours stay inside the theme swatches.
- **Do** use colour for status only: green in range or done, amber worth a look, grey and ink for the rest.
- **Do** mirror any change to the widget's `THEMES` or `AUTO_DRAWN` in the widget tokens here and the mockup tokens in `site.css`.
- **Do** count vertical space in 48px modules and keep the grid visible.
- **Do** separate type roles by Archivo's width axis: expanded headings (wdth 106-115), condensed tabular figures (wdth 75), normal body.
- **Do** write any visible text in both languages: the Spanish in the HTML equals `es.json`, with the same key in `en.json`.
- **Do** give every animation a final static state for reduced motion and without JavaScript.

### Don't:
- **Don't** give a metric its own colour (no steps blue, calorie orange or intensity green), on the page or in a widget.
- **Don't** add shadows, glows or blur; depth is planes of colour and 1px inset hairlines.
- **Don't** use lemon in a chart, a band or as a figure colour.
- **Don't** add a second typeface; the system faces stay inside widget mockups and mono inside code.
- **Don't** add gradients outside the widget tile.
- **Don't** round controls beyond 2-3px; rounded corners belong to the depicted widgets and phone.
- **Don't** add a light theme or theme switch to the website; the themes belong to the widget (the preview recolours only its mockups).
- **Don't** use Garmin's logo, colours or brand marks.
