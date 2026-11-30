# 03: Token map (Paper & Ink)

*Plain English: every named design decision (design token) the system needs, in three layers, with Fluently's values in light and dark, and what each one replaces in today's code. This is the map; the master file (W3C design-token JSON, DS4) is generated from it once agreed.*

Date: 2026-11-30 · Status: draft for the owner to review · Based on: Direction A "Paper & Ink" (02-directions.md) and decisions DS1–DS16 (decisions.md)

## How the layers work

1. **Raw values (primitive tokens).** The paint box: every colour, size and timing, named by what it is (`stone.100`, `space.4`). Never used directly in components.
2. **Purpose names (semantic tokens).** Named by job (`bg.canvas`, `text.muted`, `status.warn`). Components use these. **The names belong to the core and never change between brands; the values are what a theme fills in** (DS1, DS2).
3. **Component tokens.** A few per component where a component needs its own knob (`card.width`, `connector.width`). They point at purpose names, so most themes never touch them.

Columns used below: **Themeable** = a client theme may change the value (DS2). **Locked** = core rule, every theme keeps it (DS2, DS11). **Was** = today's name in `app/globals.css`.

---

## 1. Colour

### 1.1 Raw palettes (Fluently theme)
| Family | Values |
|---|---|
| stone (warm neutrals) | 0 `#ffffff` · 25 `#faf8f3` · 50 `#f2efe7` · 100 `#e6e1d6` · 200 `#d6cfc0` · 400 `#8f8778` · 450 `#8a8274` · 600 `#6b655a` · 950 `#1d1b17` · dark side: 990 `#161512` · 980 `#1a1915` · 970 `#1f1d19` · 900 `#34312b` · 850 `#47433b` · 500 `#78715f` · 420 `#8d8678` · 300 `#a8a193` · 60 `#ece8df` |
| ink-blue (accent) | 50 `#e8eef6` · 100 `#b9c9de` · 300 `#7f99bb` · 500 `#4d6c96` · 700 `#2f4f7a` · dark 200 `#9db8de` · dark 900 `#1c2633` |
| green | 50 `#e9f1e6` · 700 `#2f6b3a` · dark 300 `#93c89c` · dark 900 `#1e2a20` |
| amber | 50 `#f8efd6` · 700 `#85600d` · dark 300 `#e0bd6a` · dark 900 `#312812` |
| red | 50 `#f9e7e3` · 700 `#9a3324` · dark 300 `#ee9f92` · dark 900 `#3a1f1a` |
| chart inks | ink-blue `#2f4f7a`, ochre `#b07d1f`, sage `#5f7f5a`, clay `#a5543a`, plum `#6d4c74`, slate `#6b7280`; dark: `#8fb0de`, `#d9a94a`, `#94b98d`, `#e08f73`, `#b89bc0`, `#a3a9b4` |

### 1.2 Purpose names
All text pairs ≥ 4.5:1; lines, field borders, chart marks ≥ 3:1 (DS2, locked). Contrast figures are from 02-directions.md.

