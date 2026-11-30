# Design system: decisions log

Plain English: what the owner has decided about the Fluently design system, in the order it was decided. Questions asked one at a time (grill-me), 2026-11-30.

| # | Question | Decision | Notes |
|---|---|---|---|
| DS1 | How do Fluently's system and future client systems relate? | **One brand-neutral core with themes on top.** Fluently is theme 1; Sway.Design and each client become further themes. | Name things by their job (surface, action, evidence-strong), not their look (warm grey, green). |
| DS2 | How far can a theme go? | **Themeable:** colours (including the meaning colours: success, warning, error, info, evidence strength), fonts, corner rounding, shadow and border style, icon style, density preset, motion personality preset, chart palette. **Locked for now:** the 4 px spacing unit and accessibility minimums (text contrast at least 4.5 to 1, 44 px tap targets, visible focus, reduced-motion support). | The meaning *roles* stay fixed names; their *values* can follow a client's brand, and every value must still pass the contrast checks. Component behaviour can differ per client (see DS3). |
| DS3 | When a client needs a component to work differently, where does that live? | **Variants in the core by default; a client-only replacement only as a rare, clearly marked escape hatch.** | New behaviours a client needs are added to the core as options, so the agency library grows with each project. |
| DS4 | Where do token values live first? | **A token file is the master for values** (W3C design-token format, JSON), synced to Figma variables and to code. Figma is the single source of truth for humans: how things look and are used. | File → code is an automatic build step with contrast checks. File ↔ Figma via the Figma connection (Claude) now. |
| DS5 | How does the owner change values day to day? | **Through Claude now; add the Tokens Studio plugin later** when other people (teammates, client designers) start editing. | Figma's own variables API needs the Enterprise plan, so it's not used. |
| DS6 | What must the core serve beyond Fluently? | **Web apps now** (desktop-first, responsive), named and structured so mobile apps (Expo) slot in later as another export. Marketing sites and emails reuse the theme values only, not the app components. | |
| DS7 | Which themes do we build first? | **Fluently only** (light and dark). | To stop Fluently-only assumptions leaking into the core, the build checks include a throwaway test palette that swaps in automatically; no second brand is designed yet. |
