# 00: What informs a design system

*A primer for a designer who is learning. Plain words first, the technical term in brackets after. Written 2026-11-30 for Fluently, but meant to be reused as the base for client systems.*

---

## 1. Why design systems exist

A design system is a shared set of decisions, parts and rules that lets many people (and now many AI agents) make screens that feel like one product, without re-deciding the same things every time.

It exists for three reasons:

1. **Consistency**: the same thing looks and behaves the same everywhere, so people learn it once. That lowers effort, which is good behavioural design in its own right.
2. **Speed**: designers and developers pick a ready, tested part instead of drawing a new one.
3. **Quality that holds**: accessibility, motion and wording rules get checked once, inside the part, instead of on every screen.

Brad Frost's framing is still the most useful: a system is "a collection of reusable components, guided by clear standards" ([Atomic Design, ch. 1](https://atomicdesign.bradfrost.com/chapter-1/)). Nathan Curtis adds that a system is a *product that serves products*. It needs owners, a roadmap and releases, not just a Figma file ([EightShapes on team models](https://medium.com/eightshapes-llc/team-models-for-scaling-a-design-system-2cf9d03be6a0)).

## 2. The three layers: foundations, components, patterns

| Layer | Plain meaning | Fluently example |
|---|---|---|
| **Foundations** (design language) | The raw decisions: colour, type, space, shape, depth, motion, icons, voice | "Ink on warm paper; one black main button" |
| **Components** (UI kit) | Reusable parts built from foundations, each with variants and states | Button, Status badge, Tree card, Side panel |
| **Patterns** (recipes) | How components combine to solve a recurring job | "Show a run in progress", "Delete with Undo", "Cite a source" |

