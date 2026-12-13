---
name: Garmin Health Widget
description: Garmin data on the iPhone's Home and Lock Screen widgets; the website is a sports-event programme on one dark ground, and the widget draws in two fixed themes (white, black) or follows iOS light/dark.
colors:
  # Website (one dark world; :root in web/assets/site.css)
  ground: "#0b0e13"
  ink: "#eef2f7"
  muted: "#9ba8ba"
  panel: "#151a22"
  track: "#2a313c"
  steps-blue: "#4a93fe"
  kcal-orange: "#f9762c"
  intensity-green: "#27d271"
  lemon: "#f2d43a"
  lemon-light: "#f7e27a"
  navy: "#13294b"
  code-ink: "#d6dde8"
  warn-ink: "#ffb27a"
  warn-wash: "rgb(255 148 64 / 0.12)"
  selection: "rgb(242 212 58 / 0.35)"
  body-battery: "#94d53c"
  line: "rgb(255 255 255 / 0.14)"
  grid: "rgb(255 255 255 / 0.045)"
  # Widget palettes (THEMES in scriptable/Garmin Health.js); the web mockups use the black one
  widget-white-tile-top: "#ffffff"
  widget-white-tile-bottom: "#eef2f7"
  widget-white-track: "#dde3ea"
  widget-white-ink: "#13294b"
  widget-white-steps: "#1d5fd0"
  widget-white-kcal: "#c25400"
  widget-white-int: "#17804a"
  widget-black-tile-top: "#1b2029"
  widget-black-tile-bottom: "#0d1016"
  widget-black-track: "#2a313c"
  widget-black-ink: "#ffffff"
  widget-black-steps: "#4a93fe"
  widget-black-kcal: "#f9762c"
  widget-black-int: "#27d271"
  widget-auto-ink: "#8a94a6"
  widget-auto-steps: "#4a93fe"
  widget-auto-kcal: "#f9762c"
  widget-auto-int: "#27d271"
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
  widget:
    fontFamily: "ui-rounded, SF Pro Rounded, -apple-system, BlinkMacSystemFont, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 650
    lineHeight: 1.2
    fontFeature: "'tnum'"
rounded:
  control: "2px"
  code: "3px"
  widget-tile: "10px"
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
    backgroundColor: "{colors.kcal-orange}"
    textColor: "{colors.widget-black-ink}"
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
    typography: "{typography.widget}"
    rounded: "{rounded.widget}"
    padding: "14px 14px 10px"
---

# Design System: Garmin Health Widget

## Overview

**Creative North Star: "The Sports Programme"**

The website is the printed programme of a sports event, set on a near-black ground: a visible 48px grid ruled across the page, three parallel colour lanes, big figures and headings in one grotesque. It is deliberately not an Apple product page (no pure OLED black, no neon rings, no SF display type) and not a generic app landing. The rings are the subject, drawn in the project's own colours: steps blue, active-calorie orange, intensity green, with lemon as the action colour that never fills a ring.

The website has one world, dark. The widget follows iOS light/dark by default, or a fixed theme (white or black) chosen by a widget parameter. The website shows its widget mockups in the widget's black theme, which shares its ring colours and track with the page, and a two-button preview (Negro / Blanco) recolours the Home Screen mockups.

Density is generous and rhythmic: every section is a whole number of grid modules, and the only ornament is the three lanes. Flat, square, unshadowed.

**Key Characteristics:**
- One family, Archivo variable, used across its width axis: expanded heavy headings, condensed tabular figures, normal-width body.
- A visible 48px grid as the layout module; sections are 2 (phone) or 3 (desktop) modules of padding.
- Three full-bleed lanes in the ring colours (one module tall) in the hero; the same three, thinner, crown the footer.
- Own ring palette with one neutral solid track; square arc ends; every ring is a closed circle that fills clockwise from the top.
- Square controls (2px), rectangular lemon action with navy text, no shadows, no gradients outside the widget tile and the lock-screen device.
- The widget's three palettes are a contract with the script, recorded below.

## Colors

The page is near-black with light ink; colour comes only from the three ring colours and lemon.

### Primary
- **Steps Blue** (steps-blue): outer ring, links, the first lane.
- **Action Lemon** (lemon): the primary action, the copy button, step markers and progress ring, focus outline and the selection wash. Lemon Light on hover. Text on lemon is always **Programme Navy** (navy).

### Secondary
- **Active-Calorie Orange** (kcal-orange): middle ring, the copy-failed state; tints the warning note (warn-wash, warn-ink).
- **Intensity Green** (intensity-green): inner ring, the third lane.

