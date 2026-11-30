# 02: Three design directions for Fluently

*Three distinct, credible looks for the same product, each grounded in the reference research (01) and the primer (00). All three are built for a dense, desktop-only professional tool. Pick one as the base. The recommendation is at the end.*

Date: 2026-11-30 · Status: proposal for the owner to review · Current agreed look: the design direction file (03b, "calm, document-like, evidential")

**Constraints from the owner's decisions** (`decisions.md`, DS1–DS7): one brand-neutral core with themes on top, and Fluently (light + dark) is the only theme for now. Tokens are named by job, not look. Meaning colours, fonts, radius, shadow/border style, icon style, density preset (comfortable/compact), motion preset (calm/expressive) and chart palette are themeable. The 4 px unit and the accessibility minimums are locked. The token file (W3C DTCG JSON) is the master. **Direction A refines the current 03b look; B and C are genuine alternatives.** Each direction states what it puts in the core and what in the Fluently theme.

**How to read the contrast numbers.** Every ratio below was calculated with the WCAG 2.x formula (script kept outside the repo). Text needs **≥ 4.5:1**, and lines, input borders and chart marks need **≥ 3:1**. Hairlines (`line`, `line-strong`) are decorative separators at ~1.5:1 on purpose. For that reason each direction adds a **field border** token at ≥ 3:1 for input outlines.

> Observation on the current tokens: 03b's input border (`line-strong #dedcd8` on white) measures **1.37:1**. WCAG 1.4.11 asks for 3:1 when the outline is what tells you "this is a field". All three directions fix this with a `border.field` token.

---

## Direction A: "Paper & Ink"

**Idea in one line:** an editorial research document that happens to be interactive. Warm paper, black ink, one ink-blue for references, a serif for reading.

**Suits:** strategists who read and defend the Audit Report; clients who receive it; a team that wants the tool to feel like considered research, not software. It's a natural evolution of 03b, so the least rework.
**Risk:** can feel quiet or "too nice" on the dense canvas; a serif on a busy canvas can look fussy, so it's limited to reading surfaces. Needs discipline to keep colour rare.

