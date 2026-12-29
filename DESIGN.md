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
| Headings | Sansation Bold (`--sl-font-display`). Hero display `--sl-display-*` (70px @1440, lh 1.02); section headings `--sl-heading-*`, one step down (64px @1440, lh 1.04). Tight leading. A view heading that sits above dense content (Deliver faster's bento) uses `--sl-subheading-size` (~42px @1440) with the same leading and tracking. |
| Long headings | Split into **short** lines in `SceneTitle` (one line per `TitleWord[]`, lines never wrap) so the copy is a narrow poster column, and the visual keeps the larger share of the frame. The copy column is `max-content` (exactly the heading's width) and the visual takes the rest. Deliver faster: six lines of two words, the to-do list gets ~55% of the width. |
| Top-anchored scenes | When the content fills the frame instead of centring (physics playground), the heading starts at `--sl-pad-top + --sl-head-air` so it never hugs the nav. |
| The visual is the subject | A scene's visual must be readable at a glance. Crop baked-in margins (`object-fit: cover` to the content's proportions + a small `clip-path`) rather than shrinking the content, and stage it like a prop: soft shadow on the wrapper, a slight hand-placed tilt (to-do list: −1.2°). |
| Accent phrase | One phrase per heading in the logo gradient (`.sl-gradient-text`, or per-letter `--gw/--gx` when letters animate). |
| Accent rule | 112 × 2px `--sl-accent` bar under headings; draws in (scaleX). |
| Supporting copy | `--sl-lede-*`: smaller than the heading suggests (19px @1440), open leading 1.6, `--sl-ink-2`, max 38ch. |
| Surfaces | Dark glass cards (`--sl-card-*`). Inputs: glass fill + gradient rim (`--sl-glass-fill`, `--sl-rim`). |
| Primary action in a section | Filled logo gradient (`--sl-logo-gradient`), white text, pink glow. |
| Nav | Smoky glass bar, white text; CTA is dark glass with gradient rim and a sweeping gradient fill on hover. |
| Service tones | Website pink, Get found violet-blue, Deliver faster orchid (`--sl-tone-*`). Use the service's tone for that scene's waves, glows and highlights. |
| Stage run | Hero / Website dark → Get found magenta `#C92EAE` → Deliver faster blue-violet `#5E3FD1` → Who we work for brand violet `#8D00BA`. Coloured stages use white headings, a white rule, and a light accent gradient (`--sc-accent`) instead of the logo gradient. |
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
| Deliver faster | `AUTOMATE_WAVES` | Vertical lane, the only scene that runs top ↔ bottom: light lavender work pours in from the top edge and narrows into the to-do list; warmer orchid-pink "done" fans out of its bottom and off the bottom edge. The list is the machine in the middle. |
| Who we work for | `CLIENTS_WAVES` | The only *diverging* layout: three ribbons fan out from one point just below the bottom centre (where the deal's deck rises) to both upper corners and straight up the middle, like a hand of cards opening. They draw in from that point outward; behind the grid they show only in the gutters. Pink-lilac on violet. |
| Get your free audit | `START_WAVES` | "Afterglow": no focal point and no travel. Two wide arches span the frame edge to edge, low down, like a horizon line (outer lilac, inner warmer pink), brightest at the crest and faded at the edges, with a warm magenta glow breathing behind them (`::before`, 9s). The footer cue sits on the horizon. |
| Get found | `LEADS_WAVES` | No focal point: two horizontal "signal streams" run the full width, a light one above the copy (left → right) and a deep plum one below (right → left), like lanes the platform chips drift along. Each fades in at one edge and out at the other. |

## Motion

- GSAP for everything (`@/lib/gsap`). Default ease `power2.out`; entrances `expo.out`; scene hand-offs `power2.inOut`.
- **Choreography order within a scene:** heading → supporting copy → secondary elements (chips, media, forms).
- **Heading entrance ("rack focus"):** words/letters rise out of depth (rotateX, yPercent, blur → sharp), staggered; the accent rule draws; lede lines slide up from a mask (SplitText `mask: "lines"`).
- **Interactivity:** letters near the cursor lift and lean toward it (hero: field 170px, lift 10px, tilt 7°; sections a touch softer). Media tilts gently toward the cursor. Magnetic hover on links and buttons site-wide.
- **The Deal (Who we work for, `ClientsScene.tsx`):** on arrival the client cards come in as a face-down deck (playing-card backs: orchid → violet face lighter than the stage, fine diamond lattice, inset frame line, and the true-colour mark `/brand/original/mark.png` on a pale lilac medallion; never `logo-mark.svg`, which is an old teal variant) that rises into frame, fans open like a hand, then each card is dealt along a MotionPath arc into its slot, flipping face-up in flight (rotationY 180 → 0), rotation settling with `back.out`, a small scale pop on landing. Stagger 0.11s, whole deal ≈ 3s. **The resting state is a flat, aligned grid**: motion only ever transforms `.cd-card`, never the grid. After the deal: hover = rack focus (card lifts to 1.045, tilts toward the cursor, sheen follows it, the others dim to 0.5 with a 1.5px blur); drag = flick a card, it leans into the throw (velocity → rotation), carries it a little, then snaps home with `elastic.out(1, 0.5)`. Replays on every arrival; reduced motion / compact get the plain grid / list. Replaced the old Matter.js physics playground.
- **Sticky chips:** floating chips (Get found platforms) cling to the cursor within 56px (42% of the offset, up to 22px), swell to 1.08, and spring back with an elastic ease on release. The CSS pop/float lives on the outer chip, the sticky motion on the inner `.lpc-face`, so they never fight.
- **Accent gradients are measured only while the scene is laid out** (`paintGradient` in `SceneTitle.tsx` skips zero widths and repaints after instant arrivals), otherwise deep links and rail jumps show a blank accent word.
- **One implementation:** scene openings use `SceneTitle` + `useSceneIntro` (`SceneTitle.tsx`); the engine cues them with `mappy:scene-arrive` / `mappy:scene-leave` (`detail.id`). New scenes should use the same pieces.

### Get found deck: the thrown pile
The three "Show up at the right moment" cards are a pile on a table, not a carousel (`usePileMotion` in MappyExperience.tsx).
- **Forward (scroll, arrow, key or swipe):** the next card is thrown in from off-table, spinning 26°, alternating right and left. It lands with `expo.out` (fast flight, long skid), squashes to 0.975 on impact and settles (`back.out`). The card it lands on is knocked down 6px, then the pile settles.
- **Back:** the top card is picked up (rises 28px, scales 1.05, tips), then thrown off the way it came (`power3.in`). The pile rises back under it.
- **Pile pose:** the top card is nearly straight, so it stays readable. Cards underneath sit 12px higher per depth, slightly smaller and more rotated, so their edges peek out.
- The engine treats each throw as one beat (`leadTimer` 560ms). Swipes during a throw are queued. Reduced motion keeps the plain CSS stack.

### Hero slab → chapter: one object, no swap you can see
The chapter overlay stands in for the slab (`buildRise` in engine.ts), so it must look identical at the moment they trade places, both ways.
- **The overlay wears the slab's face** (`.rise-face`): same gradient box, rim and icon, all at constant on-screen size. The slab's glow stays on the hub (`.rise-glow`) and dims as the card leaves. If you restyle `.hc-face` or `.hc-icon`, restyle `.rise-*` too.
- **The icon stands up with the card and dissolves into it** (0.14 → 0.5 of the rise). It never just disappears.
- **Pick-up:** an unlit slab, or one caught mid-lift or mid-twinkle, eases into the highlighted pose over 0.35s on the clock, not the wheel.
- **Landing:** the hidden slab waits in its highlighted pose (0.09 × side), where the card lands. Icon loops start from the drawn pose.

### Hero card icons come alive under the pointer
The highlighted slab's icon animates (`.is-live`): it follows the idle highlight cycle, and hovering or focusing a slab (or its label) moves it there. Held during the card's entrance and while a chapter is opening. Pure CSS keyframes on parts of the inline SVGs; per-part timing via `--d` / `--t`; off under reduced motion.
- **Websites (sparkle):** the star breathes and turns a little; the small lights twinkle out of step (shrink, spin 90°, flare to 1.45×), and an extra sparkle appears only while it twinkles.
- **Get found (search):** the lens sweeps a loop across the location pin; the pin bobs as the lens passes over it ("found").
- **Deliver faster (bolt):** the bolt bobs up and down with a fast stepped jolt on top; three wind streaks rush past behind it, staggered.

### Who we work for: the deal, once
- **The deal plays once per page load** (`useDeal` in ClientsScene.tsx). Coming back from either side, the cards are already on the table: no re-deal and no fade. If you leave mid-deal, the cards land in their slots so they're waiting when you return. The "Who we work for." heading does the same (`useSceneIntro(..., { once: true })`). Both flags live at module level, so they survive effect re-runs.
- **One card anatomy for all eight:**
  - Top row: a fixed-height **mark slot** on the left and a **badge** on the right. Logos are sized by height (`--mark-h`, 26–38px), never by width, so square marks (ArchiTech, ACET, Bukhari) read as large as wide wordmarks (Vigilant, noon).
  - The two non-client cards fill the same slot. "Global Reach" shows the five market flags; "Ideal Fit" shows our own mark.
  - Below that: a title on one line (it shrinks with the card, `6.9cqi`, and never wraps on desktop), then a stat that always reserves two lines. Every summary in a row starts on the same baseline.
- **Market badges carry flags** (`country-flag-icons`, 3×2):
  - UK & Ireland gets two overlapping flags.
  - On narrow cards (container ≤230px) the badge shows only the flag; the country name stays for screen readers and as a tooltip. The "Global Reach" badge drops there, because its flags already say it.
  - On narrow cards titles wrap at a readable 12.5px; legibility beats one-line titles on phones.

### Scroll model

The home page doesn't scroll natively: `engine.ts` keeps it at one screen and
moves through *stops* (scenes and views within scenes). Wheel input drives the
transitions.

- **Scroll-scrubbed hand-offs** (feel like a ScrollTrigger scrub): wheel distance maps straight onto a timeline's progress, with a short catch-up smoothing (`SCRUB_SMOOTH` 0.55s). **Nothing auto-completes.** Stop scrolling and the scene holds; only reaching either end commits. Full transition ≈ 0.55 × viewport height of scrolling (two trackpad swipes / ~5 wheel notches).
  - Hero → Website: the isometric "Websites" slab stands up and grows into the full section (`buildRise`), and the Website copy assembles as it grows.
  - Two-view scenes are listed in the engine's `HANDOFFS` table (Website intro → CTA, Get found intro → deck, Deliver faster intro → showcase). Adding one = a view timeline + an entry there, and both views stacked in one grid cell (no `display: none` toggles).
  - Deliver faster intro → showcase (hybrid, same rule): copy and to-do list drift up and dissolve; then "What could work better…" rises from below, the three tiles follow one by one, then the Noon card (`getAutomateViewTl`). The Noon month bars fill once the showcase has landed.
  - Get found intro → deck (hybrid, same rule): the chip bands fly apart up/down, copy and visual drift up; then "Show up at the right moment." and the card deck arrive from below on their own.
  - Website intro → Website CTA (**hybrid**): the scroll drives the intro copy and screen drifting up and dissolving; once ~42% through (`VIEW_HANDOFF`, intro gone) the CTA *performs* its own arrival in about a second: lines rise one by one, gradient highlights sweep in, then the form (`getWebsiteViewTl`). Same in reverse. **Rule: things leaving can be scrubbed; text arriving should play at its own pace once triggered**, so reading never hangs on the wheel.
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
- **GIFs** (`SceneGif.tsx`): a GIF can't be paused, so each one shows its first frame (`*-poster.webp` / `todo-poster.png`) until `scene-settled`. It then swaps in the GIF, preloaded on arrival, from frame 0. `scene-leave` restores the poster, so every visit starts at the beginning. Make a poster for any new GIF (frame 0).
- **Hero card:** the highlight cycle and its progress pip are held (`.is-holding`) until the card's entrance timeline completes, then start on slab 1.

**Every real swipe counts (wheel intent, engine.ts `onWheel`).** Previously a second swipe could be swallowed for up to ~2s: during a view hand-off's commit, and then again by the momentum gate (it needed a >140ms gap, which a streaming momentum tail never has).
- **New swipe vs momentum:** momentum only decays. After a step the gesture is disarmed, and it re-arms once its deltas fade (or after a pause or reversal). A re-armed stream that climbs well above the trough it sank to (`2 rises`, `> trough × 2.5 + 8`) is a new swipe and passes straight through.
- **Pauses and reversals:** these count as intent only if the event isn't a weak straggler (tail-like: below 4, or below 45% of the chain's peak).
- **Nothing is dropped:** a new swipe during a transition (`busy`) or a hand-off commit is queued (`queueStep`, 1.1s TTL) and performed the moment the story is free. During a commit it also speeds the rest of the second view's arrival up 2.4×, so skimming a section stays quick.
- **Tested** with synthetic trackpad swipes (ramp plus decaying tail every 16ms) and mouse notches: one long swipe is still exactly one step, and two swipes 450–900ms apart are two steps (the old engine dropped the second).

## Section rail

Binder index tabs: coloured divider tabs sticking out of the right page edge. (A film chapter timeline was tried first and rejected as too bland.)
- Each tab wears its section's stage colour (`--sr-tab`) with a gloss and a light rim, plus a 4px edge stripe (`--sr-edge`). The stripe keeps the two dark stages (01, 05) apart and stops a tab vanishing on its own stage.
- **Resting:** tabs peek 18px. The current tab sticks out 52px, showing its number, with a glow in its edge colour.
- **Hover / focus-within the rail:** every tab shows its number. Hover or focus a tab and it slides fully out to its name.
- Tabs size to their content and translate by `100% − peek`, so every label peeks the same amount. They slide in staggered when the rail appears.
- No arrows and no light surfaces. Markup: `RAIL_CHAPTERS` in MappyExperience.tsx. The engine sets `aria-current` and `data-visible`.

## Nav CTA hover

`SweepButton.tsx`, used only for "Start a conversation" in the nav: a round logo-gradient fill sweeps up through the button (0.6s `power2.inOut`) and leaves out of the top. The button leans toward the pointer (up to 12.5px, its label 7.5px more) and springs back with an elastic ease. Reduced motion: the fill swaps, no lean. It opts out of `MagneticHover`. The nav links keep the plain glass tint.

## Services dropdown (desktop nav)

Opens on hover or keyboard focus. CSS transitions only (`src/app/header.css`), so quick in/out reverses mid-way.
- **The pour:** the panel unrolls from the bar through a `clip-path` ellipse, so its bottom edge is bowed and flattens as it lands (0.7s). It's the mobile nav's bend, scaled down. 2px of logo gradient trace the bow, then fade.
- **Rows** rise out of their own masks (50ms stagger), and each icon's strokes draw in just behind (`pathLength={1}` in `Header.tsx`; new icons need it too). The caret flips.
- **Close:** 0.3s, no stagger. Reduced motion is a plain fade.

## Mobile nav

Below 981px the burger opens `MobileNav.tsx` (styles in `src/app/mobile-nav.css`). The layout follows the reference (a full-height sheet from the right), on our stage colours.
- **Panel:** `--sl-bg` with a violet glow top-right and a pink glow bottom-left. Full width on phones, at most 480px on tablets, over a blurred scrim.
- **Close:** a round logo-gradient button where the burger sits. It takes focus on open. Escape or tapping the scrim closes the menu, and focus returns to the burger.
- **Content:**
  - A "Navigation" eyebrow above big Sansation links. The current page is in the logo gradient with a glowing dot, and hover or focus nudges a link and shows the dot.
  - A "Services" eyebrow above four dark-glass chips with gradient rims.
  - A filled logo-gradient "Start a conversation" button.
  - A hairline, then "Get in touch" (Email, WhatsApp, LinkedIn).
- Sizes are capped in `dvh`, so the whole menu fits a 375×667 phone (only the last row scrolls).
- Rendered in a portal on `<body>`, so the header's hide-on-scroll transform can't move it.
- **Entrance (the bend):** an SVG strip (`.mnav-edge`, 90–160px) sits on the panel's leading edge, filled in the panel colour. One GSAP timeline runs it:
  - The panel sweeps in (`power4.inOut`, 0.9s) with the edge bowed out: a quadratic path whose middle reaches the far side of the strip.
  - The path morphs to a straight line as the panel lands (1.05s), so the bend "turns into" the menu.
  - A 2px logo-gradient line traces the bend and fades as the edge straightens. It's what makes the curve readable on our dark stages.
  - Links follow from x 90 (stagger 0.055s, so they fan in like the reference). The eyebrows, chips, CTA and socials rise in, and the close button spins in.
- **Close:** the same timeline reversed at 1.9× speed. Reduced motion jumps straight to open or closed.
- **Services chips:** a 2×2 grid with equal rows (`grid-auto-rows: 1fr`). Labels are centred and stay on one line.

## Footer sheet (home)

The footer opens from the "Explore links & company info" cue on Get your free audit.
- **Surface:** solid warm paper (`#F4EFF4` → `#F7F3EE`), no longer see-through glass. The 56%-opaque top let the scene's heading show through the tagline. The tagline is in a darker ink (`#3D3450`).
- **The bend:** the footer rides inside `.site-footer-sheet`. An SVG strip (`.site-footer-bend`, `clamp(56px, 11vh, 130px)` tall) sits on its top edge, filled in the footer's top colour.
  - Opening: `engine.ts` raises the sheet (`power4.inOut`, 0.9s) while the strip morphs from an upward bulge to a flat line (1.05s), the mobile nav's bend turned vertical.
  - The footer's top corners stay square while bent, then round once flat. Columns rise in from 0.4s.
  - Closing: the sheet drops (0.65s, `power3.in`) and the bulge comes back.
- **Seamless join:** the sheet casts one `drop-shadow` for the strip and the footer together. The footer has no shadow of its own (it used to shade the strip), no compositing layer of its own, and a flat top band in the strip's colour (tints sit low). Don't add a box-shadow or top tint to `.site-footer`.
- Reduced motion (native flow) hides the strip.

## Responsive

The cinematic engine runs at every width (the native-flow mobile mode is only for reduced motion), so every scene stays one frame per view and two-column compositions stack instead.
- **≤960px:** the Get found chip bands leave absolute positioning and join the grid flow above and below the composition, so they can't slide under the nav.
- **≤860px:** Get found stacks (its two-line heading needs the full width earliest).
- **≤780px:** Websites, Deliver faster and Get your free audit stack: copy, then the visual or card. GIFs cap their height in `dvh`.
- **≤640px:** the section tabs are hidden (the nav menu covers them). Get found chips go compact. The audit card drops its paragraph and logo strip so the frame fits a 375×667 phone.
- Check every change at 390×844 and 375×667 as well as desktop.

## Scene status

| Scene | State |
|---|---|
| Intro loader → nav | Done. Logo assembles over a magenta→violet **afterglow** (blooms with the orb, swells on the spin, opens out and dissolves as the stage clears), then flies into the nav; bar drops, wordmark slides out, CTA + menu items stagger in. Played at `INTRO_SPEED` 1.65× / `FLIGHT_SPEED` 1.3× of the authored timings so the site feels quicker to load. |
| Hero | Done (North Star). |
| Website | On tokens: dark stage, Sansation heading, own waves, rack-focus entrance, cursor ripple and screen tilt, scrubbed intro → CTA. The showcase GIF still has a light background baked in. |
| Get found (leads) | On tokens: magenta stage with depth, Sansation heading (plum accent), own waves, rack-focus entrance, sticky chips, hybrid intro → deck hand-off. The lead cards are still white (fine on pink; revisit). |
| Deliver faster (automate) | Type and waves on tokens: violet-blue stage (#5E3FD1) kept with depth pools, Sansation heading split over four lines (light pink→lavender accent on "twice."), hero lede, own vertical waves, rack-focus entrance via `useSceneIntro`, six-line poster heading left / to-do list right as the subject of the frame (cropped to the paper, shadow, −1.2° tilt; stacked under 780px), scrubbed intro → showcase hand-off. Showcase view: Sansation sub-heading + eyebrow tokens. Still to do: the white to-do GIF and white Noon card (light surfaces), tile/card type. |
| Who we work for (clients) | Type + spacing on tokens: content width/gutters like every scene, heading top-anchored with `--sl-head-air` under the nav, Sansation heading with "work for." in the logo gradient, Sansation card titles. Card grid lines up with the content edges (playground overhangs half a gutter, cards = quarter − gutter, via container units); shelf rows spread (`floorY` 0.40–0.44 / 0.90–0.94) so rows never touch. Animated: The Deal (see Motion). Brand-violet stage (`#8D00BA`) with depth pools (pink low centre, orchid top-left, plum lower corners), white heading, light-pink accent, own diverging waves. Card fronts still white; card colours/effects next. |
| Get your free audit (start) | On tokens: dark stage with afterglow, copy left (Sansation heading, "leaking?" accent, hero lede) / audit card right, footer cue centred on the horizon. The card is dark glass (`--sl-card-*`); the email field is glass + gradient rim, the button filled logo gradient; client logos white monochrome (several are black wordmarks); Turnstile on the dark theme. Entrance via `useSceneIntro` (heading → lede → card + cue as `.sc-media`, gentle 3°/2° tilt since it holds a form). |
| Footer | Not yet restyled. |
| Section rail (right edge) | Done: binder index tabs (see Section rail). |

## File map

| File | Role |
|---|---|
| `src/app/_home/tokens.css` | Design tokens (`--sl-*`) + `.sl-gradient-text`. |
| `src/app/_home/waves.ts`, `SectionWaves.tsx` | Wave engine + per-scene variants. |
| `src/app/_home/engine.ts` | Desktop scene engine: stops, wheel/keys, flights, scrubbed hand-offs. |
| `src/app/_home/HeroTitle.tsx`, `HeroWaves.tsx`, `HeroCard.tsx` | Hero. |
| `src/app/_home/SceneTitle.tsx` | `SceneTitle` (split heading) + `useSceneIntro` (entrance, ripple, media tilt). |
| `src/app/_home/WebsiteScene.tsx`, `LeadsScene.tsx`, `AutomateScene.tsx` | Scene markup (two views each). |
| `src/app/_home/StartScene.tsx` | Get your free audit: heading, lede, dark-glass audit card (form passed in), footer cue. |
| `src/app/_home/ClientsScene.tsx` | Who we work for: heading + The Deal (deck → fan → dealt grid, hover focus, drag-flick) + compact list. |
| `src/app/_home/GetFoundLogos.tsx` | Platform chip bands (pop/float + sticky hover). |
| `src/app/_home/mappy-solvo.css` | Home styles; newest scene styles are appended at the end and win by source order. |
| `src/components/SiteLoader.tsx` | Intro film. |
| `src/components/MagneticHover.tsx`, `Liquid.tsx` | Site-wide hover magnet, liquid fill. |