### Neutral
- **Night Ground** (ground): the page, with the grid ruled over it in grid lines.
- **Ink** (ink) and **Muted Ink** (muted): text; muted for leads, labels, captions and nav links at rest.
- **Panel** (panel): the privacy band and the code block.
- **Track** (track): the empty part of every ring on the page.
- **Line** (line): rules, the steps line, accordion dividers and 1px inset hairlines.
- **Body Battery** (body-battery): the Body Battery value and chart in widget mockups.

### Widget palettes (contract with `scriptable/Garmin Health.js`)
`THEMES` in the script defines two palettes, each with `bg` (two tile-gradient stops), `track`, `ink`, `steps`, `kcal`, `int`; they are the `widget-white-*` and `widget-black-*` tokens above. (The `color` theme was removed in 2.4.1.)

| Theme | Tile | Track | Ink | Steps | Kcal | Int |
|---|---|---|---|---|---|---|
| white | widget-white-tile-top to -bottom | widget-white-track | widget-white-ink | widget-white-steps | widget-white-kcal | widget-white-int |
| black | widget-black-tile-top to -bottom | widget-black-track | widget-black-ink | widget-black-steps | widget-black-kcal | widget-black-int |

- **Choice:** the parameter `tema=blanco|negro` (or `theme=white|black`) fixes a theme. Without it the widget follows iOS light/dark, using white and black text and tile colours through `Color.dynamic`.
- **Drawn images in the automatic theme:** rings and charts are images and cannot switch with the system, so `AUTO_DRAWN` takes the black theme's ring colours (the website's), with a track of #8a94a6 at 30%. A default install therefore shows the page's ring colours in both light and dark mode.
- **Status colours** (`STATUS`, widget-only, each [on light ground, on dark ground]): good #05773b / #27d271, fair #4d7800 / #94d53c, info #00738d / #00c6e8, warn #875900 / #e6a400, bad #b02b27 / #ff655a, heart #ab285c / #f56696, purple #7a41af / #b682ed. Fixed themes use the dark-ground value only on black.
- **Web link:** the page's ring colours and track equal the widget's black palette; its mockups use `--w-*` tokens set to that palette, and Body Battery uses the `fair` dark value.

### Named Rules
**The Neutral Track Rule.** The empty part of a ring is one solid neutral (page `--track`, widget `track`), never a dimmed copy of the ring's colour. This holds on the page and in every widget theme.

**The Closed Ring Rule.** Rings are full circles: the neutral track closes, and the arc fills it clockwise from 12 o'clock (web: `pathLength` 100, dash 100, `rotate(-90deg)`; script: `strokeArc` from 0° to `ringEnd(v)`). An open gauge was tried and dropped because the gap read as a cut-off ring. What makes them ours is the square arc end, the neutral track and our own colours. Status colours are our own (`STATUS`, page `--good`, `--info`, `--warn`, `--heart`, `--purple`), never the iOS system palette, and mockup times read 18:32 (Sync), never 9:41.

**The Lemon-Is-Not-A-Ring Rule.** Lemon is the action and the selection. It never fills a ring or a lane, or colours a figure.

**The Palette Contract Rule.** A change to a widget palette changes `THEMES` in the script and the matching widget tokens here; a change to the page's ring colours or track changes the widget's black palette and the `--w-*` mockup tokens with it.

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
**The One-Family Rule.** Archivo is the only typeface on the page. Width, not a second family, separates headings from figures from text. The system rounded face appears only inside widget mockups (because the widget draws with it), and mono only for code.

**The Tabular Figures Rule.** Every number that can change (ring values, widget stats, lock-screen bars) is tabular.

## Layout

The ground carries a visible 48px grid (1px grid lines), centred at the top, so the module is literal. Sections take a module and a half (72px) of vertical padding on phones and 2 modules (96px) from 880px. The hero starts one module below the nav. The container is 1152px with gutters of clamp(20px, 4vw, 40px); hero columns are 1.1fr / 1fr with a one-module gap; the lock-screen phone is 9 modules tall; home-screen widgets sit on a 3-column grid with a one-module row gap from 1152px.

The lanes break the container: three 12px lines with 6px gaps, one module in all, bled to the full viewport width. Each lane is a ring unrolled: steps, kcal, int, in the rings' order, with the ground showing between them as it does between the rings. No other colour enters the lanes. On desktop they cross the page under the headline and rings; on phones the visitor first reads what it is: headline, lead, action and trust line fit the first screen, then the lanes and the rings follow. The hero rings carry no figures or labels on purpose (the figures panel was removed in #13); the example values live in the figure's accessible name. The footer repeats the lanes at 4px with 2px gaps across its top edge.