**Mood and references:** [Craft document](https://mobbin.com/screens/c09148cb-41c1-42af-9811-8ae622ec63a5), [Perplexity report](https://mobbin.com/screens/35e0e1a5-1f34-42d1-ae92-02b6153923ca), [Elicit references](https://mobbin.com/screens/00c13c4c-e8c3-4638-8911-a77ba160421f), [Midday monochrome charts](https://mobbin.com/screens/1e3e2eb8-ed81-4893-9742-ea0c83cfd99d), [Deel tree](https://mobbin.com/screens/ea912de7-941e-4e5c-94d3-3429ff65d029), [ZARA hairline toast](https://mobbin.com/flows/0520753e-f205-432c-98d5-76d4321ca50d), [Basecamp sign-in](https://mobbin.com/flows/9fc01538-38a9-44ee-a047-607a9488a369).

### Colour
Neutral base is a warm stone (slightly yellower than 03b). Black is the only filled-button colour. **Ink-blue** is the single accent, reserved for citations, links and "information". Status pastels are kept.

| Purpose token | Light | Dark | Check (light / dark) |
|---|---|---|---|
| bg.page (paper) | `#faf8f3` | `#161512` | ink on it 16.2 / 14.9 |
| bg.canvas | `#f2efe7` | `#1a1915` | muted on it 5.03 / 6.86 |
| bg.surface | `#ffffff` | `#1f1d19` | muted on it 5.78 / 6.56 |
| border.hairline | `#e6e1d6` | `#34312b` | decorative |
| border.strong | `#d6cfc0` | `#47433b` | decorative (1.55 / 1.71) |
| border.field | `#8f8778` | `#78715f` | 3.56 / 3.47 ✓ |
| line.wire (connectors) | `#8a8274` | `#8d8678` | on canvas 3.31 / 4.87 ✓ |
| text.default (ink) | `#1d1b17` | `#ece8df` | 16.2 / 14.9 |
| text.muted | `#6b655a` | `#a8a193` | on paper 5.44 / 7.12 |
| action / on-action | `#1d1b17` / `#ffffff` | `#ece8df` / `#161512` | 17.2 / 14.9 |
| accent (ink-blue) / accent.bg | `#2f4f7a` / `#e8eef6` | `#9db8de` / `#1c2633` | on paper 7.85 / 8.99; on bg 7.14 / 7.53 |
| ok / ok.bg | `#2f6b3a` / `#e9f1e6` | `#93c89c` / `#1e2a20` | 5.54 / 7.80 |
| warn / warn.bg | `#85600d` / `#f8efd6` | `#e0bd6a` / `#312812` | 4.98 / 8.08 |
| bad / bad.bg | `#9a3324` / `#f9e7e3` | `#ee9f92` / `#3a1f1a` | 6.11 / 7.20 |

**Data-viz palette (categorical, muted "printer's inks").** Light, on white: ink-blue `#2f4f7a` (8.33), ochre `#b07d1f` (3.62), sage `#5f7f5a` (4.50), clay `#a5543a` (5.34), plum `#6d4c74` (7.15), slate `#6b7280` (4.83). Dark, on `#1f1d19`: `#8fb0de` 7.56, `#d9a94a` 7.79, `#94b98d` 7.68, `#e08f73` 6.69, `#b89bc0` 6.80, `#a3a9b4` 7.12. All are ≥ 3:1 for marks.
**Sequential:** ink-blue ramp `#e8eef6 → #b9c9de → #7f99bb → #4d6c96 → #2f4f7a`. **Default chart colour is ink**, and categories appear only when comparing.

### Type
- **Geist** (UI, 400/500/600) · **Newsreader** (Google Fonts, variable optical size; report body and page titles) · **Geist Mono** (IDs, counts, shortcuts).
- Scale (px / line-height): caption 12/16 · small 13/20 · body 14/21 · lead 16/24 · panel title 20/28 · page title 28/34 Newsreader 500 · **report body 17/28 Newsreader 400** · report H2 22/30 Newsreader 600 · report H3 17/26 Geist 600.
- Small caps (`font-variant-caps: all-small-caps`, letter-spacing 0.04em) for type labels and lane names instead of mono uppercase.

### Space and density
4 px base; scale 4, 8, 12, 16, 20, 24, 32, 44, 56, 72 (same as 03b). Rows 36 px comfortable / 32 px compact. Reading column 680 px.

### Shape and depth
Radius 4 (badges, keys) · 6 (buttons, inputs) · 8 (cards) · 10 (floating bars) · 12 (dialogs); nested radii step down. 1 px hairlines everywhere; **no shadows on cards**. One shadow for floating things: `0 1px 0 rgba(29,27,23,.04), 0 10px 30px rgba(29,27,23,.07)`. Dark mode uses borders only.

### Card and canvas
- **Canvas:** plain `bg.canvas`, no dot grid (paper doesn't have dots). Lanes are separated by space only. A sticky lane strip at the top shows names in small caps (12 px, muted) with the count in Geist Mono.
- **Node card (280 px):** white, 1 px hairline, 8 px radius, 12/14 px padding. Row 1: small-caps type label (muted) + freshness label at the right. Row 2: title 14/600 ink, max 2 lines. Row 3: one status line 12 muted, or the strength tag. Done = small ok tick at the top-right.
- **Selected:** ink 1.5 px border + 3 px `bg.canvas` halo. **Dimmed (trace mode):** 35% opacity.
- **Connectors:** **solid** 1.5 px `line.wire`, smooth bezier, small hollow circle at the receiving end. AI-suggested, not yet accepted links are **dashed 4/4**. Traced path = ink 1.75 px.

### Data and report treatment
- **Strength tag:** pastel pill + word (as now) **plus a three-dot glyph** before the word: High `●●●`, Med `●●○`, Low `●○○`, drawn in the tag's text colour. That gives a second channel besides colour (after [GitLab](https://mobbin.com/screens/83a4d831-a8b2-4240-b322-02aec38ec666)).
- **Tables:** horizontal hairlines only; header in small caps 12 px muted; numbers right-aligned with tabular figures.
- **Citations:** superscript numerals in accent ink-blue (`¹²`), 0.75 em, with a hover/focus card showing source title, type, date and the quoted line. The reference list is numbered with hanging indent, in Newsreader 15/24.
- **Audit findings:** Spellbook's shape ([ref](https://mobbin.com/screens/8778b459-51f4-416a-9642-ab1a1979de51)): Priority · Finding · *Why it matters* (cited) · Suggested change, under a summary line in words ("7 findings: 2 high, 4 medium, 1 low").
- **Charts:** ink lines, dashed reference line, direct labels, no legends where avoidable (Midday).

### Motion personality: "turning a page"
Barely there; fades and short rises. Tokens: `fast 120 ms` · `base 200 ms` · `slow 300 ms` · `ease-out cubic-bezier(0.23, 1, 0.32, 1)` · `ease-in-out cubic-bezier(0.77, 0, 0.175, 1)` · press `scale(0.98)`.
Signature micro-interactions:
1. **Citation preview**: hover/focus a reference number → card fades in with a 4 px rise, 150 ms ease-out, after a 300 ms hover delay (none on keyboard focus).
2. **Trace the evidence**: selecting a card dims off-path cards to 35% and turns path lines ink, 200 ms ease.
3. **Card arrival**: fade + 6 px rise, 200 ms, 40 ms stagger (max 5).
4. **Panel open**: 384 px panel slides 12 px + fades, 240 ms `cubic-bezier(0.32, 0.72, 0, 1)`.
5. **Delete with Undo**: hairline toast bottom-left, 10 s, fade only.

Reduced motion: fades only, 120 ms.

### How it extends to client brands
Most of a client theme comes from a few swaps: the accent (ink-blue → client colour, kept at ≥ 4.5:1), the reading serif (Newsreader → client's serif or a sans), the paper tint, and the logo. Under decision DS2, the meaning colours (ok/warn/bad/info, strength), radius, shadow style, density, motion preset and chart palette are themeable too. Their *roles* and the contrast checks stay fixed. What stays the same in every A-based theme is the structure: the strength glyph, "colour is never the only signal", the 4 px unit and the motion rules.

### What goes in the core vs the Fluently theme
- **Core (brand-neutral, shared with every future theme):** token *roles* named by job (`bg.page`, `bg.canvas`, `text.muted`, `border.field`, `line.connector`, `action`, `accent.citation`, `status.ok/warn/bad/info`, `evidence.high/med/low`); the 4 px spacing scale; type-size roles (`caption … page-title`, `reading-body`); component anatomy and variants (node card, strength tag *with glyph*, citation marker + hover card, findings table, toast, side panel); density presets `comfortable` (36 px rows) / `compact` (32 px); motion presets `calm` (this direction's values) / `expressive`; the rules ("colour is never the only signal", "one filled action per view", "dashed connector = AI-suggested").
- **Fluently theme (values):** the warm stone neutrals and status pastels above, ink-blue citation accent, black action, Geist + Newsreader + Geist Mono, radius 4/6/8/10/12, hairline-and-float shadow style, Phosphor icons, `calm` motion, `comfortable` density, the printer's-inks chart palette.

### Difference from current 03b
Small. **This is the direction that refines the current calm, warm-monochrome 03b look**; B and C are genuine alternatives. Warmer paper; small caps replace mono uppercase for labels; a serif for the report and page titles; ink-blue accent for citations; solid (not dashed) connectors, with dashed now meaning "AI-suggested"; a strength glyph; a 3:1 field border.

---

## Direction B: "Instrument"

**Idea in one line:** a precise analysis instrument. Cool neutrals, monospace labels, a dot-grid canvas, one signal-blue, and every number aligned.

**Suits:** power users who live on the canvas all day; heavy keyboard use; teams who value speed and density over warmth; a strong dark mode (good for long canvas sessions).
**Risk:** reads as "developer tool" and may feel cold for comms strategists and their clients; the report may feel like a log rather than an argument. Mono labels everywhere can tire the eye.

**Mood and references:** [Linear issues](https://mobbin.com/screens/671d22cf-69d7-4289-886c-f4e2f288f058), [Vercel projects](https://mobbin.com/screens/30873bc7-37f0-4f12-b39c-1677236246e0), [FLORA canvas](https://mobbin.com/screens/88b80147-798e-4de7-819d-b40021e3160e), [WRITER blueprint](https://mobbin.com/screens/afef9286-7030-4b12-8b5f-bb2d52831bd7), [Emergent steps](https://mobbin.com/screens/dff53201-0975-445f-b0e1-75aa0353d9ba), [Supabase advisors](https://mobbin.com/screens/e3ac7f2c-bdd0-42a4-ac13-76fb893fd06d), [GitLab severity](https://mobbin.com/screens/83a4d831-a8b2-4240-b322-02aec38ec666), [PlanetScale sign-in](https://mobbin.com/flows/e86e6344-9be7-433c-8879-6796cdc1a097).

### Colour
Cool zinc neutrals. **Signal-blue** is both the main button and the accent (selection, focus, running). Status colours are more saturated than A, but used as text and marks, not big fills.

| Purpose token | Light | Dark | Check (light / dark) |
|---|---|---|---|
| bg.page | `#ffffff` | `#0b0b0c` | ink on it 19.8 / 16.8 |
| bg.canvas | `#f7f7f8` (+ dots `#d4d4d8`, 16 px) | `#0f0f11` (+ dots `#26262a`) | muted 5.90 / 7.13 |
| bg.surface | `#ffffff` | `#141416` | muted 6.32 / 6.85 |
| border.hairline | `#e4e4e7` | `#26262a` | decorative |
| border.strong | `#d4d4d8` | `#34343a` | decorative (1.48 / 1.49) |
| border.field | `#8a8a93` | `#6b6b75` | 3.42 / 3.49 ✓ |
| line.wire | `#85858e` | `#71717b` | on canvas 3.42 / 3.97 ✓ |
| text.default | `#0a0a0b` | `#ededef` | 19.8 / 16.8 |
| text.muted | `#5f5f68` | `#9d9da7` | 6.32 / 7.32 |
| action / on-action (= accent) | `#2448c8` / `#ffffff` | `#7d98ff` / `#0b0b0c` | 7.40 / 7.31 |
| accent.bg | `#ebefff` | `#18203d` | accent on it 6.46 / 6.62 |
| ok / ok.bg | `#17724a` / `#e8f6ee` | `#4cc38a` / `#0f2a1d` | 5.32 / 6.92 |
| warn / warn.bg | `#9a4d00` / `#fff2e0` | `#f0a54a` / `#2d1d08` | 5.54 / 7.89 |
| bad / bad.bg | `#c01d35` / `#fdebed` | `#ff7a85` / `#3a1418` | 5.27 / 6.48 |

**Data-viz palette (Okabe–Ito, darkened for light mode so every mark is ≥ 3:1 on white).** Light: `#0072b2` 5.19 · `#c26a00` 3.92 · `#00876a` 4.49 · `#b4528c` 4.64 · `#6b5bd2` 5.18 · `#c4421a` 5.07. Dark (on `#141416`): `#56b4e9` 7.97 · `#f0b840` 10.2 · `#33c49a` 8.33 · `#e19bc4` 8.49 · `#9fd3f5` 11.5 · `#f28a4b` 7.46. (The original Okabe–Ito orange `#e69f00` and sky `#56b4e9` measure only 2.25 and 2.31 on white, so they're used in dark mode only.)
**Sequential:** single blue ramp `#ebefff → #b8c6fb → #7d98ff → #4a6be6 → #2448c8`. **Diverging:** `#c4421a … #f4f4f5 … #0072b2`.

### Type
- **IBM Plex Sans** (UI and report; 400/500/600) · **IBM Plex Mono** (labels, IDs, lane names, numbers in tables, steps). Both free (OFL) on Google Fonts, and engineered together.
- Scale: mono label 11/16 uppercase +0.06em · caption 12/16 · small 13/18 · body 14/20 · lead 16/22 · panel title 18/24 · page title 24/30 (600, −0.01em) · report body 15/24 · report H2 20/28.
- `tabular-nums` on everything numeric by default.

### Space and density
4 px base; scale 2, 4, 6, 8, 12, 16, 20, 24, 32, 48. Rows **32 px** default / **28 px** compact. Panel padding 16. Reading column 720 px. Density is the point here.

### Shape and depth
Radius 2 (badges) · 4 (buttons, inputs, cards) · 6 (floating bars, dialogs). Borders carry everything; **no shadows in light mode** except menus: `0 0 0 1px #e4e4e7, 0 8px 24px rgba(10,10,11,.08)`. Dark mode: surfaces step lighter by ~3% L per level.

### Card and canvas
- **Canvas:** 16 px dot grid; cards snap to 8 px. Lanes are separated by 1 px vertical rules. Lane header in mono: `02  EVIDENCE · 12` (index, name, count), with + on hover.
- **Node card (264 px):** 4 px radius, 1 px hairline. Header row (28 px): mono type label + short ID (`EVD-07`) left, status glyph right, all on a hairline-separated band. Body: title 13/600, then one mono meta line ("3 sources · updated 2h"). Strength shown as a **3-bar meter** (see below) in the header.
- **Selected:** 1.5 px accent border + 3 px accent.bg halo. **Running:** accent dashed border with flowing dashes. **Dimmed:** 30%.
- **Connectors:** **orthogonal step edges** (right angles with 6 px rounded corners), 1 px `line.wire`, small arrowhead. AI-suggested = dashed 3/3. Trace path = accent 1.5 px.
- Controls: one bar bottom-left (zoom %, fit, minimap toggle) like [WRITER](https://mobbin.com/screens/afef9286-7030-4b12-8b5f-bb2d52831bd7). Keyboard-first: every action listed in a ⌘K menu.

### Data and report treatment
- **Strength meter:** three 4 × 10 px bars + mono word (`▮▮▮ HIGH`, `▮▮▯ MED`, `▮▯▯ LOW`). Filled bars in `text.default`. Colour appears **only on Low** (warn) to flag weakness. *This changes the requirement that High is green and Med amber (AC12.12); it would need the owner's sign-off and an update to the requirements file (02).*
- **Tables:** 32 px rows, sticky header, mono for IDs and numbers, vertical hairlines allowed, column sort indicators; footer row with counts (after [Attio](https://mobbin.com/screens/bf242a4f-6a4e-456f-8653-23bc7aa8dd2a)).
- **Citations:** bracketed mono chips `[3]` in accent; a right-hand provenance rail lists steps, counts and timing ([Elicit](https://mobbin.com/screens/232b3136-ccbb-42e7-a45c-412ea436f330)).
- **Audit findings:** tabs **High / Medium / Low** with counts (after [Supabase](https://mobbin.com/screens/e3ac7f2c-bdd0-42a4-ac13-76fb893fd06d)), each row: severity glyph, finding, principle ID in mono, evidence count.
- **Run progress:** step list in mono with timer on the current step ([Emergent](https://mobbin.com/screens/dff53201-0975-445f-b0e1-75aa0353d9ba)).

### Motion personality: "snap and settle"
Fast and functional; nothing decorative. Tokens: `instant 0 ms` (keyboard actions, ⌘K) · `fast 100 ms` · `base 160 ms` · `slow 240 ms` · `ease-out cubic-bezier(0.23, 1, 0.32, 1)` · `ease-in-out cubic-bezier(0.77, 0, 0.175, 1)` · press `scale(0.97)`, 120 ms.
Signature micro-interactions:
1. **Running edge**: dashes flow toward the card being worked on (linear, 0.8 s loop). Static under reduced motion.
2. **Step tick**: current step row tint moves to the next row, 160 ms ease-in-out; spinner → check swap 100 ms.
3. **Zoom to fit / focus card**: viewport eases 240 ms ease-in-out (the only canvas camera move, and only when asked).
4. **Selection**: ring appears in 100 ms, no scale.
5. **Command menu**: opens with **no animation** (high frequency, keyboard).

### How it extends to client brands
The natural knob is the accent (one hue, with the whole ramp regenerated from it, Linear-style), plus light/dark default and logo. DS2 allows more (meaning colours, fonts, radius), but the look depends on cool neutrals, mono labels and density, so changing those turns it into a different direction. The most "tool-like" and least brand-flexible of the three. It suits client *internal tools*, less so client-facing pieces.

### What goes in the core vs the Fluently theme
- **Core:** the same job-named roles as A, plus `id.label` (mono) and `meter.strength` as a component with a `bars` variant; a `compact` density preset (32 / 28 px rows) as the default; a `calm-fast` motion preset (0/100/160/240); orthogonal-connector and dot-grid as canvas variants; the provenance rail and step-list components.
- **Fluently theme (values):** zinc neutrals, signal-blue action and accent, Okabe–Ito-derived chart palette, IBM Plex Sans/Mono, radius 2/4/6, borders-only depth.
- **Watch-out:** because the core here is shaped around density and mono labels, a warm or editorial client theme would fight it. The core leaks this direction's character more than A's does.

### Difference from current 03b
Large (an alternative, not a refinement). Cool instead of warm greys; blue main button instead of black; Plex instead of Geist; dot grid; orthogonal solid connectors; ID-led cards; strength as a meter (changes AC12.12); faster motion; density up one step.

---

## Direction C: "Field Notes"

**Idea in one line:** the behavioural-science lab notebook. Warm cream, clay and sage, each stage of the tree with its own colour, gentle springs. It looks like the thinking it supports.

**Suits:** a behavioural design agency that wants its tool to *express* its method. Workshops and client screen-shares. Making the Opportunity Solution Tree's stages legible at a glance (objective → evidence → theme → opportunity).
**Risk:** colour does a lot of work, so it's harder to keep status colours distinct from stage colours. It needs strict rules and testing for colour blindness. More "personality" means more to keep consistent, and it could feel playful next to serious audit findings.

**Mood and references:** [Steep warm metric cards](https://mobbin.com/screens/828a7d9d-423f-4e30-8022-7428687779f0), [Magnific stage frames](https://mobbin.com/screens/1d306c49-e3a7-4dfc-b456-71ae8722de66), [Slack Lists tinted columns](https://mobbin.com/screens/fd9a81ad-6a72-4916-8eed-5092bd02ad17), [Dovetail evidence cards](https://mobbin.com/screens/0cdf12f8-8b0a-4d5c-8beb-aaa877029afa), [AirOps run checklist](https://mobbin.com/screens/0a9b3407-3578-4f6b-b18b-b6d9ae306fc4), [Attio product-shape illustration](https://mobbin.com/screens/314e2a2a-3588-4858-bdb1-47fa2b2652ca), [Basecamp warm sign-in](https://mobbin.com/flows/9fc01538-38a9-44ee-a047-607a9488a369), [Todoist warm empty state](https://mobbin.com/screens/fc60338b-3c2f-4081-8a92-18de8e754cc1).

### Colour
Cream base; **clay** is the action/accent colour; **stage hues** are a dedicated family used only for lanes and card rules, never for status.

| Purpose token | Light | Dark | Check (light / dark) |
|---|---|---|---|
| bg.page | `#fbf6ee` | `#1a1612` | ink 14.7 / 15.2 |
| bg.canvas | `#f4ede1` | `#1f1b17` | muted 5.48 / 7.10 |
| bg.surface | `#fffdf9` | `#24201b` | muted 6.27 / 6.72 |
| border.hairline | `#eadfcd` | `#3a332b` | decorative |
| border.strong | `#dccdb4` | `#4b4238` | decorative (1.54 / 1.65) |
| border.field | `#958670` | `#7d6f5d` | 3.49 / 3.32 ✓ |
| line.wire | `#8a7860` | `#958671` | on canvas 3.66 / 4.83 ✓ |
| text.default | `#2a2118` | `#f3ebdf` | 14.7 / 15.2 |
| text.muted | `#6b5d4c` | `#b3a593` | 5.92 / 7.47 |
| action / on-action (clay) | `#a9481f` / `#ffffff` | `#e8885c` / `#1a1612` | 5.78 / 6.94 |
| accent.bg | `#f7e4d9` | `#3a2117` | clay on it 4.69 / 6.39 |
| ok / ok.bg | `#3d6b40` / `#e5efdf` | `#9fcf98` / `#1f2c1d` | 5.26 / 8.25 |
| warn / warn.bg | `#8a5800` / `#f8ebcc` | `#e8bf6a` / `#332611` | 5.10 / 8.48 |
| bad / bad.bg | `#a3352a` / `#f8e1db` | `#f0a092` / `#3d1f1a` | 5.41 / 7.20 |
| info / info.bg | `#365d84` / `#e3ecf5` | `#9cc0e6` / `#17263a` | 5.75 / 8.07 |

**Stage hues (lane tint / card rule, light):** Objectives clay `#f3e6dc` / `#a9481f` · Evidence sage `#e7eddf` / `#4f6b4a` (5.52 on paper) · Themes ochre `#f4ead2` / `#a86f0f` (4.18) · Opportunities indigo `#e6e4f0` / `#5b4f8f` · Recommendations slate `#e6eaee` / `#4b5a68`. Rules are 3 px wide, so they need ≥ 3:1, and all pass.
**Data-viz palette:** clay `#a9481f` 5.69 · sage `#4f6b4a` 5.85 · ochre `#a86f0f` 4.18 · river `#365d84` 6.76 · heather `#7a5a8c` 5.63 · stone `#8a7860` 4.19 (on `#fffdf9`). Dark: `#ec9469` 6.94 · `#a9c3a2` 8.49 · `#e1b25a` 8.26 · `#9cc0e6` 8.55 · `#c7a6d6` 7.59 · `#bfae95` 7.48.
**Rule:** stage hues and data-viz hues may share a family, but **status colours (ok/warn/bad) never appear as stage or category colours**.

### Type
- **Bricolage Grotesque** (display: page titles, lane names, report headings; 600, optical size on) · **Hanken Grotesk** (UI and report body; 400/500/600) · **JetBrains Mono** (IDs, counts). All on Google Fonts.
- Scale: caption 12/16 · small 13.5/20 · body 14.5/22 · lead 17/26 · panel title 20/26 Bricolage · page title 32/36 Bricolage (−0.02em) · report body 16/27 Hanken · report H2 24/30 Bricolage.

### Space and density
4 px base; scale 4, 8, 12, 16, 20, 24, 32, 40, 56, 80. Rows 40 px comfortable / 34 px compact. Slightly roomier than A, to leave room for colour.

### Shape and depth
Radius 6 (badges) · 8 (buttons, inputs) · 12 (cards) · 16 (floating bars, dialogs) · full for status pills. Hairline borders plus a **soft, warm shadow on cards**: `0 1px 2px rgba(42,33,24,.06), 0 4px 12px rgba(42,33,24,.04)`. Floating: `0 12px 32px rgba(42,33,24,.10)`. Dark mode uses borders + lighter surfaces.

### Card and canvas
- **Canvas:** `bg.canvas`; each lane is a softly tinted vertical band in its stage hue (8% tint), with rounded 16 px top corners. Lane header: Bricolage 15/600 stage name + one plain line of what the stage is for ("What we know, and how sure we are") + count.
- **Node card (288 px):** surface, 12 px radius, soft shadow, **3 px left rule in the stage hue**. Row 1: icon in a 28 px rounded tile tinted with the stage hue + type label. Row 2: title 14.5/600. Row 3: status line or strength meter.
- **Selected:** 2 px clay border + 4 px accent.bg halo. **Dimmed:** 35%.
- **Connectors:** smooth bezier 1.75 px `line.wire`, rounded caps, small filled dot at the receiving end. Traced path: lines take the **source card's stage hue** at 2 px, so you can see the chain run from objective to opportunity. AI-suggested = dotted 1/4.

### Data and report treatment
- **Strength meter:** a rounded pill split into three segments, filled to the level, in **green (High), amber (Med), clay-red (Low)**, followed by the word. This keeps AC12.12's colours and adds a fill-level channel. The segments fill left to right on first reveal.
- **Evidence quote cards** under claims in the report (after [Dovetail](https://mobbin.com/screens/0cdf12f8-8b0a-4d5c-8beb-aaa877029afa)): sage left rule, quote, source, date.
- **Citations:** small rounded number chips in sage tint (`(3)`), with a hover card.
- **"Why it matters"** callouts tinted in accent.bg, naming the toolkit principle.
- **Tables:** 40 px rows, horizontal hairlines, small-caps headers; stage dot before each row.
- **Empty states:** line illustrations made from Fluently's own primitives (cards, connectors, lanes), in stage hues ([Attio](https://mobbin.com/screens/314e2a2a-3588-4858-bdb1-47fa2b2652ca)).

### Motion personality: "settle into place"
Warm but quick; gentle springs only for physical things (cards, drags). Tokens: `fast 140 ms` · `base 220 ms` · `slow 360 ms` · `ease-out cubic-bezier(0.23, 1, 0.32, 1)` · `spring {duration: 0.45 s, bounce: 0.15}` (cards, drag-drop only) · press `scale(0.97)`.
Signature micro-interactions:
1. **Card settles**: a new card fades in and rises 8 px with a 0.15-bounce spring; 50 ms stagger (max 5).
2. **Connection draws**: when a person links two cards, the line draws from source to target (stroke-dashoffset, 360 ms ease-out). Rare, so it can carry a little delight.
3. **Stage complete**: the lane tint deepens briefly (220 ms) and the lane header tick draws in (stroke, 220 ms).
4. **Strength reveal**: meter segments fill with a 60 ms stagger the first time a theme is shown, never on re-render.
5. **Drag and drop**: card lifts (scale 1.02, shadow up), valid lanes tint, and it drops with a spring.

Reduced motion: fades and colour only; no draw-on, no spring.

### How it extends to client brands
Themeable: action/accent hue, display font, the stage-hue family (a client can map their own method's stages to their palette), radius step, illustrations, and (per DS2) the meaning colours, as long as the contrast checks pass. Fixed in every C-based theme: the "stage colour ≠ status colour" rule (which a build check should test, because client palettes make collisions likely), the 4 px unit and the motion rules. This is the most brandable direction, which also makes it the most work to keep consistent.

### What goes in the core vs the Fluently theme
- **Core:** job-named roles as in A, plus a **`stage.1…stage.6` role family** (lane tint + rule), kept separate from `status.*`, with a build check that no stage value is too close to a status value; `meter.strength` with a `segments` variant; the evidence-quote-card and why-it-matters callout components; the `expressive` motion preset (springs allowed for drag and card arrival only); `comfortable` density (40 / 34 px rows).
- **Fluently theme (values):** cream neutrals, clay action, sage/ochre/indigo/slate stage hues, earthy chart palette, Bricolage + Hanken + JetBrains Mono, radius 6/8/12/16, soft warm shadows, illustrations drawn from Fluently's own shapes.

### Difference from current 03b
Large (an alternative, not a refinement). Cream instead of near-white; clay main button instead of black; colour-coded lanes (03b keeps lanes neutral); larger radii and soft card shadows (03b: shadow only on floating things); new fonts; spring motion (03b: "No springs").

---

## Side-by-side

| | A · Paper & Ink | B · Instrument | C · Field Notes |
|---|---|---|---|
| One-liner | Interactive research document | Precise analysis instrument | Behavioural-science lab notebook |
| Base / accent | Warm stone · black action · ink-blue citations | Cool zinc · signal-blue action | Cream · clay action · stage hues |
| Fonts | Geist + Newsreader + Geist Mono | IBM Plex Sans + Plex Mono | Bricolage Grotesque + Hanken Grotesk + JetBrains Mono |
| Body size / row height | 14 px / 36 (32) | 14 px / 32 (28) | 14.5 px / 40 (34) |
| Radius (card) | 8 | 4 | 12 |
| Depth | Hairlines; shadow only when floating | Borders only | Hairline + soft warm shadow |
| Canvas | Plain paper, space-separated lanes | Dot grid, ruled lanes, mono headers | Tinted lane bands per stage |
| Connectors | Solid bezier; dashed = AI-suggested | Orthogonal + arrowhead | Bezier; trace takes stage hue |
| Strength | Pastel pill + word + ●●○ glyph | 3-bar meter + mono word, colour only on Low | Segmented pill, green/amber/red + word |
| Citations | Superscript numerals + hover card | `[3]` mono chips + provenance rail | Rounded chips + evidence quote cards |
| Motion | "Turning a page": 120/200/300, no springs | "Snap and settle": 0/100/160/240 | "Settle into place": 140/220/360 + gentle spring |
| Dark mode | Good | Excellent (designed dark-first) | Good, but needs stage-hue care |
| Fit with 03b | Evolution (low rework) | Replacement (high) | Replacement (high) |
| Requirement changes | None | AC12.12 (strength colours) | None (adds stage colours) |
| Client theming | 4 swaps; calm neutral base | Accent only; tool-like | Rich; most brandable, most to govern |
| Biggest risk | Too quiet on the canvas | Cold for comms people and clients | Colour overload; status vs stage confusion |

## Recommendation

**Use Direction A, "Paper & Ink", as the base, and borrow two specific things from the others.**

Why A:
1. **It fits the product's promise.** Fluently's value is that every output is *traced to evidence*. A direction that looks like a well-cited research document reinforces that promise every time a strategist or client sees it. The report, the most shareable surface, gets the most benefit.
2. **It's an evolution of the agreed 03b look**, so the built screens keep working. Most changes are token values (warmer paper, accent, field border) plus one font for reading.
3. **It's the best neutral base for client systems.** A calm system with a small number of themeable raw values (accent, serif, paper tint) is easiest to reskin for a client without breaking accessibility or data-viz rules.
4. **It already passes contrast** for every text pair (lowest: warn on warn.bg 4.98:1) and fixes the input-border gap.

Borrow from B: **the run-progress pattern and density switch**. Use B's step list (elapsed + estimate, current step marked, mono counts) for research runs, and offer a 32 px compact row option for findings tables. Both come straight from the strongest references ([Elicit](https://mobbin.com/screens/232b3136-ccbb-42e7-a45c-412ea436f330), [Linear](https://mobbin.com/screens/671d22cf-69d7-4289-886c-f4e2f288f058)).

Borrow from C: **stage hue as an optional, themeable token**. Use a 3 px left rule on cards only, not tinted lanes. That gives the tree's stages a quiet colour cue (useful in workshops) without colour overload, and it gives client themes a place to express their method.

If the owner's own taste pulls toward more warmth and personality, C is the alternative. B is best kept as a reference for the canvas's power-user details, not as the whole look.

## Open questions for the owner

1. **Serif for reading**: are you happy with a serif (Newsreader) for the Audit Report and page titles, or do you want one sans family throughout?
2. **Black or colour for the main button**: 03b says black. Keep it (A), or let the accent take over (B and C)?
3. **Strength indicator**: keep green/amber/red pills (AC12.12) and add a glyph or meter, or move to colour-only-for-Low (B)? The second needs a change to the requirements file (02).
4. **Connectors**: should *solid* mean "accepted" and *dashed* mean "AI-suggested", replacing 03b's all-dashed lines (T9)?
5. **Stage colours**: do you want each tree stage to have its own colour, and if so, as a thin rule only or as tinted lanes?
6. **Springs**: 03b says "No springs". Allow a gentle spring for drag-and-drop only?
7. **Dark mode priority**: equal to light, or light-first with dark as a later release?
8. **44 px targets vs dense rows**: DS2 locks 44 px targets, but every direction (and Linear, Attio, Notion) uses 28–40 px rows on desktop. Options: (a) keep 44 px as the minimum for *touch* and use WCAG 2.2's 24 px minimum ([2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)) for pointer-only desktop rows, or (b) make each whole row the target and keep row height ≥ 44 px in `comfortable`, allowing smaller rows only in `compact`. Which do you want?
9. **Stage colours in the core**: should the core include a `stage.*` role family (useful for any method with ordered stages), or keep it Fluently-only?
