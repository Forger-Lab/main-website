# Design System — "Liquid Glass Story" (portable)

Drop this file into a new project as the design source of truth (or fold it into CLAUDE.md).
It describes the FEEL and the rules, not the subject matter. Swap content; keep the system.

> Note: the original CREATIVE_BRIEF.md called for dark/cinematic + Fraunces. The shipped
> design moved to a LIGHT, airy, Apple-style liquid-glass look in Inter. This file records
> the shipped design.

---

## 1. The feel in one paragraph
Bright, breezy, premium. A soft sky-blue world where everything in the foreground is
translucent, refractive glass — rounded, buoyant, slightly squishy. Text is bold, friendly
and confident (Inter 800, tight tracking). One blue brand accent, one warm coral reserved for
"loss/problem". Motion is slow, eased, and never busy. One gesture = one slide.

## 2. Principles
1. **One idea per slide.** A scroll/swipe/arrow advances exactly one slide; input is locked
   (~1s) while the transition plays. No scrubbing, no skipping.
2. **Glass is the signature surface.** Cards, pills, bubbles and 3D objects all share the same
   translucent, blurred, highlighted-edge language.
3. **Color is semantic.** Blue = brand/solution/calm. Coral = loss/pain, ONLY. Green = "play/live"
   affordance only. Never decorate with extra hues.
4. **Big bold type, little of it.** Short headlines, one quiet sub line. Generous negative space.
5. **Playful "sticker" accents.** Key labels are solid rounded chips with a slight rotation
   (-2deg / +3deg) and soft drop shadow, so the page feels human, not corporate.
6. **Alive but calm.** Everything floats/breathes gently (6.5s float, slow wobble). Nothing snaps.
7. **Restraint in post-FX.** Very light bloom, soft shadows, no heavy glow or neon.
8. **Accessible by default.** `prefers-reduced-motion` disables float/entrance animations;
   mobile simplifies geometry and widens FOV.

## 3. Tokens

```css
:root{
  /* sky / background */
  --sky-0:#DCEBFB; --sky-1:#C2DDF7; --sky-2:#A9CFF2;
  /* brand blue */
  --brand:#2F8AE0; --brand-deep:#1F6FC4; --brand-soft:#5EA8EA;
  /* loss / problem (use sparingly) */
  --loss:#E2683C; --loss-deep:#C9501F;
  /* text */
  --ink:#16263B;   /* headings */
  --body:#3A506B;  /* paragraphs */
  --dim:#6B7E98;   /* captions */
  /* type */
  --sans:'Inter',system-ui,sans-serif;
  --display:'Inter',system-ui,sans-serif;
}
```
Extra literals used: role-tag deep blue `#194E8C`, "live/play" green `#2F9E6B` / `#4FC08D`,
dark chat bubble `#2B3038`, hero-card gradient `#3F93E4 -> #1F6FC4 62% -> #1A5FAB`.

Background: vertical gradient `#DCEBFB -> #C2DDF7 (55%) -> #A9CFF2`. Fog `#C2DDF7`.

## 4. Typography
- Font: **Inter** 400-900 (Google Fonts). Display and body are the same family.
- Headlines: weight **800**, letter-spacing **-0.012em to -0.04em** (tighter as size grows),
  line-height ~1.06. Example: `clamp(2.1rem, 4.4vw, 3.5rem)`.
- Slogan/section heads: 800, `clamp(1.05rem, 1.7vw, 1.42rem)`, color `--brand-deep`.
- Eyebrow/tag text: 800, 0.64-0.7rem, UPPERCASE, letter-spacing .06-.13em.
- Always `-webkit-font-smoothing: antialiased`.

## 5. Signature components

**Liquid-glass card** (the foreground surface)
```css
.glass-card{
  position:relative;
  background:linear-gradient(150deg, rgba(255,255,255,.72), rgba(255,255,255,.42));
  backdrop-filter:blur(18px) saturate(1.5);
  border:1px solid rgba(255,255,255,.7);
  border-radius:22px;
  box-shadow:
    0 18px 40px -12px rgba(22,38,59,.28),
    inset 0 1px 0 rgba(255,255,255,.9),
    inset 0 -14px 28px -20px rgba(31,111,196,.4);
  padding:1.5rem 1.7rem;
}
.glass-card::before{ /* top-edge refraction highlight */
  content:""; position:absolute; inset:0; border-radius:inherit;
  background:linear-gradient(180deg, rgba(255,255,255,.55), transparent 38%);
  pointer-events:none;
}
```
Stronger variant: `blur(26px) saturate(1.7)`. Pills: `border-radius:999px`, bg `rgba(255,255,255,.74)`.

**Sticker / punch label**: bold text on a solid rounded chip, radius ~13px, rotate -2deg (or +3deg),
shadow `0 8px 18px -8px rgba(22,38,59,.5)`. White chip + ink text for names; solid brand/tint chip +
white uppercase text for tags.

