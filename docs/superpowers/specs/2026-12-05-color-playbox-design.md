# Color Playbox — Design Document

**Date:** 2026-12-05
**Target Device:** 8-inch iPad (iPadOS Safari → Home Screen standalone PWA)
**Target User:** 2.5-year-old child on a 6-hour airplane flight

---

## 1. Intent & Why

A 6-hour airplane flight is coming up soon with a 2.5-year-old daughter who usually watches videos on devices rather than playing interactively, though she knows how to tap and interact with an iPad a bit. She already knows her ABCs fully, counts pretty well, and loves colors — she just hasn't started writing letters or numbers yet.

The goal is a calm, joyful, educational, and highly forgiving iPad app that bridges passive screen time into hands-on interactive play across a long flight: gently encouraging early pre-writing of letters and numbers, celebrating her love of colors, and reinforcing counting and color matching — all completely offline and completely muted.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Hold engagement across a 6-hour flight** through 3 distinct, bite-sized, endlessly replayable play modes she can freely switch between.
- **Forgiving toddler ergonomics:** Huge touch targets, generous hitboxes, zero failure states, and zero frustration so she stays engaged instead of bailing back to videos.
- **Educational progression:** Nudge letter and number recognition toward pre-writing finger tracing (`A–Z`, `1–10`), plus color exploration and visual counting/sorting.
- **100% visual, muted-by-design experience:** Every touch, stroke, fill, snap, and completion delivers unmistakable visual delight without relying on any audio.
- **Airplane-Mode reliability:** Works 100% offline indefinitely after a single HTTPS load and Safari "Add to Home Screen" install, with full compatibility with iPadOS Guided Access.

### Non-Goals
- **No audio of any kind** — muted throughout (no sound effects, music, or speech synthesis). *(User decision)*
- **No color picker inside Trace mode** — keep Trace strictly focused on tracing with randomly chosen bright colors. *(User decision)*
- **No color-mixing mini-game in Mode 2** — keep Mode 2 focused strictly on simple coloring pictures. *(User decision)*
- **No accounts, analytics, ads, parent dashboards, scoring, timers, or handwriting grading.**
- **No external runtime dependencies** (no remote fonts, remote images, or network APIs).

### Anti-Goals (Failure Modes to Prevent)
- Narrow tracing tracks or strict stroke-order rules that block or punish a 2.5-year-old's imprecise finger movements.
- Browser chrome, pull-to-refresh, rubber-band scrolling, pinch-to-zoom, or iOS text-selection callouts interrupting play.
- Text menus, instructions, or small buttons (< 64px) that require reading or fine motor precision.
- Dead-end celebrations or screens that look empty/confusing without audio narration.
- Missing cached assets when the iPad switches to Airplane Mode mid-flight.

---

## 3. Constraints

- **Device & Viewport:** 8-inch iPad (~1133×744 CSS px landscape / ~744×1133 portrait on iPad mini class).
  - *Our call:* Design **landscape-first** (most natural for tray-table play) while adapting responsively to portrait so rotating the iPad never breaks layout or clips controls.
- **Offline-First & No Expiry:** Must survive Airplane Mode for the entire trip (outbound and return flights) without needing network access or Xcode re-signing.
- **Muted Visual-First UX:** Visual affordances (animated glowing guide dots, pulsing highlights, color ripples, bouncy numbers, confetti/sparkle bursts) carry 100% of guidance and reward.
- **Multi-Touch Resilience:** Toddlers often rest a palm or second finger on the bezel/screen. Active drawing/dragging must track a primary pointer cleanly without jumping or triggering browser zoom/scroll.
- **Privacy & Simplicity:** Zero personal data, names, or photos baked into the app.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Outcome |
|---|---|---|---|
| **1. Offline Web App (PWA) via Safari "Add to Home Screen"** | Static HTML5 Canvas + SVG web app with a Service Worker precaching all assets, loaded once over HTTPS (e.g. GitHub Pages) and saved to the iPad Home Screen. | Needs one quick online load before the flight and deliberate Safari touch/viewport lockdown (`touch-action: none`, standalone meta tags). Gains instant live iteration on iPad, fullscreen Guided Access support, zero Xcode/signing friction, and **never expires** on long trips. | **Selected by user** |
| **2. Native iPadOS App (SwiftUI via Xcode)** | Pure native SwiftUI + CoreGraphics app compiled in Xcode on Mac and sideloaded via USB. | Native touch handling out of the box and bundled offline immediately, but requires Xcode + USB and **expires after 7 days** without a paid \$99/year Apple Developer account — risky for trips over a week. | Not selected |

*(Dropped prior to presenting: React Native/Expo carries the same Xcode signing overhead as native with more tooling; raw local `.html` files opened in iPad Files use Quick Look, which disables interactive JS/Canvas.)*

