# SolvoLab home — design system & direction

The home page is directed like a short film: an intro, a hero, then one scene
per service, each handing off to the next as you scroll. This file records the
decisions behind it so every new scene stays consistent. **Keep it updated
whenever a design decision is made.**

## North Star

The **hero** is the reference for everything else:
`HeroTitle.tsx`, `HeroWaves.tsx`, `HeroCard.tsx` in `src/app/_home/`.
If a section looks different from the hero in type, colour, spacing or
motion, the section is wrong unless the difference is deliberate and written
down here.

All values live in **`src/app/_home/tokens.css`** (`--sl-*`). Add a token there
before using a one-off value in a section.

## Look

| | Rule |
|---|---|
| Stage | Dark `--sl-bg` (#140B1E) everywhere; soft violet/pink radial glows, never flat light sections. |
| Headings | Sansation Bold (`--sl-font-display`). Hero display `--sl-display-*` (70px @1440, lh 1.02); section headings `--sl-heading-*`, one step down (64px @1440, lh 1.04). Tight leading. |
| Accent phrase | One phrase per heading in the logo gradient (`.sl-gradient-text`, or per-letter `--gw/--gx` when letters animate). |
| Accent rule | 112 × 2px `--sl-accent` bar under headings; draws in (scaleX). |
| Supporting copy | `--sl-lede-*`: smaller than the heading suggests (19px @1440), open leading 1.6, `--sl-ink-2`, max 38ch. |
| Surfaces | Dark glass cards (`--sl-card-*`). Inputs: glass fill + gradient rim (`--sl-glass-fill`, `--sl-rim`). |
| Primary action in a section | Filled logo gradient (`--sl-logo-gradient`), white text, pink glow. |
| Nav | Smoky glass bar, white text; CTA is dark glass with gradient rim and a liquid fill on hover. |
| Service tones | Website pink, Get found violet-blue, Deliver faster orchid (`--sl-tone-*`). Use the service's tone for that scene's waves, glows and highlights. |

### Don'ts (from feedback)
- **No arrow icons** inside CTAs or clickable pills. Show clickability with hover motion, glass and gradients.
- **No white / light surfaces** on the dark theme (buttons, menus, fields, bars).
- Don't let text behind a menu show through: menus get dark gradients that go opaque toward the bottom.

## Backdrop waves

Every scene has a backdrop of fine wave lines in the hero's language: ribbons
that enter from an edge, undulate, gather toward a focal point and **fade out
before they bunch up**, with sparks travelling along them and a slight cursor
parallax.

- Engine: `waves.ts` (`ribbonLine`, variants) + `SectionWaves.tsx` (renders, draws in each time the scene appears, animates only while visible).
- **Each scene gets its own direction and focal point.** Never reuse another scene's layout.

| Scene | Variant | Direction |
|---|---|---|
| Hero | `HeroWaves.tsx` | From just above both bottom corners, diagonally up to meet behind the nav at the top centre. Violet → magenta. |
| Website | `WEBSITE_WAVES` | Sideways: one ribbon sweeps in low from the left edge under the copy, one falls from the top-right corner; both plug into the showcase screen. Pink-leaning. |

## Motion

- GSAP for everything (`@/lib/gsap`). Default ease `power2.out`; entrances `expo.out`; scene hand-offs `power2.inOut`.
- **Choreography order within a scene:** heading → supporting copy → secondary elements (chips, media, forms).
- **Heading entrance ("rack focus"):** words/letters rise out of depth (rotateX, yPercent, blur → sharp), staggered; the accent rule draws; lede lines slide up from a mask (SplitText `mask: "lines"`).
- **Interactivity:** letters near the cursor lift and lean toward it (hero: field 170px, lift 10px, tilt 7°; sections a touch softer). Media tilts gently toward the cursor. Magnetic hover on links and buttons site-wide.

### Scroll model

The home page doesn't scroll natively: `engine.ts` keeps it at one screen and
moves through *stops* (scenes and views within scenes). Wheel input drives the
transitions.

- **Scroll-scrubbed hand-offs** (feel like a ScrollTrigger scrub): wheel distance maps straight onto a timeline's progress, with a short catch-up smoothing (`SCRUB_SMOOTH` 0.55s). **Nothing auto-completes.** Stop scrolling and the scene holds; only reaching either end commits. Full transition ≈ 0.55 × viewport height of scrolling (two trackpad swipes / ~5 wheel notches).
  - Hero → Website: the isometric "Websites" slab stands up and grows into the full section (`buildRise`), and the Website copy assembles as it grows.
  - Website intro → Website CTA (**hybrid**): the scroll drives the intro copy and screen drifting up and dissolving; once ~42% through (`VIEW_HANDOFF`, intro gone) the CTA *performs* its own arrival in about a second: lines rise one by one, gradient highlights sweep in, then the form (`getWebsiteViewTl`). Same in reverse. **Rule: things leaving can be scrubbed; text arriving should play at its own pace once triggered**, so reading never hangs on the wheel.
- Clicks, keyboard and the section rail play the same timelines at normal speed.
- Momentum tails after a commit are swallowed so a single swipe never skips a scene.

## Scene status

| Scene | State |
|---|---|
| Intro loader → nav | Done. Logo assembles, flies into the nav; bar drops, wordmark slides out, CTA + menu items stagger in. |
| Hero | Done (North Star). |
| Website | On tokens: dark stage, Sansation heading, own waves, rack-focus entrance, cursor ripple and screen tilt, scrubbed intro → CTA. The showcase GIF still has a light background baked in. |
| Get found (leads) | Rises out of its slab; not yet restyled to tokens. |
| Deliver faster (automate) | Rises out of its slab; not yet restyled to tokens. |
| Clients, Start / footer | Not yet restyled. |
| Section rail (right edge) | Still a light pill. Should become dark glass. |

## File map

| File | Role |
|---|---|
| `src/app/_home/tokens.css` | Design tokens (`--sl-*`) + `.sl-gradient-text`. |
| `src/app/_home/waves.ts`, `SectionWaves.tsx` | Wave engine + per-scene variants. |
| `src/app/_home/engine.ts` | Desktop scene engine: stops, wheel/keys, flights, scrubbed hand-offs. |
| `src/app/_home/HeroTitle.tsx`, `HeroWaves.tsx`, `HeroCard.tsx` | Hero. |
| `src/app/_home/WebsiteScene.tsx` | Website scene markup, entrance and cursor interactions. |
| `src/app/_home/mappy-solvo.css` | Home styles; newest scene styles are appended at the end and win by source order. |
| `src/components/SiteLoader.tsx` | Intro film. |
| `src/components/MagneticHover.tsx`, `Liquid.tsx` | Site-wide hover magnet, liquid fill. |
