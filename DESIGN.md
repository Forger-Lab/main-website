# SolvoLab home — design system & direction

The home page is directed like a short film: an intro, a hero, then one scene
per service, each handing off to the next as you scroll. This file records the
decisions behind it so every new scene stays consistent. **Keep it updated
whenever a design decision is made.**

## North Star

The **hero** is the reference for everything else:
`HeroTitle.tsx`, `HeroWaves.tsx`, `HeroCard.tsx` in `src/home/`.
If a section looks different from the hero in type, colour, spacing or
motion, the section is wrong unless the difference is deliberate and written
down here.

All values live in **`src/home/tokens.css`** (`--sl-*`). Add a token there
before using a one-off value in a section.

## Colour

From the SolvoLab Master Brand Guidelines v1.0 (adopted 2026-12-29, replacing the yellow and charcoal). Still one bright accent, used with discipline.

| | |
|---|---|
| `--bright` #D8C4FC | Light lavender, by user request instead of the guide's magenta #C92EAE. Accent phrases on dark, filled blocks, primary buttons, the current step. Text on it is ink (`--on-bright`). Too pale for text or thin lines on a light surface: use Signal Purple there. |
| `--bright-text` #D8C4FC | Small accent text on dark stages. Same lavender. |
| `--signal-purple` #5E3FD1 | The quiet second colour: steps already passed, the nav button's hover fill. Never a stage. |
| `--hero-dark` #140B1E | Dark stages. Cards on them: #22152F → #180E24. |
| `--ink` #1A1328 | Text and dark shapes on light stages |
| `--canvas` #F7F3EE, `--warm` #ECE6E0, white | Light stages, cards |

- On light stages the accent phrase is a filled block (`--sc-block`) with white text.
- Accents follow the surface: `--accent` is ink on light, `--bright-text` on dark (list at the top of `site.css`).
- No gradient backgrounds, neon glows or per-service tones. To change the accent, edit `globals.css`, plus the copies in `data.ts`, `waves.ts`, `MappyExperience.tsx`, `CaseCard.tsx`, `CaseVisual.tsx`, `MobileNav.tsx`, `og.tsx`, and `email.ts`.
- Aptos comes first in the body font stack and shows where it is installed (it has no web licence here); everyone else gets Inter. Headings stay Sansation, the logo's own voice.

## Look