| Token | Light | Dark | Use | Was | Themeable |
|---|---|---|---|---|---|
| `bg.page` | `#faf8f3` | `#161512` | Page background | `paper` | yes |
| `bg.canvas` | `#f2efe7` | `#1a1915` | Tree canvas, segmented controls, halo behind selected cards | `canvas` | yes |
| `bg.surface` | `#ffffff` | `#1f1d19` | Cards, panels, inputs, dialogs | `surface` | yes |
| `bg.subtle` | `#f7f5ef` | `#24221d` | Hover, suggestion blocks, icon boxes | `soft` | yes |
| `bg.overlay` | `rgba(29,27,23,.32)` | `rgba(0,0,0,.55)` | Behind dialogs and sheets | — (new) | yes |
| `border.hairline` | `#e6e1d6` | `#34312b` | Dividers, card edges (decorative) | `line` | yes |
| `border.strong` | `#d6cfc0` | `#47433b` | Secondary buttons, table header rule | `line-strong` | yes |
| `border.field` | `#8f8778` | `#78715f` | Input outlines (3.56 / 3.47 to 1) | — (new; fixes the 1.37:1 field border) | yes, ≥ 3:1 |
| `text.default` | `#1d1b17` | `#ece8df` | Body text, titles | `ink` | yes |
| `text.muted` | `#6b655a` | `#a8a193` | Secondary text, labels | `muted` | yes |
| `text.on-action` | `#ffffff` | `#161512` | Text on the main button | `on-action` | yes |
| `action.bg` | `#1d1b17` | `#ece8df` | Main (filled) button — one per view | `action` | yes |
| `action.bg-hover` | `#33302a` | `#d9d4c9` | Main button hover | — | yes |
| `accent.default` | `#2f4f7a` | `#9db8de` | Citations, links, information | `info` | yes |
| `accent.subtle` | `#e8eef6` | `#1c2633` | Citation card, info background | `info-bg` | yes |
| `status.ok` / `status.ok-bg` | `#2f6b3a` / `#e9f1e6` | `#93c89c` / `#1e2a20` | Done, passed | `ok` / `ok-bg` | yes (role fixed) |
| `status.warn` / `status.warn-bg` | `#85600d` / `#f8efd6` | `#e0bd6a` / `#312812` | Attention, out of date | `warn` / `warn-bg` | yes (role fixed) |
| `status.bad` / `status.bad-bg` | `#9a3324` / `#f9e7e3` | `#ee9f92` / `#3a1f1a` | Errors, flagged, delete | `bad` / `bad-bg` | yes (role fixed) |
| `status.info` / `status.info-bg` | = `accent.default` / `accent.subtle` | | "New" label, information | `info` | yes |
| `evidence.high` / `.med` / `.low` | = `status.ok` / `status.warn` / `status.bad` (with their `-bg`) | | Strength pill (word + dot shape, never colour alone) | — | yes (role fixed) |
| `run.new` | = `text.muted` | | Status circle: not run yet (empty) — DS13 | — | follows text |
| `run.running` | = `text.default` (arc) on `border.strong` (track) | | Status circle: running | — | follows text |
| `run.done` | = `text.default` fill, `bg.page` tick | | Status circle: up to date | replaces green tick | follows text |
| `run.stale` | = `status.warn` | | Status circle: out of date (half-filled) | `warn` | follows status |
| `line.connector` | `#8a8274` | `#8d8678` | Lines between cards (3.31 / 4.87 on canvas) | `wire` | yes, ≥ 3:1 |
| `line.traced` | = `text.default` | | Evidence path when tracing | — | follows text |
| `focus.ring` | = `text.default` | | 2 px focus outline, 2 px offset | `ink` | locked rule, themeable colour |
| `chart.1`…`chart.6` | chart inks above | | Categories (only when comparing; default chart colour is `text.default`) | — | yes, ≥ 3:1 |
| `chart.seq.1`…`.5` | `#e8eef6 → #b9c9de → #7f99bb → #4d6c96 → #2f4f7a` | | Sequential scales | — | yes |

**Removed from 03b:** none. `soft` is renamed `bg.subtle`; `info` is folded into `accent`.

---

## 2. Type

| Token | Value | Use | Themeable |
|---|---|---|---|
| `font.ui` | Geist (400/500/600) | Interface | yes (DS9, DS15) |
| `font.reading` | Newsreader (400/500/600, optical size) | Report body, page titles | yes |
| `font.mono` | Geist Mono (400/500) | IDs, counts, shortcuts, timings | yes |

Up to three font roles per theme (DS9). Each client theme also names a free stand-in font (DS15).

| Size token | px / line-height | Font | Use | Was |
|---|---|---|---|---|
| `type.caption` | 12 / 16 | ui | Badges, meta, timings | `caption` |
| `type.small` | 13 / 20 | ui | Cards, controls, table cells | `small` (13.5) |
| `type.body` | 14 / 21 | ui | Body text in the app | `body` |
| `type.lead` | 16 / 24 | ui | Lead paragraphs | `lead` |
| `type.panel-title` | 20 / 28 | ui 600 | Side panel and dialog titles | `panel` (19) |
| `type.page-title` | 28 / 34 | reading 500, −0.02em | Page titles | `page` (30, ui) |
| `type.reading-body` | 17 / 28 | reading 400 | Report body (680 px column) | — |
| `type.reading-h2` | 22 / 30 | reading 600 | Report section titles | — |
| `type.reading-h3` | 17 / 26 | ui 600 | Report sub-headings | — |
| `type.label` | 13 / 16, small caps, +0.05em | ui 500 | Lane names, type labels, table headers | mono uppercase (03b) |

Rule (core): tabular figures for all numbers in tables and counts.

---

## 3. Space, size and density

| Token | Value | Notes |
|---|---|---|
| `space.unit` | 4 px | **Locked** (DS2) |
| `space.1…10` | 4, 8, 12, 16, 20, 24, 32, 44, 56, 72 | Same scale as 03b |
| `size.target.touch` | 44 px | **Locked**: anything tappable on touch screens (DS11) |
| `size.target.pointer` | 24 px | **Locked**: minimum for mouse-only desktop controls (DS11, WCAG 2.5.8) |
| `size.control` | 36 px (32 compact) | Buttons and inputs |
| `size.row` | 36 px comfortable / 32 px compact | Tables, lists — density preset (DS2) |
| `size.reading-column` | 680 px | Report |
| `size.panel` | 384 px | Side panel |
| `density` | `comfortable` (default) / `compact` | Preset, themeable |

