---
version: 1
slug: "web-index-html"
primary_target: "web/index.html"
related_targets: []
---

# Surface brief: web/index.html (landing + install guide)

Mode: Persuade (with a strong Read component: the 5-step install guide).
Audience: non-technical Garmin + iPhone owners, mostly on the phone. Job: see what the widget shows, trust it, install it.
User answers (2026-12-09): redesign look AND structure (simpler: no emoji, fewer sections, technical detail to README or disclosures); dark only (no light mode); nothing pinned beyond PRODUCT.md. Wants "simple, small animations and transitions, some care", explicitly not the "AI look".
Chosen direction: "Anillos" (decision round, kind pick). Build path: code-led (no image generation).

## Direction contract

THESIS: The three activity rings are the page's only ornament and its progress system: they fill when you arrive, and the install guide is one more ring that closes step by step. It refuses the developer-tool landing (eyebrow + h2 + emoji card grid on alternating grey bands).

OWN-WORLD: OLED black #000 ground, white text, Apple grey #8e8e93 for secondary copy. Colour exists only as ring colour: cyan #00d7ff steps, red #fa114f active calories, lime #a6ff00 intensity, used as thick round-capped strokes and as the value colour of numbers. Lime is the action colour (pill button, dark text). Display type Archivo 800, tight; body the iOS system stack. No cards, no borders boxing content, no emoji, no shadows: hierarchy is scale, brightness and ring colour. Widget mockups keep the widget's real #1c1c1e→#0b0b0c tiles.

STORY: Visitor sees the rings and real numbers, understands it puts Garmin data on the iPhone lock and home screens, sees every widget size as it really looks, learns it needs nothing but a free app and a key, follows 5 steps with the ring closing, and ends on a finished state, then FAQ.

FIRST VIEWPORT: Phone 390: slim nav (ring glyph + name, Instalar, EN). Large animated rings (~240px) centred, three ring values beside/below in ring colours, headline in Archivo, one-line lead, lime pill "Instalar en 5 pasos", plain trust line. Desktop: rings large on the right, copy left, the lock-screen phone appearing below the fold.

FORM: chosen form "Anillos", position 1 on my ordered list (IMPECCABLE'S PICK), seed:733bb6a350236ebf. Signature interaction: install ring tied to scroll (scroll-driven, static fallback); rings draw in once on load; numbers in fixed tabular positions. Motion grammar: ease-out, 600-1200ms draws, nothing re-animates, prefers-reduced-motion shows final state.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
