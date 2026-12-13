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
| Coloured stages | A scene may keep its own stage colour (Get found stays magenta #C92EAE, the user likes it). Add depth with soft light/plum pools, keep the type tokens, and set `--sc-accent` to a gradient that reads on that colour (Get found: deep plum). Highlight blocks there are deep plum with white text. |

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
| Get found | `LEADS_WAVES` | No focal point: two horizontal "signal streams" run the full width, a light one above the copy (left → right) and a deep plum one below (right → left), like lanes the platform chips drift along. Each fades in at one edge and out at the other. |

## Motion

- GSAP for everything (`@/lib/gsap`). Default ease `power2.out`; entrances `expo.out`; scene hand-offs `power2.inOut`.
- **Choreography order within a scene:** heading → supporting copy → secondary elements (chips, media, forms).
- **Heading entrance ("rack focus"):** words/letters rise out of depth (rotateX, yPercent, blur → sharp), staggered; the accent rule draws; lede lines slide up from a mask (SplitText `mask: "lines"`).
- **Interactivity:** letters near the cursor lift and lean toward it (hero: field 170px, lift 10px, tilt 7°; sections a touch softer). Media tilts gently toward the cursor. Magnetic hover on links and buttons site-wide.
- **Sticky chips:** floating chips (Get found platforms) cling to the cursor within 56px (42% of the offset, up to 22px), swell to 1.08, and spring back with an elastic ease on release. The CSS pop/float lives on the outer chip, the sticky motion on the inner `.lpc-face`, so they never fight.
- **One implementation:** scene openings use `SceneTitle` + `useSceneIntro` (`SceneTitle.tsx`); the engine cues them with `mappy:scene-arrive` / `mappy:scene-leave` (`detail.id`). New scenes should use the same pieces.

### Scroll model

The home page doesn't scroll natively: `engine.ts` keeps it at one screen and
moves through *stops* (scenes and views within scenes). Wheel input drives the
transitions.

- **Scroll-scrubbed hand-offs** (feel like a ScrollTrigger scrub): wheel distance maps straight onto a timeline's progress, with a short catch-up smoothing (`SCRUB_SMOOTH` 0.55s). **Nothing auto-completes.** Stop scrolling and the scene holds; only reaching either end commits. Full transition ≈ 0.55 × viewport height of scrolling (two trackpad swipes / ~5 wheel notches).
  - Hero → Website: the isometric "Websites" slab stands up and grows into the full section (`buildRise`), and the Website copy assembles as it grows.
  - Two-view scenes are listed in the engine's `HANDOFFS` table (Website intro → CTA, Get found intro → deck). Adding one = a view timeline + an entry there.
  - Get found intro → deck (hybrid, same rule): the chip bands fly apart up/down, copy and visual drift up; then "Show up at the right moment." and the card deck arrive from below on their own.
  - Website intro → Website CTA (**hybrid**): the scroll drives the intro copy and screen drifting up and dissolving; once ~42% through (`VIEW_HANDOFF`, intro gone) the CTA *performs* its own arrival in about a second: lines rise one by one, gradient highlights sweep in, then the form (`getWebsiteViewTl`). Same in reverse. **Rule: things leaving can be scrubbed; text arriving should play at its own pace once triggered**, so reading never hangs on the wheel.
- Clicks, keyboard and the section rail play the same timelines at normal speed.
- **Input rules (wheel gate in `onWheel`):** one deliberate gesture = one step.
  - While an animation plays, every wheel event extends a short pause; the gesture that started it can't also trigger the next step.
  - Trackpad momentum is recognised by *decay*: once a step fires, deltas below 45% of that gesture's peak (or under 4px) are ignored, however irregularly they arrive. This is how a 2–4s momentum tail never skips a card.
  - A gesture can hold the pause for at most 0.9s (`WHEEL_LOCK_CAP`). Someone who keeps scrolling (long strokes, back-to-back swipes, touchpads that stream evenly as on Linux) steps through about once per second and **never gets stuck**.
  - A fresh swipe is recognised by a pause (>150ms), a direction change, or the wheel speeding up again (×1.5).
  - Regression check: continuous stream, momentum swipes and mouse notches must each advance exactly as above (cards 1 → 2 → 3 → next scene).
- **Every scene is one frame.** A scene never scrolls internally: its overlay clips overflow (`overflow: hidden`), and the engine treats clipped overlays as non-scrollable, so every wheel tick goes to the story (next view, next card, next scene). Flying elements past the edge get clipped, never scrolled to.
- **Highlight blocks in running text** use a tight inner line-height (1.25) inside a roomy paragraph (1.85) so blocks on consecutive lines never touch.

## Scene status

| Scene | State |
|---|---|
| Intro loader → nav | Done. Logo assembles, flies into the nav; bar drops, wordmark slides out, CTA + menu items stagger in. |
| Hero | Done (North Star). |
| Website | On tokens: dark stage, Sansation heading, own waves, rack-focus entrance, cursor ripple and screen tilt, scrubbed intro → CTA. The showcase GIF still has a light background baked in. |
| Get found (leads) | On tokens: magenta stage with depth, Sansation heading (plum accent), own waves, rack-focus entrance, sticky chips, hybrid intro → deck hand-off. The lead cards are still white (fine on pink; revisit). |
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
| `src/app/_home/SceneTitle.tsx` | `SceneTitle` (split heading) + `useSceneIntro` (entrance, ripple, media tilt). |
| `src/app/_home/WebsiteScene.tsx`, `LeadsScene.tsx` | Scene markup (two stacked views each). |
| `src/app/_home/GetFoundLogos.tsx` | Platform chip bands (pop/float + sticky hover). |
| `src/app/_home/mappy-solvo.css` | Home styles; newest scene styles are appended at the end and win by source order. |
| `src/components/SiteLoader.tsx` | Intro film. |
| `src/components/MagneticHover.tsx`, `Liquid.tsx` | Site-wide hover magnet, liquid fill. |