Breakpoints observed: 480, 640, 760, 880, 960, 1152px. Install becomes two columns (5fr / 7fr, sticky head with a 168px progress ring) at 960px; below that a 44px progress ring sticks above the steps.

### Named Rules
**The Whole-Module Rule.** Vertical rhythm is counted in 48px modules (24px halves inside groups). Section padding that is not a multiple of the module breaks the programme.

## Elevation & Depth

None. The system is flat: no drop shadows, no glow, no blur, no gradients on the page. Depth is planes of colour: the privacy band, the code block, the lanes. Where an edge is needed it is a 1px inset hairline in line (language switch) or the widget edge (mockups). The hero rings and the small progress ring sit on a disc of the ground so the grid does not run through them.

### Named Rules
**The Flat Programme Rule.** Nothing floats. Hover lifts the action 2px in position, never with a shadow.

## Shapes

Square by default. Controls take 2px corners (buttons, nav links, focus ring); inline code and keys 3px. Step markers (44px) are squares drawn with a 3px inset stroke, joined by a 2px line that ends at the last marker. Rounded forms belong only to the objects being depicted: widget mockups (22px tiles, 10px inner tiles, round legend dots) and the lock-screen card.

Rings are SVG circles with `pathLength="100"`, so a value is a dash offset. Arc ends are square (`stroke-linecap: butt` on the web; polyline strokes in the widget). Stroke width is proportional, about a tenth of the ring's diameter (10-12.5 units in a 100 viewBox; 16 for the small progress ring). The brand mark is three vertical bars in the ring colours; the favicon puts them on navy.

## Components

### Buttons
- **Shape:** rectangular, nearly square corners (2px).
- **Primary:** lemon with navy text, 56px tall, 28px side padding, Archivo 700 at wdth 110.
- **Hover / Focus:** Lemon Light and a 2px lift over 0.25s ease-out; press scales to 0.98. Focus is a 3px lemon outline offset 3px.
- **Copy button:** lemon on the code bar, 44px tall, always at the bar's end; white with navy when copied (2s), orange with navy when copying failed (10s, or until the next attempt). On failure the text appears on its own line under the button, the code opens, wraps its lines and is left selected.

### Navigation
- **Style:** a 68px row on the grid: brand (mark + name, 700), Instalar, Ayuda, GitHub, language switch. Links muted, 500, 44px targets, ink on hover. The language switch is a 1px inset box in ink at wdth 112.
- **Mobile:** the help link reads "Ayuda", like the section it opens ("Ayuda": the FAQ and troubleshooting). Below 640px GitHub hides; below 480px the name shortens to "Garmin Health" (the name Scriptable shows) and Instalar hides, since the hero button sits right under it.