| | Rule |
|---|---|
| Stage | Flat charcoal, bright or paper. See Stage run. |
| Headings | Sansation Bold (`--sl-font-display`). Hero display `--sl-display-*` (70px @1440, lh 1.02); section headings `--sl-heading-*`, one step down (64px @1440, lh 1.04). Tight leading. A view heading that sits above dense content (Deliver faster's bento) uses `--sl-subheading-size` (~42px @1440) with the same leading and tracking. |
| Long headings | Split into **short** lines in `SceneTitle` (one line per `TitleWord[]`, lines never wrap) so the copy is a narrow poster column, and the visual keeps the larger share of the frame. The copy column is `max-content` (exactly the heading's width) and the visual takes the rest. Deliver faster: six lines of two words, the to-do list gets ~55% of the width. |
| Top-anchored scenes | When the content fills the frame instead of centring (physics playground), the heading starts at `--sl-pad-top + --sl-head-air` so it never hugs the nav. |
| The visual is the subject | A scene's visual must be readable at a glance. Crop baked-in margins (`object-fit: cover` to the content's proportions + a small `clip-path`) rather than shrinking the content, and stage it like a prop: soft shadow on the wrapper, a slight hand-placed tilt (to-do list: −1.2°). |
| Accent phrase | One phrase per heading in `--bright` on dark stages, a filled block on light ones. |
| Accent rule | 112 × 2px `--sl-accent` bar under headings; draws in (scaleX). |
| Supporting copy | `--sl-lede-*`: smaller than the heading suggests (19px @1440), open leading 1.6, `--sl-ink-2`, max 38ch. |
| Surfaces | Charcoal cards (`--sl-card-*`) on dark stages, white cards on bright and paper. Inputs: `--sl-glass-fill` with a neutral rim. |
| Primary action in a section | Solid `--bright`, ink text. |
| Nav | Solid dark bar (glass went muddy over light stages), white text; CTA is solid bright with a Signal Purple fill sweeping up on hover. |
| Stage run | Hero / Website dark → Get found **soft white** → Deliver faster dark → Who we work for **warm neutral** → Free audit dark → footer light. Neighbouring stages always contrast, except the two dark ones at the start. |

### Don'ts (from feedback)
- **No arrow icons** inside CTAs or clickable pills. Show clickability with hover motion, or a fill.
- **No white controls on charcoal stages** (buttons, menus, fields, bars).
- Don't let text behind a menu show through: menus are solid.

## Backdrop waves

Every scene has a backdrop of fine wave lines in the hero's language: ribbons
that enter from an edge, undulate, gather toward a focal point and **fade out
before they bunch up**, with sparks travelling along them and a slight cursor
parallax.

- Engine: `waves.ts` (variants, hero included) + `waveCanvas.ts` (draws them on a canvas at 30fps, 60 while drawing in) + `SectionWaves.tsx` / `HeroWaves.tsx` (entrances). They animate only while visible, and the hero's stop while a chapter covers it. Don't go back to SVG paths: reshaping them every frame dropped the page to 22-45fps.
- Colour: faint white lines on charcoal, faint ink lines on bright and paper.
- **Each scene gets its own direction and focal point.** Never reuse another scene's layout.

| Scene | Variant | Direction |
|---|---|---|
| Hero | `HERO_WAVES` | From just above both bottom corners, diagonally up to meet behind the nav at the top centre. |
| Website | `WEBSITE_WAVES` | Sideways: one ribbon sweeps in low from the left edge under the copy, one falls from the top-right corner; both plug into the showcase screen. |
| Deliver faster | `AUTOMATE_WAVES` | Vertical lane, the only scene that runs top ↔ bottom: work pours in from the top edge and narrows into the to-do list; "done" fans out of its bottom and off the bottom edge. The list is the machine in the middle. |
| Who we work for | `CLIENTS_WAVES` | The only *diverging* layout: three ribbons fan out from one point just below the bottom centre  to both upper corners and straight up the middle. They draw in from that point outward; behind the grid they show only in the gutters. |
| Get your free audit | `START_WAVES` | "Afterglow": no focal point and no travel. Two wide arches span the frame edge to edge, low down, like a horizon line, brightest at the crest and faded at the edges, with a faint light breathing behind them (`::before`, 9s). The footer cue sits on the horizon. |
| Get found | `LEADS_WAVES` | No focal point: two horizontal "signal streams" run the full width, a light one above the copy (left → right) and one below (right → left), like lanes the platform chips drift along. Each fades in at one edge and out at the other. |

### Inner pages
Reading comes first: effects live behind heroes, tinted bands and the call to action. Sections with body copy keep the plain dot grid.
- `<Waves name="…" />` places a backdrop, `src/scripts/innerWaves.ts` holds the paths, `src/scripts/backdrops.ts` runs them (`drawOnce.ts`, same canvas engine as home). They draw in once, send one round of sparks, then the canvas is swapped for a plain image: live canvases cost work every frame even when still. Nothing is drawn while the page scrolls. Keep it that way: these pages must feel snappy.
- **Scroll:** Lenis with `lerp: 0.15`, close to the wheel. No timed glides.
- **Each page's path comes from its message:** About, two streams rising from the lower left to join at the top right (crossing streams were rejected: no clear direction). Services, four strands joining into one line. How we work, a tangle running out straight. Case studies, a growth curve. Service, a fall from the top right. Case study, a swell behind the client's logo. Legal, a few quiet lines. Contact, one stream answering another. 404, a line that wanders off. Call to action, everything leads to the button.
- **Never a line behind text** (user's rule). `backdrops.ts` measures the text and the lines fade out before it (`keepClear`); cards on a backdrop are solid. New text on a backdrop: add it to `TEXT` there.
- **Figures** (`Num.astro`) count up from zero when they scroll into view.
- **Dot grid:** dots near the cursor turn Signal Purple (`.dot-wake`, one pre-drawn picture that steps along the grid). Mouse only, off with reduced motion. Contact has no dots at all, only its lines.
- **Back to top** (`.foot-top`, globals.css): a round button in the top right corner of both footers.
- **Spacing:** `--section-y` is the gap between any two blocks and `--grid-gap` the gap between cards (globals.css). Sections on the same background share one gap. Don't set section padding per page.

## Motion

- GSAP for everything (`@/lib/gsap`). Eases and durations come from `src/lib/motion.ts` (arriving `expo.out`, travelling `power3.inOut`, leaving `power2.in`, following the cursor `power3.out`). CSS uses `--ease` with `--fast` or `--slow`. No bounce or elastic, except the magnetic buttons' release.
- **Choreography order within a scene:** heading → supporting copy → secondary elements (chips, media, forms).
- **Entrances:** everywhere, things fade in while rising 24px (`rise` in `src/home/entrances.ts`): heading, then copy, then the visual.
- **Interactivity:** letters near the cursor lift and lean toward it (hero: field 170px, lift 10px, tilt 7°; sections a touch softer). Media tilts gently toward the cursor. Magnetic hover on links and buttons site-wide.
- **Who we work for (`ClientsScene.tsx`):** the six cards fade in one after another (`rise`), then the first one opens. No deck, no flipping: the user didn't like the old card deal.
- **Sticky chips:** floating chips (Get found platforms) cling to the cursor within 56px (42% of the offset, up to 22px), swell to 1.08, and ease back on release. The CSS pop/float lives on the outer chip, the sticky motion on the inner `.lpc-face`, so they never fight.
- **One implementation:** scene openings use `SceneTitle` + `useSceneIntro` (`SceneTitle.tsx`); the engine cues them with `mappy:scene-arrive` / `mappy:scene-leave` (`detail.id`). New scenes should use the same pieces.

### Get found deck: the thrown pile
The three "Show up at the right moment" cards are a pile on a table, not a carousel (`usePileMotion` in MappyExperience.tsx).
- **Forward (scroll, arrow, key or swipe):** the next card is thrown in from off-table, spinning 26°, alternating right and left. It lands with `expo.out` (fast flight, long skid), squashes to 0.975 on impact and settles. The card it lands on is knocked down 6px, then the pile settles.
- **Back:** the top card is picked up (rises 28px, scales 1.05, tips), then thrown off the way it came (`power3.in`). The pile rises back under it.
- **Pile pose:** the top card is nearly straight, so it stays readable. Cards underneath sit 12px higher per depth, slightly smaller and more rotated, so their edges peek out.
- The engine treats each throw as one beat (`leadTimer` 560ms). Swipes during a throw are queued. Reduced motion keeps the plain CSS stack.

### Opening a chapter: a plain fade
The hero's content fades out (0.3s), then the chapter fades in over it while its content rises 24px (`OPEN_TIME` 0.6s in engine.ts). Same for every chapter, from the hero or from another chapter; going back is the same in reverse. Between two chapters the hero underneath stays an empty stage (`data-passing`), so its text doesn't flash.
- **No cut-outs on the home page** (user feedback): no dive through the slab's icon, no wipes from a corner, no letters sliding out of masks. Don't bring them back.

### Hero card: one customer, start to finish
Replaced the three isometric slabs (feedback: too wordy, and the pictures only showed categories). It is the guide's graphic language: lines, paths and nodes.
- A dot leaves the crowd and follows a line through three nodes. After **Get found** more customers queue behind it, and **Deliver faster** takes them all in.
- Resting nodes are dark modules, the current one is lavender, the ones behind the customer Signal Purple. The text (heading, numbers, titles, captions) is unchanged.
- One number drives the line and the dots (`HeroCard.tsx`), so hovering a node mid-way turns the customer round from where it is. Reduced motion jumps straight to each step.
- On phones the two buttons stack, centred, at one width. On short screens the picture shrinks so both stay visible.
- The current node's icon animates (`.is-live`), off under reduced motion:
- **Websites (sparkle):** the star breathes and turns a little; the small lights twinkle out of step (shrink, spin 90°, flare to 1.45×), and an extra sparkle appears only while it twinkles.
- **Get found (search):** the lens sweeps a loop across the location pin; the pin bobs as the lens passes over it ("found").
- **Deliver faster (bolt):** the bolt bobs up and down with a fast stepped jolt on top; three wind streaks rush past behind it, staggered.

### Who we work for
- **The entrance plays once per page load.** Coming back, the cards are in place with the same one open. If you leave mid-entrance, it finishes.
- **Six real clients, one number each** (`CLIENT_CARDS` in data.ts, facts straight from the case studies). No filler cards: who we work for in general is the one line beside the heading.
- **One card is always open** (`.is-open`): it widens, its number grows, and the story and "See the case study" appear. Logos always sit on white; they need a neutral ground.
- **The bright moves by itself** (the tour, 3.8s a card: `STAY` and `--cl-stay`), and a thin line counts down to the next card. Pointing at, tabbing to or tapping a card opens that one and holds the tour until you leave. The bright slides sideways through the boxes in the direction of travel; it never fades or pops.
- **Every card has a drawing of its result** (`ClientArt.tsx`): tall on a closed card, wide on the open one. Every mark counts something from the case study (Noon: 100 marks of 20 class hours; Allied: 500 dots, 500 leads). No invented data points, no decoration to fill space.
- **The whole card is the link** to its case study. On touch, the first tap opens and the second follows.
- **Closed cards line up:** numbers share a baseline because the label always reserves three lines. Text inside the open card is already set at its final width, so it never re-wraps while the card grows.
- **Portrait phones and tablets:** the row becomes a stack of strips (logo left, number right) that opens downward. Styles in `clients.css`.

### Scroll model

The home page doesn't scroll natively: `engine.ts` keeps it at one screen and
moves through *stops* (scenes and views within scenes). Wheel input drives the
transitions.

- **Scroll-scrubbed hand-offs** (feel like a ScrollTrigger scrub): wheel distance maps straight onto a timeline's progress, with a short catch-up smoothing (`SCRUB_SMOOTH` 0.55s). Before a hand-off point, stop scrolling and the scene holds; past it, the rest plays by itself. Full transition ≈ 0.55 × viewport height of scrolling (two trackpad swipes / ~5 wheel notches).
  - Hero → Website is not scrubbed: it is one step, like every other chapter change. The rest of the scroll that started it is swallowed (`leavingHub`), so the scene it opens isn't skipped.
  - Two-view scenes are listed in the engine's `HANDOFFS` table (Website intro → CTA, Get found intro → deck, Deliver faster intro → showcase). Adding one = a view timeline + an entry there, and both views stacked in one grid cell (no `display: none` toggles).
  - Deliver faster intro → showcase (hybrid, same rule): copy and to-do list drift up and dissolve; then "What could work better…" rises from below, the three tiles follow one by one, then the Noon card (`getAutomateViewTl`). The Noon month bars fill once the showcase has landed.
  - Get found intro → deck (hybrid, same rule): the chip bands fly apart up/down, copy and visual drift up; then "Show up at the right moment." and the card deck arrive from below on their own.
  - Website intro → Website CTA (**hybrid**): the scroll drives the intro copy and screen drifting up and dissolving; once ~42% through (`VIEW_HANDOFF`, intro gone) the CTA *performs* its own arrival in about a second: lines rise one by one, bright highlights sweep in, then the form (`getWebsiteViewTl`). Same in reverse. **Rule: things leaving can be scrubbed; text arriving should play at its own pace once triggered**, so reading never hangs on the wheel.
- Clicks, keyboard and the section rail play the same timelines at normal speed.
- **Input rules (wheel gate in `onWheel`):** one deliberate gesture = one step.
  - While an animation plays, every wheel event extends a short pause; the gesture that started it can't also trigger the next step.
  - Trackpad momentum is recognised by *decay*: once a step fires, deltas below 45% of that gesture's peak (or under 4px) are ignored, however irregularly they arrive. This is how a 2–4s momentum tail never skips a card.
  - A gesture can hold the pause for at most 0.9s (`WHEEL_LOCK_CAP`). Someone who keeps scrolling (long strokes, back-to-back swipes, touchpads that stream evenly as on Linux) steps through about once per second and **never gets stuck**.
  - A fresh swipe is recognised by a pause (>150ms), a direction change, or the wheel speeding up again (×1.5).
  - Regression check: continuous stream, momentum swipes and mouse notches must each advance exactly as above (cards 1 → 2 → 3 → next scene).
- **Stacked views are pinned to the frame** (`height: 100%` on the stage): a taller second view must never stretch the shared grid cell and push the first one off-centre.
- **Every scene is one frame.** A scene never scrolls internally: its overlay clips overflow (`overflow: hidden`), and the engine treats clipped overlays as non-scrollable, so every wheel tick goes to the story (next view, next card, next scene). Flying elements past the edge get clipped, never scrolled to.
- **Highlight blocks in running text** use a tight inner line-height (1.25) inside a roomy paragraph (1.85) so blocks on consecutive lines never touch.

### Nothing runs ahead of its entrance
- `useSceneIntro` fires `mappy:scene-settled` (`detail.id`) when a scene's entrance timeline completes, or straight away on an instant arrival (deep link, rail). Idle loops and media start from that event, never from `scene-arrive`.
- **Between pages:** no transition. The next page swaps in at once (the user had the closing bars removed) and its entrance plays.
- **Inner page entrances** (`src/scripts/inner-page.ts`): the same quiet `rise` as the home page, on whole elements, 90ms apart; the hero plays on arrival, later blocks once as they scroll into view. No letter splitting, stretching, clipping or corner wipes: the user didn't like them.
- **Scene visuals.**
  - **Websites and Get found** use the original animations (`public/gifs/`, played by `SceneGif.tsx`), by user request: the line drawings that replaced them were too plain. Their lavender background is part of the file (`search-and-phone-lavender.gif` is the original with its magenta background recoloured), so each sits in a rounded frame as a panel. The poster holds until `scene-settled`, then the GIF plays from its first frame.
  - **Deliver faster, the bolt** (`art/FasterArt.tsx`): tasks tumble in along a tangle, go into a slab, and leave in straight lanes, ticked off. Tasks never cover the slab or each other. `useSceneLoop` holds the first frame until `scene-settled` and rests while its view is hidden. Reduced motion shows one still.
  - Keep at least 100px between a heading and its visual on desktop.
- **Get found cards** (`LeadArt.tsx`, `lead-cards.css`): copy on the left, a picture of the channel on a dark panel on the right. Search: your business climbs over the other results and is named in the AI answer. Ads: one dot per lead, 500 of them. Social: four client profiles filling with posts. Each builds itself once when its card comes to the top. Only case-study numbers.
- **What could work better** (`AutomateShowcase.tsx`, `showcase.css`): three open rows on the stage split by hairlines, and one white case-study card. No boxes inside boxes, no tags or numbers on the rows: the section felt cramped next to the others.
- **Hero card:** the highlight cycle and its progress pip are held (`.is-holding`) until the card's entrance timeline completes, then start on node 1.

**Every real swipe counts (wheel intent, engine.ts `onWheel`).** Previously a second swipe could be swallowed for up to ~2s: during a view hand-off's commit, and then again by the momentum gate (it needed a >140ms gap, which a streaming momentum tail never has).
- **New swipe vs momentum:** momentum only decays. After a step the gesture is disarmed, and it re-arms once its deltas fade (or after a pause or reversal). A re-armed stream that climbs well above the trough it sank to (`2 rises`, `> trough × 2.5 + 8`) is a new swipe and passes straight through.
- **Pauses and reversals:** these count as intent only if the event isn't a weak straggler (tail-like: below 4, or below 45% of the chain's peak).
- **Nothing is dropped:** a new swipe during a transition (`busy`) or a hand-off commit is queued (`queueStep`, 1.1s TTL) and performed the moment the story is free. During a commit it also speeds the rest of the second view's arrival up 2.4×, so skimming a section stays quick.
- **Tested** with synthetic trackpad swipes (ramp plus decaying tail every 16ms) and mouse notches: one long swipe is still exactly one step, and two swipes 450–900ms apart are two steps (the old engine dropped the second).

## Section rail

One plain bar per section on the right edge, chosen by the user. It replaced the coloured binder tabs, which looked like leftover cards and only showed numbers.
- **Resting:** short 16px bars at 45%. The current section's bar is 32px and solid.
- **Hover or keyboard focus:** the bar grows and that section's name fades in beside it, on a small dark chip so it reads over any scene.
- Bars are ink on the light stages and soft white on the dark ones, or they'd disappear. Set `dark` in `RAIL_CHAPTERS` (MappyExperience.tsx) if a stage's tone changes.
- No numbers or arrows. The engine sets `aria-current` and `data-visible`.

## Button hover

The hover of every button (`scripts/sweep.ts`, class `.sweep`, React contents `Sweep.tsx`): a round fill sweeps up through the button (0.6s `power2.inOut`) and leaves out of the top. The button leans toward the pointer (up to 12.5px, its label 7.5px more; `data-lean` softens it in forms and tight rows) and springs back with an elastic ease. Bright buttons fill with Signal Purple and white text; dark and outlined ones fill with lavender and ink text. Touch: no fill. Reduced motion: the fill swaps, no lean. Sweep buttons opt out of `MagneticHover`. Text links, nav links and small icon controls (rail bars, slider arrows, menu and close) keep their own hover.

## Services dropdown (desktop nav)

Opens on hover or keyboard focus. CSS transitions only (`src/styles/header.css`), so quick in/out reverses mid-way.
- **The pour:** the panel unrolls from the bar through a `clip-path` ellipse, so its bottom edge is bowed and flattens as it lands (0.7s). It's the mobile nav's bend, scaled down. 2px of bright trace the bow, then fade.
- **Rows** rise out of their own masks (50ms stagger), and each icon's strokes draw in just behind (`pathLength={1}` in `Header.tsx`; new icons need it too). The caret flips.
- **Close:** 0.3s, no stagger. Reduced motion is a plain fade.

## Mobile nav

Below 981px the burger opens `MobileNav.tsx` (styles in `src/styles/mobile-nav.css`). The layout follows the reference (a full-height sheet from the right), on our stage colours.
- **Panel:** `--sl-bg` flat. Full width on phones, at most 480px on tablets, over a blurred scrim.
- **Close:** a round bright button where the burger sits. It takes focus on open. Escape or tapping the scrim closes the menu, and focus returns to the burger.
- **Content:**
  - A "Navigation" eyebrow above big Sansation links. The current page is bright with a dot, and hover or focus nudges a link and shows the dot.
  - A "Services" eyebrow above four dark chips.
  - A solid bright "Start a conversation" button.
  - A hairline, then "Get in touch" (Email, WhatsApp, LinkedIn).
- Sizes are capped in `dvh`, so the whole menu fits a 375×667 phone (only the last row scrolls).
- Rendered in a portal on `<body>`, so the header's hide-on-scroll transform can't move it.
- **Entrance (the bend):** an SVG strip (`.mnav-edge`, 90–160px) sits on the panel's leading edge, filled in the panel colour. One GSAP timeline runs it:
  - The panel sweeps in (`power4.inOut`, 0.9s) with the edge bowed out: a quadratic path whose middle reaches the far side of the strip.
  - The path morphs to a straight line as the panel lands (1.05s), so the bend "turns into" the menu.
  - A 2px bright line traces the bend and fades as the edge straightens. It's what makes the curve readable on our dark stages.
  - Links follow from x 90 (stagger 0.055s, so they fan in like the reference). The eyebrows, chips, CTA and socials rise in, and the close button spins in.
- **Close:** the same timeline reversed at 1.9× speed. Reduced motion jumps straight to open or closed.
- **Services chips:** a 2×2 grid with equal rows (`grid-auto-rows: 1fr`). Labels are centred and stay on one line.

## Footer sheet (home)

The footer opens from the "Explore links & company info" cue on Get your free audit.
- **Surface:** solid warm paper (`#F1F0EB` → `#F6F5F1`), no longer see-through glass. The 56%-opaque top let the scene's heading show through the tagline. The tagline is in a darker ink (`#3A3A3F`).
- **The bend:** the footer rides inside `.site-footer-sheet`. An SVG strip (`.site-footer-bend`, `clamp(56px, 11vh, 130px)` tall) sits on its top edge, filled in the footer's top colour.
  - Opening: `engine.ts` raises the sheet (`power4.inOut`, 0.9s) while the strip morphs from an upward bulge to a flat line (1.05s), the mobile nav's bend turned vertical.
  - The footer's top corners stay square while bent, then round once flat. Columns rise in from 0.4s.
  - Closing is the opening run backwards, a little quicker: columns fade down from the last one, corners square off, the bulge comes back and the sheet sinks (0.8s, `power3.inOut`) while the scene comes forward from 0.24s. `data-open` stays on the layer until the sheet has gone; removing it earlier hides the footer at once.
- **Seamless join:** the sheet casts one `drop-shadow` for the strip and the footer together. The footer has no shadow of its own (it used to shade the strip), no compositing layer of its own, and a flat top band in the strip's colour (tints sit low). Don't add a box-shadow or top tint to `.site-footer`.
- Reduced motion (native flow) hides the strip.

## Responsive

The cinematic engine runs at every width (the native-flow mobile mode is only for reduced motion), so every scene stays one frame per view and two-column compositions stack instead.
- **≤960px:** the Get found chip bands leave absolute positioning and join the grid flow above and below the composition, so they can't slide under the nav.
- **≤860px:** Get found stacks (its two-line heading needs the full width earliest).
- **≤780px:** Websites, Deliver faster and Get your free audit stack: copy, then the visual or card. drawings cap their height in `dvh` (`art/art.css`).
- **≤640px:** the section rail is hidden (the nav menu covers them). Get found chips go compact. The audit card drops its paragraph and logo strip so the frame fits a 375×667 phone.
- Check every change at 390×844 and 375×667 as well as desktop.

## Scene status

| Scene | State |
|---|---|
| Intro loader → nav | Done. Logo assembles while turning once (0.75s) over a soft white **afterglow** (blooms with the orb, opens out and dissolves as the stage clears), then flies into the nav; bar drops, wordmark slides out, CTA + menu items stagger in. The hero's entrance starts as the backdrop clears, about 0.9s in, not after touchdown. Scrolling and clicks work from touchdown. Plays once per session. Played at `INTRO_SPEED` 1.65× / `FLIGHT_SPEED` 1.8× of the authored timings. |
| Hero | Done (North Star). |
| Website | On tokens: charcoal stage, Sansation heading, own waves, shared entrance, cursor ripple and screen tilt, scrubbed intro → CTA. |
| Get found (leads) | On tokens: bright stage, Sansation heading (inverted accent block), own waves, shared entrance, sticky chips, hybrid intro → deck hand-off. The lead cards are still white. |
| Deliver faster (automate) | Type and waves on tokens: charcoal stage, Sansation heading split over four lines (bright accent on "twice."), hero lede, own vertical waves, shared entrance via `useSceneIntro`, six-line poster heading left / the bolt drawing right (stacked under 780px), scrubbed intro → showcase hand-off. Showcase view: Sansation sub-heading + eyebrow tokens. Still to do: the white Noon card (light surface), tile/card type. |
| Who we work for (clients) | Paper stage, heading top-anchored with `--sl-head-air` under the nav ("work for." in a bright block), one-line intro on the right, own diverging waves. Six tall white cards on the content edges, one open in bright. One card open at a time, on a tour. |
| Get your free audit (start) | On tokens: dark stage with afterglow, copy left (Sansation heading, "leaking?" accent, hero lede) / audit card right, footer cue centred on the horizon. The card is dark glass (`--sl-card-*`); the email field is glass + gradient rim, the button filled logo gradient; client logos white monochrome (several are black wordmarks); Turnstile on the dark theme. Entrance via `useSceneIntro` (heading → lede → card + cue as `.sc-media`, gentle 3°/2° tilt since it holds a form). |
| Footer | Not yet restyled. |
| Section rail (right edge) | Done: bars with names on hover (see Section rail). |

## File map

| File | Role |
|---|---|
| `src/home/tokens.css` | Design tokens (`--sl-*`) + `.sl-gradient-text`. |
| `src/home/waves.ts`, `waveCanvas.ts`, `SectionWaves.tsx` | Per-scene wave variants, canvas drawing, entrances. |
| `src/home/engine.ts` | Desktop scene engine: stops, wheel/keys, flights, scrubbed hand-offs. |
| `src/home/HeroTitle.tsx`, `HeroWaves.tsx`, `HeroCard.tsx` | Hero. |
| `src/home/SceneTitle.tsx` | `SceneTitle` (split heading) + `useSceneIntro` (entrance, ripple, media tilt). |
| `src/home/WebsiteScene.tsx`, `LeadsScene.tsx`, `AutomateScene.tsx` | Scene markup (two views each). |
| `src/home/StartScene.tsx` | Get your free audit: heading, lede, dark-glass audit card (form passed in), footer cue. |
| `src/home/ClientsScene.tsx` | Who we work for: heading + cards (fade-in, one card open, tour) + reduced-motion list. |
| `src/home/GetFoundLogos.tsx` | Platform chip bands (pop/float + sticky hover). |
| `src/home/mappy-solvo.css` | Home styles; newest scene styles are appended at the end and win by source order. |
| `src/components/SiteLoader.tsx` | Intro film. |
| `src/scripts/magnetic-hover.ts`, `src/components/Liquid.tsx` | Site-wide hover magnet, liquid fill (Services dropdown icons). |
