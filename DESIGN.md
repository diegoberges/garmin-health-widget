---
name: Garmin Health Widget
description: Garmin data on the iPhone's Home and Lock Screen widgets; one dark page where the activity rings are the only ornament.
colors:
  oled-black: "#000000"
  near-white: "#f5f5f7"
  apple-grey: "#a1a1a8"
  hairline: "rgb(255 255 255 / 0.12)"
  steps-cyan: "#00d7ff"
  kcal-red: "#fa114f"
  kcal-red-soft: "#ff7397"
  intensity-lime: "#a6ff00"
  lime-hover: "#b8ff33"
  on-lime: "#0b1400"
  code-black: "#0e0e10"
  code-text: "#d1d1d6"
  tile-top: "#1c1c1e"
  tile-bottom: "#0b0b0c"
  body-battery-green: "#a4d65e"
  status-good: "#34c759"
  status-fair: "#ff9f0a"
  status-poor: "#ff453a"
  status-cool: "#64d2ff"
  metric-heart: "#ff375f"
  metric-floors: "#bf5af2"
typography:
  display:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, sans-serif"
    fontSize: "clamp(2.6rem, 6.4vw + 0.6rem, 5.25rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, sans-serif"
    fontSize: "clamp(2.1rem, 3.6vw + 1rem, 3.5rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  lead:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, sans-serif"
    fontSize: "clamp(1.1rem, 0.6vw + 1rem, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.5
  numeral:
    fontFamily: "ui-rounded, SF Pro Rounded, -apple-system, BlinkMacSystemFont, system-ui, sans-serif"
    fontSize: "clamp(1.3rem, 1.4vw + 1rem, 1.75rem)"
    fontWeight: 650
    lineHeight: 1.1
    fontFeature: "tnum"
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 600
  mono:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "0.8rem"
    lineHeight: 1.65
rounded:
  inline: "6px"
  tile-inner: "10px"
  callout: "16px"
  code: "18px"
  widget: "22px"
  device: "50px"
  pill: "999px"
  circle: "50%"
spacing:
  hair: "4px"
  tight: "12px"
  text: "20px"
  group: "28px"
  block: "48px"
  showcase: "64px"
  gutter: "clamp(20px, 4vw, 40px)"
  section: "clamp(72px, 9vw, 120px)"
  container: "1120px"
components:
  button-primary:
    backgroundColor: "{colors.intensity-lime}"
    textColor: "{colors.on-lime}"
    typography: "{typography.title}"
    rounded: "{rounded.pill}"
    padding: "0 28px"
    height: "56px"
  button-primary-hover:
    backgroundColor: "{colors.lime-hover}"
  button-copy:
    backgroundColor: "{colors.intensity-lime}"
    textColor: "{colors.on-lime}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "44px"
  button-copy-copied:
    backgroundColor: "#ffffff"
    textColor: "{colors.oled-black}"
  button-copy-failed:
    backgroundColor: "{colors.kcal-red}"
    textColor: "#ffffff"
  nav-link:
    textColor: "{colors.apple-grey}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "44px"
  nav-lang-switch:
    textColor: "{colors.near-white}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "44px"
  step-marker:
    backgroundColor: "{colors.oled-black}"
    textColor: "{colors.intensity-lime}"
    rounded: "{rounded.circle}"
    size: "44px"
  code-block:
    backgroundColor: "{colors.code-black}"
    textColor: "{colors.code-text}"
    typography: "{typography.mono}"
    rounded: "{rounded.code}"
    padding: "18px"
  callout-warning:
    backgroundColor: "rgb(250 17 79 / 0.12)"
    rounded: "{rounded.callout}"
    padding: "14px 18px"
  widget-tile:
    backgroundColor: "{colors.tile-top}"
    textColor: "#ffffff"
    rounded: "{rounded.widget}"
    padding: "14px 14px 10px"
---

# Design System: Garmin Health Widget

## Overview

**Creative North Star: "The Closing Rings"**

The site is an OLED-black page that behaves like the Apple Activity app the widget imitates. Three concentric rings (steps outside, active calories in the middle, intensity inside) are the only ornament, and they double as the progress system: the hero rings close when the page arrives, the install guide carries one more ring that fills as the reader scrolls through five steps, and a fully closed set of rings marks "Listo" at the end. Nothing else decorates; hierarchy comes from scale, brightness and ring colour.