Atomic Design gives you a vocabulary for the middle layer: small parts (atoms, e.g. a badge) combine into groups (molecules, e.g. a card header), then into sections (organisms, e.g. a lane of cards), then templates and pages ([Atomic Design, ch. 2](https://atomicdesign.bradfrost.com/chapter-2/)). You don't have to use the words. The idea that matters is *compose upward and don't skip levels*.

## 3. Named design decisions (design tokens) and their tiers

A design token is a named decision stored once and used everywhere: `color.text.muted = #6f6e6a`. Change the value and every place that uses the name updates. Tokens are what let one system serve Figma, code and AI agents from a single source.

Most mature systems use **three tiers** ([Material 3 tokens](https://m3.material.io/foundations/design-tokens/overview), [Atlassian tokens](https://atlassian.design/foundations/tokens/design-tokens), [Nathan Curtis, "Naming Tokens in Design Systems"](https://medium.com/eightshapes-llc/naming-tokens-in-design-systems-9e86c7444676)):

| Tier | Plain meaning | Tiny example |
|---|---|---|
| **Raw values** (primitive / reference / global tokens) | The whole paint box, named by what it *is* | `stone.50 = #fbfbfa`, `stone.600 = #6f6e6a`, `space.4 = 16px` |
| **Purpose names** (semantic / system / alias tokens) | What a value is *for*; points to a raw value | `color.bg.page → stone.50`, `color.text.muted → stone.600` |
| **Part-specific names** (component tokens) | One component's decisions; points to a purpose name | `card.border.selected → color.border.focus` |

Rules of thumb:

- Screens and components use **purpose names only**, never raw values. That's what makes light/dark mode and client themes possible: you swap what the purpose names point to.
- Add part-specific tokens sparingly, only where a component genuinely needs its own knob (e.g. `node-card.width = 280px`).
- Fluently today has one flat tier (`--ink`, `--muted`, `--ok-bg` in `app/globals.css`). These are good purpose names, but there's no raw tier underneath, so a client theme would have to rewrite them all.

## 4. Colour

**Contrast (WCAG).** The legal and practical floor is the Web Content Accessibility Guidelines (WCAG 2.2):

- Body text needs **4.5:1** against its background, and large text (≥ 24 px, or ≥ 18.66 px bold) needs **3:1** ([1.4.3 Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)).
- Meaningful non-text marks need **3:1**: input borders, focus rings, chart lines, the connecting lines on the canvas ([1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)).
- Never use colour as the only signal; pair it with a word, icon or shape ([1.4.1 Use of Colour](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)). Fluently already does this ("High" is always written).

**Build palettes as scales, not single swatches.** Radix Colors gives each hue 12 steps with fixed jobs: 1–2 backgrounds, 3–5 component fills, 6–8 borders, 9–10 solid fills, 11–12 text ([Radix: understanding the scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)). Once you know step 11 is always readable text, nobody has to check contrast by hand again.

**Palettes for data visualisation** are a separate job:

- *Categorical* (different things): 5–8 hues of similar visual weight, each ≥ 3:1 against the chart background. Check them for colour-blind safety. The Okabe–Ito set is a well-tested starting point ([Carbon data-viz palettes](https://carbondesignsystem.com/data-visualization/color-palettes/) explain the same ideas).
- *Sequential* (low → high): one hue from light to dark.
- *Diverging* (below/above a midpoint): two hues meeting at a neutral.
- *Status* (good/caution/bad): reserved. Don't reuse status colours for categories.

**Light and dark.** Dark mode isn't "invert the colours". Surfaces get *lighter* as they rise (instead of using shadows), saturated colours are softened, and text drops from pure white to ~90% so it doesn't glare. Material and Atlassian define light and dark as two *modes* of the same purpose names. That's also how Figma variables work.

## 5. Type: scales and rhythm

- **A type scale** is a short, fixed set of sizes, often spaced by a ratio (e.g. 1.125 or 1.2). Dense tools use a small ratio, because the sizes that matter are 12–16 px. Fluently's 12 / 13.5 / 14 / 16 / 19 / 30 is a typical product scale.
- **Pair every size with a line-height** (the *leading*): ~1.5 for reading text, ~1.3 for UI labels, ~1.1–1.2 for big titles. Express sizes and line-heights as tokens together.
- **Line length** for reading: 60–80 characters. Fluently's 680 px report column hits that at 16 px.
- **Rhythm** means vertical spacing derives from the same base unit as line-heights (usually 4 px). Things line up without effort.
- **Figures**: use *tabular numbers* (`font-variant-numeric: tabular-nums`) in tables and counts so columns line up.
- **Font roles**: one family for interface, optionally a second for long reading (a serif) and a monospace for IDs and code. More than three is noise.

## 6. Space and grids

- **Base unit**: most systems use 4 px with an 8 px rhythm. Atlassian's scale (`space.050` = 4 px … `space.1000` = 80 px) is a clear public example ([Atlassian spacing](https://atlassian.design/foundations/spacing)).
- **Proximity groups**: related things are closer together than unrelated ones. Fluently's 03b rule "space does the grouping, not boxes" is exactly this.
- **Grids** for a desktop tool are usually *fixed sidebars + one fluid area*, not a 12-column marketing grid. On a canvas, the grid is a *snap grid* (e.g. 8 px) that cards align to.

## 7. Shape and depth: radius, borders, elevation

- **Radius** signals character: 2–4 px reads precise and technical, 6–8 px reads neutral, 12 px+ reads friendly. Nested corners should step down (outer radius = inner radius + padding) so curves look parallel.
- **Borders** separate things in calm, dense UIs. Hairlines (1 px at low contrast) for structure; a stronger border only where it carries meaning (selected, focused, input).
- **Elevation** (shadow levels) says "this floats above". Keep it to 2–3 levels and use it only for things that genuinely float: menus, dialogs, the decision bar. In dark mode, rely on lighter surfaces and borders.

## 8. Density for data-heavy apps

Dense doesn't mean cramped. It means *more information per glance at the same clarity*.

- Offer **two densities at most** (e.g. "comfortable" 36 px rows, "compact" 28–32 px rows). Linear, Attio and Notion all sit around 32 px list rows.
- Reduce chrome before reducing type size. Remove boxes, keep hairlines, and right-align numbers.
- Use **progressive disclosure**: card shows one line, panel shows everything.
- Carbon calls the quiet working mode "productive" and saves "expressive" for rare, big moments ([Carbon motion](https://carbondesignsystem.com/elements/motion/overview/)). The same split works for density and colour.

## 9. Motion

### Principles common to the big systems
- Motion should explain **cause and effect**, keep people **oriented**, and give **feedback**. It shouldn't decorate. Material 3 defines easing and duration tokens for exactly these jobs ([M3 easing and duration](https://m3.material.io/styles/motion/easing-and-duration)).
- Nielsen Norman Group puts most UI transitions at **100–500 ms**. Below ~100 ms people don't notice, and above ~500 ms they feel slow ([NN/g, animation duration](https://www.nngroup.com/articles/animation-duration/)).

### Emil Kowalski's principles
Emil Kowalski is a design engineer (formerly Vercel and Linear), author of the Sonner toast and Vaul drawer libraries and the animations.dev course. His rules are the most practical public set for product UI. From his essays ([Great animations](https://emilkowal.ski/ui/great-animations), [7 practical animation tips](https://emilkowal.ski/ui/7-practical-animation-tips), [Building a toast component](https://emilkowal.ski/ui/building-a-toast-component)) and his published review standards ([emilkowalski/skills, STANDARDS.md](https://raw.githubusercontent.com/emilkowalski/skills/main/skills/review-animations/STANDARDS.md)):

1. **Animate by frequency.** Things used 100+ times a day (keyboard shortcuts, command menu) get *no* animation. Things used tens of times a day (hover, list navigation) get little or none. Occasional things (dialogs, drawers, toasts) get standard motion. Rare moments (onboarding, a finished run) can carry delight. Never animate keyboard-triggered actions.
2. **Ease-out is the default** for things entering or leaving; ease-in-out for things moving on screen; plain ease for hover and colour; linear only for constant motion (progress, marquee). **Never ease-in on UI**: it starts slowly, exactly when the person is watching.
3. **Use stronger custom curves** than the CSS defaults, e.g. `cubic-bezier(0.23, 1, 0.32, 1)` for ease-out, `cubic-bezier(0.77, 0, 0.175, 1)` for ease-in-out, `cubic-bezier(0.32, 0.72, 0, 1)` for drawers.
4. **Keep it short.** Button press 100–160 ms; tooltips 125–200 ms; dropdowns 150–250 ms; dialogs and drawers 200–500 ms; general UI under 300 ms. Stagger lists by 30–80 ms per item.
5. **Nothing appears from nothing.** Never scale from 0. Start at 0.9–0.97 with opacity 0. Popovers grow from their trigger (`transform-origin`); dialogs from centre.
6. **Press feedback:** `scale(0.97)` on press with a ~160 ms ease-out. Use 0.95–0.98.
7. **Make it interruptible.** Use CSS transitions, not keyframes, for things people trigger repeatedly, so a reversal continues from where it is. Springs suit drags and gestures; keep bounce at 0.1–0.3 and avoid it in most UI.
8. **Animate only `transform` and `opacity`** (plus `clip-path` for reveals) to stay smooth.
9. **Reduced motion means reduce, not remove.** Under `prefers-reduced-motion`, keep fades and colour changes and drop movement. Only apply hover effects on devices that really hover (`@media (hover: hover) and (pointer: fine)`).
10. **Debug in slow motion** (2–5× duration) to catch wrong origins and out-of-sync properties.

Fluently's current motion tokens (120 / 200 / 320 ms; `cubic-bezier(0.2, 0, 0, 1)`) already sit inside these ranges. The main change would be a stronger ease-out curve and press scale 0.97 instead of 0.98.

### Micro-interactions
A micro-interaction is one small loop: *trigger → rules → feedback → loops/modes* (Dan Saffer's model). Each should answer one question for the user: "did that work?", "what changed?", "where did it go?". Fluently's MI1–MI15 table in 03b is a good format. Keep it, and add a *frequency* column so Emil's first rule is applied deliberately.

## 10. Accessibility as a system property

Bake these into components so screens get them for free: visible focus ring (≥ 3:1, 2 px), keyboard paths for everything (canvas included), text alternatives for icons and charts, a minimum 24 × 24 px target ([WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html); Fluently has locked a stricter 44 px, see DS2), live-region announcements for background progress, and "disabled with a reason" instead of silent greyed-out buttons. Vercel's public [Web Interface Guidelines](https://vercel.com/design/guidelines) are a compact checklist of these craft details.

## 11. Naming conventions

Good token names read like a sentence from general to specific: **category · property · role · state**, e.g. `color.text.muted`, `color.border.focus`, `space.inset.card`, `motion.duration.fast`.

- Name by **purpose**, not appearance (`color.bg.danger`, not `color.red`), except in the raw tier.
- Use the **same words in Figma and code** (Figma variable `color/text/muted` ↔ CSS `--color-text-muted`).
- Keep component variant names the same everywhere: `variant=primary|secondary|quiet|danger`, `size=sm|md`, `state=default|hover|pressed|focus|disabled|loading`.

## 12. Looking after the system (governance and versioning)

- **Who decides**: one owner (you, for now), a short written process for proposing a change, and a log of decisions. Fluently already logs decisions in 04 and ideas in `specs/icebox.md`, which is the right habit.
- **Versioning**: use semantic versions (*major.minor.patch*). Breaking changes (renaming a token, removing a variant) are major, new things are minor, and fixes are patches. Keep a changelog.
- **Deprecate before deleting**: mark a token or variant as deprecated for one version, with its replacement.
- **Measure adoption**: count hard-coded values in code (a lint rule) and detached instances in Figma.

## 13. Keeping Figma and code in step

| Tool / standard | What it does |
|---|---|
| **Figma variables** | Figma's built-in tokens, with *collections* (Primitives, Semantic) and *modes* (Light, Dark, Client A) ([Figma guide to variables](https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma)) |
| **W3C design tokens format** (DTCG) | A shared JSON format for tokens; first stable version **2025.10**, published 28 Oct 2025 ([announcement](https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/), [spec](https://www.designtokens.org/tr/2025.10/)). Tokens look like `{ "$type": "color", "$value": "#1f2123", "$description": "…" }` |
| **Tokens Studio** | Figma plugin that edits tokens as DTCG-style JSON and syncs them to Git ([docs](https://docs.tokens.studio/)) |
| **Style Dictionary** | Turns one token JSON file into CSS variables, Tailwind theme, iOS, Android ([styledictionary.com](https://styledictionary.com/)) |
| **Code Connect** | Links each Figma component to its real code component, so Dev Mode (and Figma's MCP server) shows real code, not guesses ([Figma Code Connect](https://help.figma.com/hc/en-us/articles/23920389749655-Code-Connect)) |

The flow Fluently has chosen (decisions DS4–DS5 in `decisions.md`): **a DTCG token file in the repo is the master for values → a build step turns it into `globals.css` (with contrast checks) → the same values are synced to Figma variables via Claude → Figma is the source of truth for humans on how things look and are used → Code Connect maps components back.** Tokens Studio comes in later, once other people edit values. One source for values, one for usage.

## 14. What makes a system ready for AI agents

An agent can't "get the vibe" from a Figma page. It needs rules it can read and check:

1. **Machine-readable tokens** (DTCG JSON) with a `$description` on each purpose token saying when to use it.
2. **A component manifest** per component: name, purpose, props/variants, states, allowed children, accessibility notes, and *do / don't* rules, as JSON or front-matter. Storybook now ships component manifests and an MCP server so agents can query components directly ([Storybook AI docs](https://storybook.js.org/docs/ai/mcp/overview), [manifests](https://storybook.js.org/docs/ai/manifests)).
3. **Usage rules written as checks**, not prose: "only one primary button per view", "status colours never used for categories", "every strength tag includes the word".
4. **Pattern recipes** with an example composition in code.
5. **Wording rules** (voice, verbs, banned words), since agents write copy too.
6. **An entry file** for agents (`AGENTS.md` / `DESIGN.md`) that points to all of the above, plus a lint step that fails on hard-coded values.
7. **Code Connect / MCP** so agents in Figma and in code see the same component names.

Fluently already has the seeds: copy lives in `copy.ts`, contrast is tested in `tests/unit/tokens.test.ts`, and decisions are written down in 03b. The design system work is to turn those into structured files.

## 15. Further reading

- [Atomic Design: Brad Frost](https://atomicdesign.bradfrost.com/)
- [EightShapes / Nathan Curtis on tokens and systems](https://medium.com/eightshapes-llc)
- [Material 3 foundations](https://m3.material.io/foundations) · [IBM Carbon](https://carbondesignsystem.com/) · [Atlassian Design](https://atlassian.design/) · [Shopify Polaris](https://polaris-react.shopify.com/) · [Radix Colors](https://www.radix-ui.com/colors) · [Vercel Geist](https://vercel.com/geist/introduction)
- [Linear: how we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui) (LCH colour themes generated from three variables: base, accent, contrast)
- [Emil Kowalski's writing](https://emilkowal.ski/) and [Sonner](https://sonner.emilkowal.ski)

*Note: `emilkowal.ski` couldn't be fetched from this session's network, so the Kowalski rules above are taken from his own public repository of review standards (linked) and search summaries of his essays. The essay links are correct, but check exact wording there.*

---

## Glossary

| Plain words | Technical term | Meaning |
|---|---|---|
| Named design decision | Design token | A value stored under a name, used everywhere |
| Raw value / purpose name / part-specific name | Primitive / semantic / component token | The three tiers of tokens |
| Theme / mode | Mode (Figma), theme (code) | A set of values for the same names, e.g. Light, Dark, Client A |
| Colour readability ratio | Contrast ratio | Brightness difference between two colours, from 1:1 to 21:1 |
| Size steps | Type scale | The fixed set of text sizes |
| Line spacing | Line-height / leading | Vertical space per line of text |
| Same-width numbers | Tabular figures | Digits that line up in columns |
| Shadow level | Elevation | How far something appears to float |
| Speed curve | Easing | How motion speeds up and slows down |
| Small feedback moment | Micro-interaction | One trigger → feedback loop |
| Show detail only when asked | Progressive disclosure | Summaries first, detail on demand |
| Figma-to-code link | Code Connect | Maps a Figma component to its code |
| Shared token file format | DTCG format | W3C community JSON standard for tokens |
| Component description for machines | Component manifest | Structured metadata an agent can read |
| Agent plug-in protocol | MCP (Model Context Protocol) | Lets AI agents query tools such as Figma or Storybook |