**Hero card**: blue gradient card (radius 30px), dotted-grid texture
(`radial-gradient(rgba(255,255,255,.14) 1px, transparent 1.4px) 0 0/15px 15px`), hero image breaks
out of the card edges with a heavy drop-shadow, floats `translateY(-14px)` over 6.5s ease-in-out.

**Voice waveform**: 3.4px rounded white bars, heights animate 22% <-> 100%, staggered delays, 1.1s loop.

**Prompt pill / cues**: frosted white pill, `blur(16px)`, green circular badge, `<kbd>` styled in green.

## 6. Motion
- Slide entrance: pops up from 46px below via `top` only, `0.62s cubic-bezier(.22,.84,.26,1.02)`.
  Fade out `0.28s ease`. Page fade-in `1.1s ease` on load.
- Transition timeline: 1000ms, driven by `smoothstep` (ease in/out). Input lock ~1050ms.
- Ambient: floats 6.5s, camera drift sin(t*0.3) ~ +-0.18, yaw wobble ~ 0.024 rad.
- Micro-interactions: hover/state `0.25-0.4s ease`.
- **GOTCHA:** never animate `transform` or `opacity` via keyframes on a parent of a
  `backdrop-filter` element — it silently disables the blur. Animate `top` on the container
  and use a `transition` for opacity instead.

## 7. Stack
- **Vite** (multi-page capable, ES modules), plain JS, no framework.
- **Three.js r160** (+ EffectComposer, RenderPass, UnrealBloomPass from `three/addons`).
- **GSAP** and **motion** available; most choreography is hand-rolled (`smoothstep`, `lerp`, `damp`).
- Layering: `<canvas id="scene">` (z0) for the 3D world + `<div id="overlay">` (z2, pointer-events:none)
  for glass cards/text. HTML is the caption layer; 3D carries the hero moments.
- Content is separated from rendering (`content.js` vs `overlay.js` vs `objects/*`).

## 8. Three.js recipe (the "glass bubble" look)
- Renderer: `antialias: !mobile`, `setPixelRatio(min(dpr, 2))`, ACES filmic tone mapping, exposure 1.05.
- Scene: gradient sky texture background, `Fog(0xC2DDF7, 26, 80)`, PMREM env map baked from a soft
  sky-gradient canvas so glass has something believable to reflect.
- Lights: Hemisphere (white / `#BCD2E8`, 1.0), warm key Directional (`#FFF6E6`, 1.0), Ambient (`#DCE9F7`, .5).
- Glass material (`MeshPhysicalMaterial`): transmission 1, roughness .12 (hero .04), thickness .9
  (hero 1.6), ior 1.33, clearcoat 1 / .08, envMapIntensity 1.15; `attenuationColor` = tint
  (coral variant = denser, distance 1.6 vs 4.0).
- Bubble: icosahedron sphere + additive billboard highlight sprite offset up-left; per-frame
  volume-preserving squash-stretch (`scale x,z = r*wob; y = r/sqrt(wob)`, wob ~ 1 +- 5%) and slight z-roll.
- Post: bloom strength ~0.18 (0.1 mobile), radius .4, threshold .85. Restrained.
- Camera: fixed origin, rotates (yaw) to face each station; FOV 52 desktop / 66 portrait.
- Reduce motion: skip wobble. Mobile (<720px): fewer polys/particles, no antialias.

## 9. Slide navigation pattern
Wheel: accumulate deltaY, fire once past ~70. Touch: vertical swipe > 45px. Keys: Arrow/PageUp/PageDown.
One step per gesture, locked while transitioning. Overlay "acts" toggle a `.show` class; the 3D scene
renders only while its act is active.

## 10. Tone & content rules
- Category/offer-level framing, not a company site. Serious but friendly.
- Short punchy headlines; one-line subs; stats as big numerals.
- Coral only when something is lost/missed; blue when it's caught/solved.
- Always show augmentation, not replacement (human escalation step) — adapt to your domain.

## 11. Bring-your-own checklist for the new project
- [ ] Replace subject matter; keep tokens, glass card, sticker labels, motion curves.
- [ ] Decide which beats are 3D (hero moments) vs CSS slides (everything else).
- [ ] Keep input-locked, one-gesture-per-slide navigation.
- [ ] Add reduced-motion + mobile fallbacks from day one.
- [ ] Add reference screenshots next to this file (see `_shot.png`, `_shot_act0.png`, `.v_*.png` in the source repo).

## 12. Source files to read if you need depth
`src/style.css` (tokens + all components), `src/glass.js` (glass material/bubble/env),
`src/main.js` (renderer, lights, bloom, camera rig), `src/slides.js` (navigation),
`src/util.js` (smoothstep/lerp/damp), `src/objects/ui3d.js` (in-scene glass labels).