Density is low and the reading is mobile first: large Archivo display type set tight, system-stack body copy in near-white and Apple grey, numbers in a rounded tabular face coloured by the ring they belong to. The widget mockups are the one place where a second visual language lives: they reproduce the real Scriptable widget (its dark tile gradient, its point sizes, its health status colours) so the visitor sees exactly what will land on their iPhone.

The page refuses the developer-tool landing: no eyebrow kickers above headings, no emoji card grids, no alternating grey bands. It is an independent project and never borrows Garmin's logo, blue or brand marks.

**Key Characteristics:**
- Pure black (#000) ground, one dark theme, no light mode.
- Colour appears only as ring colour: cyan steps, red active calories, lime intensity.
- Lime is the single action colour (pill buttons, step markers, focus ring, progress ring).
- Archivo 800 for display, iOS system stack for body, SF Pro Rounded for numbers.
- No cards, no elevation; containers exist only where the content is literally a device, a widget, a code block or a warning.
- Motion is ring drawing: once on load, then tied to scroll; reduced motion shows the final state.

## Colors

A black field with three saturated ring hues; everything that is not a ring, a number or an action stays white or grey.

### Primary
- **Intensity Lime** (intensity-lime): the innermost ring and the only action colour. Pill buttons with dark On-Lime text, step-number markers, the install progress ring, the focus outline and `accent-color`. Hover brightens to Lime Hover; text selection uses lime at 32% alpha.

### Secondary
- **Steps Cyan** (steps-cyan): outer ring, steps values, and every inline link (underline at 40% alpha, solid on hover).

### Tertiary
- **Active-Calorie Red** (kcal-red): middle ring and calorie values; also the failed state of the copy button. The warning callout uses it at 12% alpha as a tint, with Soft Red (kcal-red-soft) for its bold lead-in and for the visible copy-failure message, where full red would be too dark to read on black.

### Neutral
- **OLED Black** (oled-black): page ground, nav, and the fill behind step markers and the sticky progress ring so the rail line passes under them.
- **Near White** (near-white): body text, headings, hovered nav links.
- **Apple Grey** (apple-grey): secondary copy: leads, captions, ring labels, FAQ answers, table second column, footer, list markers.
- **Hairline** (hairline): the single line colour: FAQ and table rules, footer top rule, code-bar divider, lang-switch and code-block outlines, the vertical step rail.
- **Code Black / Code Text** (code-black, code-text): the installer block only.

### Widget mockup palette (reproduces the Scriptable widget, not the page)
- **Tile gradient** (tile-top to tile-bottom, top to bottom): every Home Screen widget mockup, exactly as the script paints it.
- **Body Battery Green** (body-battery-green): Body Battery value, chart line and ring in the mockups.
- **Status colours** (status-good, status-cool, status-fair, status-poor): the script's thresholds for Body Battery, sleep and HRV (good / sleep 60-79 / fair / poor), shown as 7px dots in the mockups.
- **Metric dots** (metric-heart, metric-floors, plus status-fair for stress and status-cool for SpO2): the large widget's tile and list markers.
- Secondary widget text uses white at fixed alphas (0.55 labels, 0.45 footer, 0.6 metric names), track rings at 0.12 to 0.3, chips at 0.06.

### Named Rules
**The Ring-Colour-Only Rule.** Cyan, red and lime appear only as a ring stroke, as the value colour of the number that ring measures, or (lime) as the action. No coloured backgrounds, headings, icons or section bands.

**The One Action Rule.** Lime is the only colour a reader can press. Links are cyan text; everything else is grey or white.

**The Mockup Fidelity Rule.** Mockup colours come from `scriptable/Garmin Health.js`. If the script changes a colour or threshold, the mockup changes with it; mockup colours never leak into the page chrome.

## Typography

**Display Font:** Archivo, self-hosted variable 600-800 (latin and latin-ext subsets, `font-display: swap`), falling back to the Apple system stack.
**Body Font:** the iOS system stack (-apple-system, SF Pro Text, Segoe UI, Roboto).
**Numeral Font:** ui-rounded / SF Pro Rounded, tabular figures.
**Mono Font:** ui-monospace / SF Mono, for the installer and inline `code`.

**Character:** a heavy, tightly tracked grotesque for statements against the quiet native iOS text the audience reads every day; numbers borrow the rounded face of Apple's own Activity rings.

### Hierarchy
- **Display** (800, clamp 2.6-5.25rem, 0.98): the hero headline only. The closing "Listo" uses the same voice at clamp(2.6rem, 5vw + 1rem, 4.5rem).
- **Headline** (800, clamp 2.1-3.5rem, 1.02): one per section.
- **Title** (700, 1.3rem, 1.2): widget-size names; install step titles grow to clamp(1.3rem, 1vw + 1rem, 1.6rem); "how it works" node titles at 1.25rem.
- **Lead** (400, clamp 1.1-1.3rem, 1.5, max 40ch): the hero lead. Section leads are 1.1rem grey, max 60ch.
- **Body** (400, 1rem, 1.6): running copy, 62-64ch in steps and FAQ answers; step copy at 1.05rem in near-white, not grey.
- **Numeral** (650, clamp 1.3-1.75rem, tabular): ring values, unit suffix at 0.62em.
- **Label** (600, 0.78rem, grey): ring-value names and the "sample data" caption; table heads at 0.85rem.
- **Button** (Archivo 700, 1.1rem, -0.01em): pill buttons; the copy button at 1rem.

### Named Rules
**The Two Voices Rule.** Archivo carries headings, brand name, buttons, step numbers and nothing else; reading text is always the system stack.

**The Fixed Digits Rule.** Every number that represents data uses tabular figures, so values sit in fixed positions while they animate in.

## Layout

A single centred column (max 1120px) with fluid gutters (clamp 20-40px) and generous vertical rhythm: every section pads clamp(72px, 9vw, 120px) top and bottom; the hero top padding is shorter (clamp 24-96px) so the rings reach the first viewport on a phone.

- **Hero:** one column on phones with the rings first (min(58vw, 250px)); from 880px two columns (1.1fr / 1fr, 56px gap) with copy left and rings (up to 440px) right.
- **Widgets showcase:** the lock-screen phone beside its caption from 760px (300px column); from 1000px the Home Screen mockups sit in a two-column 364px grid like a real Home Screen (medium and health view stacked left, large right, small widget closing the grid with its caption beside it). Below that they wrap freely.
- **Install:** one column on phones with a 44px sticky progress ring above the step rail; from 960px a 5fr / 7fr split with the heading, requirements and a 168px progress ring sticky on the left, steps on the right, and the "Listo" rings spanning both.
- **How it works:** three nodes on a connecting line, vertical on phones, horizontal from 880px.
- Below 640px the nav drops FAQ and GitHub, keeping brand, Instalar and the language switch.
- Spacing steps in use: 4, 12, 20, 24, 28, 40, 48, 56, 64, 80px. Step lists and step-to-step gaps are 48px; captions sit 8-12px from their objects.

## Elevation & Depth

Flat. There are no drop shadows anywhere; depth comes from brightness (black page, near-black widget tiles and code block) and from the rings themselves. The only `box-shadow` declarations are inset 1px strokes that act as hairline outlines (lang switch, code block, phone frame at 10% white, widget tiles at 6% white) and the inset 3px ring that draws each step marker. Sticky elements (the progress rings, step markers) sit on an opaque black fill instead of a shadow.

### Named Rules
**The No-Lift Rule.** Nothing floats. If a surface needs separation, use a darker or lighter fill or a 1px inset hairline, never a blur shadow.

## Shapes

Round is the default geometry because the ring is the motif: circles for rings, step markers, "how it works" nodes and status dots; full pills (999px) for buttons and nav hit areas. Rectangles appear only where they model a real object, and then they take that object's radius: widget tiles 22px with 10px inner chips, the phone 50px (screen 41px), the code block 18px, the warning callout 16px, inline code and the focus outline 6px, keys 7px. All ring strokes are thick and round-capped, drawn as SVG circles with `pathLength="100"` so a value maps straight to the dash offset.

Lines are 2px rails (step rail, flow line) or 1px hairlines; no borders box ordinary content.

## Components

### Buttons
- **Shape:** full pill (999px).
- **Primary:** Intensity Lime fill, On-Lime text, Archivo 700 at 1.1rem, 56px tall, 28px side padding. One per view, used for the install call to action.
- **Hover / Active:** fill brightens to Lime Hover and lifts 2px (0.25s, ease-out); press returns to rest at 98% scale.
- **Focus:** global 3px lime outline, 3px offset, 6px radius, on every focusable element.
- **Copy button:** the same pill at 44px and 1rem inside the code bar. Success turns it white with black text; failure turns it red with white text and reveals a Soft Red message beside it. The status text is visually hidden otherwise, for screen readers.

### Navigation
- Slim 68px bar, no background or border. Brand: 24px three-ring glyph plus the name in Archivo 700. Links in Apple Grey, 0.95rem/500, 44px pill hit areas, turning near-white on hover. The language switch is the one outlined item (1px inset hairline, near-white, 700).

### Activity Rings (signature)
- Three concentric SVG circles per set: track at 24% opacity of the ring colour, arc round-capped from 12 o'clock with `--v` as the percentage. Outer cyan, middle red, inner lime, always in that order. Sizes: 24px brand, up to 440px hero, 320px "Listo", 66px and 29-31% widths in widget mockups. The lock-screen variant is all white on a 14% white disc, like iOS's monochrome lock screen.
- Hero ring values: a three-column definition list under the rings, grey label above, coloured rounded numeral below, goal suffix smaller.

### Install Steps (signature)
- Numbered list on a 2px vertical rail at 12% white. Each marker is a 44px black disc with a 3px lime inset ring and an Archivo 800 lime numeral; with scroll-driven animation it starts as a dim grey ring and lights up as the step reaches mid-screen.
- Progress ring: lime, filled by a named view timeline spanning the whole list; large and sticky on desktop, 44px and sticky above the rail on phones. Without scroll-timeline support it shows full.
- Inside steps: Scriptable's + and run buttons are drawn as masked SVG keys (`kbd.k`), not typed glyphs; other UI names use plain `kbd` chips at 10% white.

### Code Block
- Code Black panel, 18px radius, 1px inset hairline, a mono header bar (file name in grey, copy button right) divided by a hairline, then the installer at 0.8rem / 1.65 in Code Text with horizontal scroll.

### Callout
- The one warning style: Active-Calorie Red at 12% as a fill, 16px radius, 14px 18px padding, Soft Red bold lead-in. Reserved for an irreversible-step warning.

### FAQ Disclosures
- Native `details` between hairline rules, max 820px. Summary 1.1rem/600, 64px min height; a drawn plus on the right that rotates 135deg into a cross. The panel animates its height (0.35s ease-out) via `::details-content` and `interpolate-size`. Answers in grey, max 64ch. A troubleshooting table uses the same hairline rules, grey heads, bold first column.

### Widget Mockups
- HTML/CSS reproductions of the real widget at real point sizes: small 170x170, medium 364x170, large 364x382, 22px radius, tile gradient, 6% white inset hairline, rounded face. Values coloured by ring, labels at 55% white, "Sync HH:MM" footer at 45% white, Body Battery in its green with the ⚡ the script itself draws. The lock-screen phone is a 9:13 frame fading out at the bottom over a blue wallpaper gradient, with a white 84px clock.

## Do's and Don'ts

### Do:
- **Do** keep the page on #000 with near-white and Apple Grey text; let ring colour be the only colour.
- **Do** colour a number with the ring it measures, in the rounded face with tabular figures.
- **Do** use lime for the one thing to press, with dark On-Lime text.
- **Do** draw rings as round-capped SVG circles with `pathLength="100"`, outer cyan, middle red, inner lime.
- **Do** keep the motion grammar: rings draw once on load (1.05s ease-out, 140ms stagger, values rise 8px after), scroll-driven fills elsewhere, nothing re-animates, and `prefers-reduced-motion` or no scroll-timeline support shows the final state.
- **Do** copy widget mockup colours, sizes and thresholds from `scriptable/Garmin Health.js`.
- **Do** write every visible string in both languages: the Spanish text in `web/index.html` must equal `web/i18n/es.json` (whitespace collapsed), with the same key in `en.json`, including `aria-label`s and meta content.
- **Do** keep the "not affiliated with Garmin" notice visible in the footer.

### Don't:
- **Don't** add eyebrow kickers above headings, emoji card grids, or alternating grey section bands.
- **Don't** box ordinary content in cards or bordered panels; reserve containers for the device, widget, code block and warning callout.
- **Don't** use drop shadows or glows for depth.
- **Don't** use Garmin's logo, brand blue or marks.
- **Don't** use emoji or icon fonts in page chrome; draw controls as SVG (the ⚡ belongs only to the widget mockups, because the real widget draws it).
- **Don't** use cyan, red or lime as section backgrounds or heading colours.
- **Don't** add a light theme.