---

## 5. Product Design

### 5.1 Home Screen & Global Navigation *(Our call)*
- Warm, soft-cream/pastel background so vivid toddler colors pop cleanly without eye strain in a dim airplane cabin.
- **Three huge, self-explanatory picture tiles** arranged side-by-side in landscape (stacked gracefully in portrait), zero text required to understand:
  1. **Trace:** Giant colorful `A` / `1` with an animated glowing sparkle trail.
  2. **Coloring:** Cheerful simple illustration (e.g. butterfly/rainbow) with bright paint splashes.
  3. **Count & Color:** Floating bright balloons with bouncy `1 · 2 · 3` and colorful buckets.
- **Global Home Button:** A single, friendly rounded House icon pinned in the top-left corner (≥ 64×64px, visually separated from the main play zone so stray strokes don't hit it, yet easy for a 2.5-year-old to tap when she wants to switch activities).
- **Safe-area aware:** Respects iPad rounded corners and home indicator (`env(safe-area-inset-*)`).

### 5.2 Mode 1 — Rainbow Trace (Letters & Numbers)
- **Decided by user:**
  - Dedicated strictly to tracing — no color picker clutter.
  - Randomly picks bright colors automatically.
  - Very forgiving touch interaction; **direction-agnostic tracing** (her finger paints along the track in any direction or starting point — e.g. bottom-to-top or backwards — while the glowing guide dot gently models standard stroke direction).
  - 100% visual rewards (muted).
- **Our calls:**
  - **Character Decks:** Uppercase `A–Z` (26 letters) and numbers `1–10` (10 numbers). Two large, friendly visual pill toggles in the top bar — **`ABC`** and **`123`** — plus big Previous / Next arrow buttons so she (or a parent) can skip around freely.
  - **Auto-Coloring:** Each round automatically selects a fresh high-contrast bright color from a curated 10-color vivid palette (coral red, tangerine, marigold, lime green, emerald, turquoise, sky blue, royal indigo, purple, magenta — never repeating the previous color), with subtle multicolored sparkles trailing her finger as she paints.
  - **Forgiving Wide-Track Tracing (Direction-Agnostic Coverage Engine):**
    - Large centered character rendered as a wide recessed track (~60–72px wide on an 8-inch iPad) with crisp friendly rounded caps.
    - A pulsing, friendly **glowing guide dot** animates gently along the active unfinished stroke to visually model where to start and which direction to drag — purely as an encouraging cue, never a gate.
    - **Direction-agnostic checkpoint coverage:** Each stroke is discretized into evenly spaced spatial checkpoints. Whenever her finger is within a generous radius (~1.5× the visual track width) of any checkpoint on any unfinished stroke, nearby checkpoints fill with smooth thick paint regardless of direction or starting point. Off-track touches produce a gentle harmless ripple without error indicators or resets. Once a stroke reaches ~80–85% checkpoint coverage, it snaps cleanly filled and the guide dot moves to the next unfinished stroke.
  - **Visual Celebration:** Once all strokes reach ~85% coverage, the remaining gap fills cleanly, the finished letter/number bounces with a rainbow shimmer, and colorful stars/confetti burst across the screen (tappable to pop for extra fun). A big pulsing "Next →" arrow appears immediately (and auto-advances gently after ~3.5 seconds of no interaction so she never gets stuck).

### 5.3 Mode 2 — Simple Coloring Pictures
- **Decided by user:**
  - Focused purely on simple coloring pictures (no color mixing).
  - Visual rewards only (muted), forgiving touch.
- **Our calls:**
  - **Picture Library (10–12 chunky toddler scenes):** Thick dark rounded outlines with large, easy-to-hit closed regions (zero tiny slivers or intricate details). Proposed set:
    1. Rainbow & Clouds
    2. Butterfly
    3. Friendly Cat
    4. Rocket Ship
    5. Smiling Sun & Flowers
    6. Toy Car
    7. Ice Cream Cone
    8. Happy Fish & Bubbles
    9. Cute Dinosaur
    10. Hot Air Balloon
    11. Cozy House
    12. Cupcake
  - **Forgiving Tap-to-Fill + Glide-to-Color Interaction:**
    - Tapping any region splashes it with the active color via an expanding radial paint-ripple animation from the touch point.
    - Dragging/gliding a finger across the picture also splashes every region the finger enters — so whether a 2.5-year-old taps OR swipes/scribbles, it always feels responsive and rewarding!
  - **Chunky Color Dock:** 10 large circular color blobs (≥ 64px diameter) arranged along the right edge in landscape (or bottom in portrait) — the active color pops larger with a playful ring. Includes one special **Rainbow Magic** swatch that fills each tapped/glided region with a random bright color.
  - **Controls:** Big Previous / Next picture arrows + a friendly "Sparkle Reset" button (clears the current picture back to white with a quick sweep animation so she can re-color favorites).
  - **Visual Celebration:** Coloring all regions of a picture triggers a joyful visual celebration — confetti burst plus a lively mini-animation on the picture itself (e.g., bouncing/shimmering glow) while still allowing her to keep recoloring any region she likes!

### 5.4 Mode 3 — Count & Color
- **Decided by user:**
  - Included as the third mode in the Playbox; builds on her counting ability and love of colors; forgiving and muted with visual rewards.
- **Our calls:**
  - Two simple, visually distinct sub-games switchable via two big picture tabs at the top (so she gets extra variety across 6 hours without complex navigation):
    - **Sub-mode 3A — Pop & Count Balloons (1–10):**
      - `N` large bright floating balloons/stars appear (gently bobbing, cycling playfully across counts 1–10, starting with approachable rounds like 3, 4, 5 before higher counts).
      - Tapping a balloon pops it into matching colored confetti, displays a **huge bouncy number** (`1`, `2`, `3`...) right at the pop location, and lights up a matching colored dot in a visual progress bar at the top so she sees quantity growing visually.
      - Popping the last balloon bounces the big final total number in the center with a celebratory rainbow burst, then smoothly floats up the next round.
    - **Sub-mode 3B — Color Bucket Sort:**
      - 2–3 chunky smiling colored buckets sit along the bottom (rotating bright color sets each round, starting with 2–3 high-contrast colors like Red, Blue, Yellow or Green, Purple, Orange).
      - 4–6 chunky colored items (stars, hearts, circles, squares) float gently above.
      - **Dual forgiving input:** She can **drag** an item toward its matching bucket (large magnetic snap zone pulls close-enough drops happily in with a splash and bucket bounce), OR **tap** an item and **tap** its matching bucket.
      - Dropping/tapping a non-matching bucket never shows a red X — the item gently boings back while the true matching bucket gives a warm encouraging pulse/wiggle.
      - Sorting all items triggers a bucket-dance + confetti celebration before the next round appears.

---

## 6. Technical Architecture & Deployment *(Our Calls)*

- **Stack:** Vite + TypeScript + React (lightweight, zero UI framework bloat), using HTML5 Canvas for smooth 60fps tracing & particle effects and inline SVG for crisp resolution-independent coloring pictures and icons.
- **Offline PWA (`vite-plugin-pwa` / Workbox):**
  - Precaches every HTML, JS, CSS, SVG, and icon asset on first load.
  - Web App Manifest configured with `display: "standalone"`, `orientation: "any"`, custom vibrant app icons (`192×192`, `512×512`, `180×180` Apple touch icon), and iOS standalone meta tags (`apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`).
  - Uses native iPadOS rounded typography (`ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", sans-serif`) — zero external font fetches.
- **iPad Touch & Viewport Lockdown:**
  - Viewport locked against pinch/double-tap zoom; root container fixed to `100dvh` / `100vw` with `overflow: hidden`, `overscroll-behavior: none`, `touch-action: none`, and `-webkit-user-select: none` / `-webkit-touch-callout: none`.
  - Active pointer-ID tracking on tracing and drag interactions so stray palm/bezel touches are ignored.
- **Hosting & Deployment *(User decision: live GitHub Pages)*:**
  - Create and publish a **public GitHub repository** (`color-playbox`) with **GitHub Pages** enabled at project subpath `/color-playbox/` (e.g. `https://rainyramen7.github.io/color-playbox/`), containing only app code and zero personal info.
  - Configure Vite `base: '/color-playbox/'` and `vite-plugin-pwa` manifest (`start_url: '/color-playbox/'`, `scope: '/color-playbox/'`, relative/base-prefixed icon and precache paths) so standalone iPadOS Home Screen launches never 404 in Airplane Mode.
  - Automated GitHub Actions deployment workflow + live HTTPS smoke verification of the published site and offline PWA manifest/Service Worker.
  - Include a brief 3-step flight prep note (open HTTPS link in Safari → **Share → Add to Home Screen** → test in Airplane Mode + optional iPad Guided Access tip to lock out Home swipe).

---

## 7. Left to the Builder

The following implementation details are intentionally left to the builder's engineering judgment:
- Exact vector path coordinates for the 36 trace characters (`A–Z`, `1–10`) and the 10–12 coloring SVG illustrations.
- Exact hex color palette values, animation curves, easing durations, and particle counts.
- Internal folder/component structure, state management details, and Canvas/SVG rendering helpers.
- Automated verification strategy (unit tests for tracing/progress/sorting logic + headless browser / mobile viewport smoke checks).