---

## 4. Shape and depth

| Token | Value | Was |
|---|---|---|
| `radius.xs` | 4 px — badges, keys | `radius-xs` |
| `radius.sm` | 6 px — buttons, inputs | `radius-sm` |
| `radius.md` | 8 px — cards | `radius-md` |
| `radius.lg` | 10 px — floating bars | `radius-lg` |
| `radius.xl` | 12 px — dialogs | `radius-xl` |
| `radius.full` | 999 px — status pills | — |
| `border.width` | 1 px hairlines; 1.5 px selected card | — |
| `elevation.flat` | none — cards sit on the page with a hairline only | — |
| `elevation.float` | `0 1px 0 rgba(29,27,23,.04), 0 10px 30px rgba(29,27,23,.07)`; dark: `0 0 0 1px #34312b` | `shadow-1` |
| `elevation.overlay` | `0 16px 48px rgba(29,27,23,.12)`; dark: border only | `shadow-2` |

All themeable (shape and shadow style, DS2); nested corners step down one size.

---

## 5. Motion ("turning a page", the `calm` preset)

| Token | Value | Was |
|---|---|---|
| `duration.instant` | 0 ms — keyboard actions, command menu | — |
| `duration.fast` | 120 ms | `duration-fast` |
| `duration.base` | 200 ms | `duration-base` |
| `duration.slow` | 300 ms | `duration-slow` (320) |
| `ease.out` | `cubic-bezier(0.23, 1, 0.32, 1)` — things arriving | `ease-emphasis` |
| `ease.in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` — things moving | `ease-standard` |
| `ease.exit` | `cubic-bezier(0.3, 0, 1, 1)` — things leaving | `ease-exit` |
| `ease.panel` | `cubic-bezier(0.32, 0.72, 0, 1)` — side panel, sheets | — |
| `motion.press` | `scale(0.98)` | — |
| `motion.rise` | 6 px | — |
| `motion.stagger` | 40 ms, at most 5 items | — |
| `motion.hover-delay` | 300 ms (citation preview; none on keyboard focus) | — |
| `motion.preset` | `calm` (Fluently) / `expressive` (core option: allows a gentle spring for drag and card arrival) | — |

**Locked rule:** under reduced motion, movement is removed and only quick fades (120 ms) remain; loops stop.

Added 2026-11-30 (DS21): `duration.spin` 1200 ms, `duration.loop` 1600 ms, `duration.panel` 240 ms, `ease.loop` cubic-bezier(0.45, 0, 0.55, 1) for anything that repeats while you wait. Where each is used: 06-motion.md.

---

## 6. Component tokens (only where a component needs its own knob)

| Token | Value | Component |
|---|---|---|
| `card.width` | 280 px | Tree card |
| `card.padding` | 12 px × 14 px | Tree card |
| `card.selected-halo` | 3 px `bg.canvas` | Tree card |
| `card.dimmed-opacity` | 0.35 | Trace mode |
| `lane.gap` | 56 px | Canvas lanes |
| `lane.card-gap` | 20 px | Cards in a lane |
| `connector.width` | 1.5 px (traced 1.75) | Lines |
| `connector.ai-dash` | 4 4 | AI-suggested link, not yet accepted |
| `connector.end` | hollow circle, 3.2 px | Receiving end |
| `status-circle.size` | 15 px (18 in legends) | DS13 |
| `strength.glyph` | ●●● / ●●○ / ●○○ | DS10 |
| `citation.size` | 0.72 em superscript | Citation marker |
| `toast.duration` | 10 s with Undo | Toast |
| `phone-frame.email-height` | 580 px (the fold) | Phone frame (D45) |

## 7. Checks the build will run (core)
1. Every text pair ≥ 4.5:1, every field border, line and chart mark ≥ 3:1, in light and dark, for every theme.
2. No component uses a raw value; only purpose names or component tokens.
3. A throwaway test palette is swapped in and every screen still passes (DS7).
4. Status and evidence colours are never used as chart categories.

## 8. Open points for review
- `bg.subtle` and `action.bg-hover` are new values I derived (not in 02); check they feel right.
- Small text moves from 13.5 to 13 px and the panel title from 19 to 20 px, as in Direction A.
- Page titles switch from Geist to Newsreader, as in Direction A.
