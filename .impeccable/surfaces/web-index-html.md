---
version: 1
slug: "web-index-html"
primary_target: "web/index.html"
related_targets: []
---

# Surface brief: web/index.html (landing + install guide)

Mode: Persuade (with a strong Read component: the 5-step install guide).
Audience: non-technical Garmin + iPhone owners, mostly on the phone. Job: see what the widget shows, trust it, install it.
User answers (2026-12-09, second redesign): the rings page read as a copy of Apple (black OLED, Apple Fitness ring colours, SF type); wants its own default colours and three themes, white, black and color, that users can pick, on the web AND the widget. Web first visit follows the system (white/black); color is chosen by hand; choice stored. Keep structure, texts and animations.
Chosen direction: "Programa deportivo" (decision round, kind assigned, roll). Build path: code-led (no image generation).

Shipped state (2026-12-12, after #13 and the critique fixes): the page has one dark world, no page theme switch. The widget has two fixed themes (white, black) or follows iOS light/dark; the web previews them with a Negro/Blanco toggle on the mockups only. Hero rings carry no figures by decision. Widgets are bare uncaptioned tiles in a grid (no iPhone frames); a desktop QR hands the install off to the iPhone; the privacy section draws the data path as a route of three stops joined by the ring-colour lanes, with the middleman server crossed out. The install progress ring follows the step number, not the scroll. Where the contract below says otherwise, this paragraph wins.

## Direction contract

THESIS: The page is the official programme of a sports event: a visible 48px grid, parallel colour bands and big figures set in one grotesque. It refuses the Apple-product page (black OLED, neon rings, SF type) it replaces, and the generic white app landing.

OWN-WORLD: Own ring palette: steps blue, active-calorie orange, intensity green, plus a lemon band colour; navy ink. Three token sets: white (white ground, navy ink), black (near-black ground, light ink, lemon action), color (sky-blue ground, navy ink). One family, Archivo, using its width axis: expanded heavy headings, condensed tabular figures, normal-width body. Square corners on controls, rectangular action, one stroke weight for everything drawn, no shadows, no gradients except the widget's own tile.

STORY: Visitor sees the rings and real figures in the programme's colours, understands it puts Garmin data on the iPhone lock and home screens, sees every widget size, can switch the page (and learns the widget can switch) between white, black and color, follows 5 steps with the progress ring closing, ends on "Listo", then FAQ.

FIRST VIEWPORT: Desktop: nav (three-bar brand mark + name, Instalar, Preguntas, GitHub, theme swatches, EN) on the grid; expanded headline left over the grid; rings right; a six-stripe band crossing the full width under the headline; lead and navy (lemon on black) rectangular "Instalar en 5 pasos" below; figures in a white panel under the rings. Phone 390: rings first, figures, band, headline, lead, action.

FORM: chosen form "Programa deportivo", position 5 on my ordered list (assigned by the roll), seed:80dabe20576924cb. Signature interaction: rings draw on load and the stripes of the band slide in one after another; the install progress ring fills with scroll; theme swatches recolour the whole page in one cross-fade. Motion grammar: ease-out, 600-1200ms, nothing re-animates, reduced motion shows the final state. Raises: one family (terminal), one 48px module (BBS), sequential reveal (Versailles), controls on their own plane (cel), themes as token sets only (neubrutalist), one stroke weight (ligne claire).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