### Privacy band
- **Style:** no panel. The heading ("Tus datos no pasan por nadie más") and the lead side by side from 880px, then the route the data takes: three stops (watch → Garmin Connect → iPhone) as 56px square tiles with icons drawn in one stroke, joined by legs of the three ring-colour lanes (the hero bands, 6px). The first leg reads "Sincroniza con la app Garmin Connect"; the second reads "Directo · sin servidor intermedio" and the lanes run straight through a ghost stop: a 56px dashed tile struck corner to corner in kcal orange, captioned with a struck "Servidor" (under the tile on desktop; on phones in the text column, just above the leg's label). The list is named "Camino de tus datos". The iPhone tile has a 2px ink frame and "Tu clave, solo en el Keychain". Below 880px the route runs top to bottom with the lanes vertical.

### Install steps
- **Style:** an ordered list of five; numbered square markers joined by a 2px line. With JavaScript the step crossing the middle of the screen is current (`aria-current="step"`, a lemon marker with a double frame); every other step is neutral (line-colour frame, muted number; the title keeps the ink). Scrolling past a step does not mark it done: the page cannot know what the user did. Without JavaScript every marker shows the lemon frame.
- **Where you are:** on desktop the sticky ring holds the step number at display size, "de 5" and the step's title; on phones a sticky bar reads "Paso N de 5 · title" beside a small ring. The ring's fill is the step (n/5), set by app.js with the number, so the two never disagree; scrolling back above the list returns to step 1.
- **Installer syntax:** keywords lemon, strings intensity green, built-ins steps blue, calls kcal orange: the ring colours, read as syntax. A warning note is a flat orange wash with its strong text in warn-ink.
- **Code block:** panel ground, mono 0.8rem/1.65, with a bar holding only the copy button (left, under "Copia el instalador:"); the code itself sits in a collapsed "Ver código del instalador" details, which also holds the manual-install path.
- **Step 5:** leads with the one step people miss (choose Garmin Health under Script); the optional widget parameters sit in a collapsed details with a table.
- **Close:** the three rings closing and "Listo" at display size, with a link to troubleshooting.
- **Open on iPhone (from 960px):** under the section lead, a 104px QR (`web/assets/qr.svg`, static, ink on light with a 4-module quiet zone, encodes the site root so the phone picks its own language) beside "Ábrelo en tu iPhone", the short URL and a note that the key can be created on the computer. Hidden on phones.
- **Step 2:** in the order you act: copy, then what the installer does as an aside under the box, then a short numbered sequence (lemon numbers: open Scriptable and tap +; paste and tap ▶; on "Instalado ✅" go to step 3) and "¿No aparece?" linking to troubleshooting.
- **Step 5:** the lead warns about the last point (choosing the script) and links to troubleshooting.
- **Wording:** the key is "tu clave" everywhere (the step 3 title adds "Personal API Key" once); in Spanish the Keychain is "el llavero (Keychain) del iPhone" on first use.

### Accordion (FAQ)
- **Style:** rows between 1px lines, 64px minimum, 600 weight question; a drawn plus rotates 135deg into a cross; content height animates over 0.35s.
- **Troubleshooting** is the last row (`#trouble`), a symptom/fix table; its first row covers an installer that errors or never says "Instalado ✅". Any in-page link to a collapsed `details` opens it before the browser scrolls, also when the hash is already in the address.

### Widget mockups (signature)
- Bare widget tiles on the grid, no phone frames: a widget grid (`.widget-grid`) of one column on phones, two from 880px and three from 1152px (364px, 364px, rest). Medium, health view, large, small, and a lock-screen card with the inline, circular and rectangular widgets. Widgets sit at their iOS point sizes (170, 364 × 170, 364 × 382) and copy what the script draws, element for element: SF-Symbol-like icons, rounded system face, tabular figures, and the black palette (or the white one with the preview). Tiles carry no captions; one muted line above the grid names them in order and says the health view is the `salud` parameter, linking to the parameters in step 5 (`#params`, opened by app.js); one muted line under the grid explains the numbers (daily intensity goal = weekly ÷ 7, Body Battery +charged / −drained).
- The grid track is `minmax(0, 1fr)` so a widget never widens the page; below 404px the medium and large tiles scale as a whole with `zoom` (0.92, 0.76 below 360px) instead of squeezing their contents.
- **Theme preview:** two square buttons (Negro / Blanco, `aria-pressed`; the section lead says the default follows iOS), sticky at the top on phones (below 880px) for the whole tile stack, set `data-widget-theme` on the grid; it recolours the Home Screen tiles, not the lock-screen card (iOS tints lock-screen widgets itself).

### Motion
- Ease-out `cubic-bezier(0.16, 1, 0.3, 1)` throughout; nothing re-animates.
- On load (after texts are applied): hero rings draw over 1.4s (`--ease-count`), staggered 140ms from 120ms; each lane runs in from the left with its ring (same duration, curve and stagger).
- The install progress ring moves to the current step over 0.6s ease-out.
- The "Listo" rings wait empty (`data-draw`, set by JS only when motion is allowed) and close once as they enter the screen (`is-drawn`). Without JS they show full.
- `prefers-reduced-motion: reduce`: every element shows its final state.

## Do's and Don'ts

### Do:
- **Do** put every page colour on a `:root` custom property; literal colours stay inside the lock-screen device object and the code block's copy controls.
- **Do** keep ring order outer steps, middle active calories, inner intensity, with square arc ends and a neutral solid track.
- **Do** mirror any change to the widget's `THEMES` in the widget tokens here, and keep the page's ring colours equal to the widget's black palette.
- **Do** count vertical space in 48px modules and keep the grid visible.
- **Do** separate type roles by Archivo's width axis: expanded headings (wdth 106-115), condensed tabular figures (wdth 75), normal body.
- **Do** write any visible text in both languages: the Spanish in the HTML equals `es.json`, with the same key in `en.json`.
- **Do** give every animation a final static state for reduced motion and without JavaScript.

### Don't:
- **Don't** add shadows, glows or blur; depth is planes of colour and 1px inset hairlines.
- **Don't** draw a ring's empty part as a dim copy of its colour, on the page or in any widget theme.
- **Don't** use lemon in a ring or as a figure colour.
- **Don't** add a second typeface; system rounded stays inside widget mockups and mono inside code.
- **Don't** add gradients outside the widget tile and the lock-screen device.
- **Don't** round controls beyond 2-3px; rounded corners belong to the depicted widgets and phone.
- **Don't** add a light theme or theme switch to the website; the themes belong to the widget (the preview recolours only its mockups).
- **Don't** use Garmin's logo, colours or brand marks.
