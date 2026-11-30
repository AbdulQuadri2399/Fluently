# 01: Reference research (Mobbin)

*What other products do, organised by the kinds of surfaces Fluently has. Each reference has a link, what's worth taking, and what to avoid. Each section ends with the patterns that came up again and again.*

Date: 2026-11-30 · Platform searched: web (desktop) · Tool: Mobbin MCP (read only; nothing saved to the account)

## Searches used

| # | Type | Query |
|---|---|---|
| 1 | screens | SaaS productivity app home dashboard with sidebar, list of items needing attention and recent projects |
| 2 | screens | Linear inbox or my issues screen |
| 3 | screens | analytics dashboard with KPI stat cards and line chart in a B2B SaaS app |
| 4 | screens | data table with colored status tags, score column and filters in a CRM like Attio |
| 5 | screens | audit or review findings list with severity tags high medium low and score summary |
| 6 | screens | kanban board with stage columns and compact cards showing status badge and metadata |
| 7 | screens | node-based workflow builder canvas with connected cards and zoom controls |
| 8 | screens | whiteboard or mind map canvas with sticky notes, grouped frames and tree of connected nodes |
| 9 | screens | record detail side panel inspector on the right with properties list, tabs and activity history |
| 10 | screens | AI research report document with numbered citations and sources list |
| 11 | screens | long-form document page with table of contents sidebar, headings and comments in the margin |
| 12 | flows | forgot password reset flow in a B2B SaaS web app |
| 13 | screens | empty state in a productivity app with short explanation and one primary button |
| 14 | screens | AI agent generating results with step-by-step progress list, loading skeletons and running status |
| 15 | screens | error state with retry button inside a web app panel, failed to load |
| 16 | flows | deleting an item with undo toast notification |
| 17 | screens | toast notification stack in bottom corner of a developer tool dashboard like Vercel |
| 18 | screens | email campaign preview in a phone frame with desktop/mobile toggle in an email marketing tool |

**Coverage notes.** Mobbin returned strong results for lists, tables, side panels, AI report screens and node canvases. It has **no Figma, tldraw or Whimsical** screens for the canvas query (it returned Miro, Mural, FigJam-like tools and AI workflow builders instead), and **little real motion**: Mobbin stores still screens, so motion is inferred from flow sequences (before/after frames). Raycast, Arc, Superhuman, Mercury and Ramp didn't come up for these queries. Linear, Attio, Vercel, Notion, Miro, Height and Basecamp did.

---

## (a) Dashboards and data-dense home screens

| App | Reference | Worth taking | Avoid |
|---|---|---|---|
| Linear | [My issues](https://mobbin.com/screens/671d22cf-69d7-4289-886c-f4e2f288f058) | 32 px rows: short ID in muted mono-like type, status icon, title, label pills as *dot + word*, date right-aligned. Very little chrome. | Labels can multiply on a row; cap at 2 + "+n". |
| Linear | [Project view with Properties](https://mobbin.com/screens/10d46768-7ef5-4140-9f5f-22a97a207759) | Grouped list (In progress / Todo / Done with counts) plus a right column of properties, milestones with %, and a tiny progress chart (Scope / Started / Completed). | Panel and list fight for width at 1024 px. |
| Linear | [Bulk select bar](https://mobbin.com/screens/980af8d9-c125-4164-90ed-727692cd6946) | Floating bar at bottom centre: "6 selected · Actions". Same position as Fluently's decision bar, which confirms that location. | – |
| Wrike | [Widget dashboard](https://mobbin.com/screens/9f31ef58-adc7-4ba5-84c9-34188006fa29) | Each widget is a list grouped by time ("Tomorrow", "Next month") with a count in the header. Good for "Waiting for you / Running". | Saturated orange tags, emoji, navy sidebar. |
| Motion | [All tasks table](https://mobbin.com/screens/92889ff3-9b81-4cc2-a961-1fd2f9beaf32) | Very dense grouped table; priority shown as flag + word; group subtotals in the footer row. | Too many blue buttons competing. |
| Toggl Track | [Project with stat column](https://mobbin.com/screens/12ae3b7a-e13c-4669-94af-3164815a7870) | Right stat column: small-caps label above a big number. Readable at a glance. | Donut with one slice says nothing. |
| Canny | [Home stat tiles](https://mobbin.com/screens/85ad4765-0a53-48d3-830b-6c30efe3725b) | "Welcome back" + 3 tiles (icon + small-caps label, big numeral, grey delta chip, one plain line) + "View report →". Calm, plain words. | – |
| Vercel | [Projects overview](https://mobbin.com/screens/30873bc7-37f0-4f12-b39c-1677236246e0) | Project cards: icon, name, URL, last change message, branch in mono, status ring. Black "Add New…" as the only filled button. | Inbox popover stacks warning triangles; heavy for a calm tool. |

**Recurring patterns**
- One filled (often black) button per screen; everything else outlined or quiet.
- Grouped lists with **group name + count** beat chart widgets for "what needs me".
- IDs, branches and counts in **mono or tabular figures**; titles in regular sans.
- Status as **icon/dot + word**, never colour alone.
- A floating action bar at the bottom centre for bulk or step actions.

## (b) Data visualisation: charts, tags, strength/score indicators, tables

| App | Reference | Worth taking | Avoid |
|---|---|---|---|
| Attio | [People table with "Connection strength"](https://mobbin.com/screens/bf242a4f-6a4e-456f-8653-23bc7aa8dd2a) | **Closest precedent for High/Med/Low.** Strength column = coloured dot + word ("Very strong", "Good", "Weak", "Very weak", "No communication"), green → red → grey. Footer "19 count · Add calculation". Hairline grid, ~30 px rows. | Five levels is too many for Fluently; keep three. |
| Attio | [Companies table](https://mobbin.com/screens/c6a29ce7-72af-4679-bd07-0085f5aa05b3) | Right-aligned numeric column with tabular figures; pastel range tags. | [Rainbow category tags](https://mobbin.com/screens/1feec693-b9aa-4028-8c79-0271a6b7e4d5) overflowing cells. |
| Searchable | [Issues summary](https://mobbin.com/screens/1c85a710-adcf-4dfb-8da7-a42087b25aef) | **Closest precedent for audit findings.** Headline in words ("You have 14 outstanding issues"), one line of why, summary chips "3 high · 7 medium · 4 low", top-3 "need immediate attention" checklist, then a numbered table with a Severity pill. | Ring chart duplicates the headline. |
| GitLab | [Security dashboard](https://mobbin.com/screens/83a4d831-a8b2-4240-b322-02aec38ec666) | Severity encoded by **shape + colour** (● Critical, ◆ High, ▼ Medium, ● Low): accessible without colour. A–F grade rows that expand. | Lines in the sparkline cells are hard to read. |
| Spellbook | [Issues table view](https://mobbin.com/screens/8778b459-51f4-416a-9642-ab1a1979de51) | Dense table: Priority ("1 — High"), Issue, *Why it matters* (with inline numbered citation chips), *Suggested revision*. Exactly the shape of an audit finding with evidence. | Long cells need a "show more" at 1024 px. |
| Midday | [Monochrome charts](https://mobbin.com/screens/1e3e2eb8-ed81-4893-9742-ea0c83cfd99d) | Black line and bars, **dashed average line**, hatched area for projection, hairline grid. Proves charts can be calm with no colour. | – |
| Whop | [Metric cards](https://mobbin.com/screens/1c5b9201-4110-424e-96d3-4486254fa85b) | Small multiples: value + green delta pill + sparkline, same axes. | Spiky single-point lines look broken; set minimum data. |
| Steep | [Warm metric cards](https://mobbin.com/screens/828a7d9d-423f-4e30-8022-7428687779f0) | Tinted (peach) hero card, soft area chart, ring gauge, delta with arrow. A warm, editorial take on data. | Tinted cards everywhere would lose meaning. |
| Amplitude | [KPI tabs above chart](https://mobbin.com/screens/b94c0f14-d450-4138-b65d-1cd0c08c3a2e) | KPIs act as tabs for the chart below; dotted line for the incomplete period. | Avoid red for negative deltas where "down" can be good. |

**Recurring patterns**
- **Dot + word** or **pill + word** for ordinal levels; the strongest tools add a **shape** (GitLab) so it works in greyscale.
- A **summary line in words + counts by level** above any list of findings.
- Calm charts: one colour (or ink), dashed reference lines, hairline grids, labels directly on the data instead of legends.
- Numbers right-aligned, tabular figures, deltas as small neutral chips.
- Avoid: rainbow category tags, donuts for one value, axis titles on every chart ([HubSpot](https://mobbin.com/screens/15300ca1-2046-43d9-bc05-a6da90f26581) shows the noise).

## (c) Cards, including node cards and expandable cards

| App | Reference | Worth taking | Avoid |
|---|---|---|---|
| Programa | [Board](https://mobbin.com/screens/894a77ba-3553-4f11-a721-e274fd07b621) | Calmest card: title, small-caps type tag ("RESEARCH"), checklist "0 of 3", date (red only when overdue). Column header = dot + name + count chip on grey lanes. | – |
| Slack Lists | [Board with tinted columns](https://mobbin.com/screens/fd9a81ad-6a72-4916-8eed-5092bd02ad17) | Column tint per status with count; inside cards, stacked *label / value* pairs. | Stars for priority; purple chrome. |
| Wrike | [Board with nested items](https://mobbin.com/screens/ce789a3c-b984-4893-9499-c09ed5b2a1c2) | Card **expands in place** to show its children (sub-items with status). Same idea as Fluently's "card grows in place" (MI13). | Avatars on every card add noise. |
| Codecademy | [Draggable task cards](https://mobbin.com/screens/64bb8ce2-464e-4a98-a102-b5eaeeb78335) | Six-dot drag handle on the left; the dragged card lifts with an offset shadow and shows an expand icon. | Hard black offset shadow is too loud for Fluently. |
| Basecamp | [Card table](https://mobbin.com/screens/52476c45-1afb-415f-826e-6f8ef09182df) | Coloured top border per column; **collapsed side columns** ("NOT NOW", "DONE") turned sideways, which is a neat way to fold lanes. | Dark theme saturation. |
| ClickUp | [Board + Customize view](https://mobbin.com/screens/0c287f59-753c-4e28-92ad-9dff95fcde36) | The *Customize view* panel: card size (Small), show empty fields, stack fields. That's a density setting users control. | **The cards themselves**: tags, avatars, priority, dates, status all at once. Anti-reference. |
| Vercel | [Project cards](https://mobbin.com/screens/30873bc7-37f0-4f12-b39c-1677236246e0) | Two-line card with metadata row in mono; status as a small ring icon, top-right. | – |

**Recurring patterns**
- Card = **title + one status line + at most one tag**; everything else lives in the panel.
- **Type label in small caps** (or mono) above or below the title tells you what kind of card it is.
- Lanes/columns: **name + count** in the header, light tint or grey ground, "+ Add" at the bottom.
- Expandable cards grow in place and show children as indented rows.
- Users value a **density switch** (small vs. regular cards).

## (d) Canvas, node editors, whiteboards and flow builders

| App | Reference | Worth taking | Avoid |
|---|---|---|---|
| Deel | [Workflow builder](https://mobbin.com/screens/ea912de7-941e-4e5c-94d3-3429ff65d029) | Top-down tree, wide white cards, **edge labels in words** ("This will then happen", "Branch 1"), amber "Fill in information" pill, "Zoom to fit" bottom-right. Already in Fluently's 03b references. | Lots of white space wastes canvas at scale. |
| Remote | [Automation canvas](https://mobbin.com/screens/47e863ef-2628-4119-a7d1-9e45342e8538) | Dotted grid, small cards (icon box + title + one line with an inline token chip), soft curved grey edges, **centred bottom toolbar** (undo · zoom % · fit), "Draft" badge by the title. | – |
| WRITER | [Blueprint graph](https://mobbin.com/screens/afef9286-7030-4b12-8b5f-bb2d52831bd7) | Left-to-right graph; tiny type label above each title; "1 output" chip; teal accent on active edges; **minimap + zoom bottom-left**; collapsible Code/Log drawers at the bottom. | Fan-out edges overlap; needs edge routing. |
| Relevance AI | [Agent workforce](https://mobbin.com/screens/26027c63-b199-4fa1-8c42-c33ebd0fe954) | Dashed connectors with **labelled chips on the edge** ("AI connection"); type badge above each card. | Floating checklist covers the canvas. |
| Magnific | [Running node](https://mobbin.com/screens/53175434-ff9e-4e18-b6a1-78cd056b2a4c) and [stage frames](https://mobbin.com/screens/1d306c49-e3a7-4dfc-b456-71ae8722de66) | Running node: soft glow on the top edge + "Upscaling image…" inside. Stage frames: tinted regions titled "Input / Add texture / Final result", **a precedent for lanes**. Label sits outside, above the card. | Glow colour is decorative; use it only for "running". |
| FLORA | [Dark canvas](https://mobbin.com/screens/88b80147-798e-4de7-819d-b40021e3160e) | Mono uppercase labels above nodes ("IMAGE", "ROMANCE STORY SCRIPT"); thin grey curves; "+" between nodes; "Tasks 0 active" pill bottom-right. The technical aesthetic done well. | Low-contrast greys on black. |
| Clay | [Enrichment canvas](https://mobbin.com/screens/2cc763ab-14da-48ac-94ca-f1aa5ef2a8bd) | Chat on the left, canvas on the right; **dashed edges**; compact pill nodes with a cost badge; progress bar "100% of table completed". | – |
| Plain | [Workflow + block library](https://mobbin.com/screens/77e1e0c8-64ca-4423-8802-97b13659984c) | Right panel library grouped (Logic / Action); minimap bottom-right; black "Create". | – |
| fal | [Selected node](https://mobbin.com/screens/281cb501-ce68-4719-9cec-d36e7fae0715) | Selected state = 2 px accent border; inline "+" menu typed by data. | Purple everywhere. |
| Fibery | [Whiteboard](https://mobbin.com/screens/fcbfa233-7fc0-4236-9719-230581655db8) | Bottom-centre tool dock; zoom % top-right; author tag on sticky notes. | Freehand shapes aren't Fluently's job. |
| Miro | [Board](https://mobbin.com/screens/149cf8d3-3be2-4474-846a-045393ec0e4d) | Shows the anti-pattern: toolbars on three sides. | Toolbar overload. |

**Recurring patterns**
- Background: **dot grid** on a slightly tinted ground; cards white with a hairline.
- **Type label above or inside the card** (small caps or mono); title; one status line.
- Connectors: thin (1–1.5 px) grey curves; **dashed for "suggested / AI" links**; accent only for active/running/selected paths.
- **Edge labels in words** explain relationships (Deel, Relevance).
- Controls: zoom % + fit + undo in **one small bar** (bottom-left or bottom-centre); optional minimap.
- Running state shown **on the node itself** (glow/spinner + verb in -ing).
- Stages as **titled regions or columns** (Magnific frames, Basecamp collapsed columns).

## (e) Side panels and inspectors

| App | Reference | Worth taking | Avoid |
|---|---|---|---|
| Twenty | [Record side panel](https://mobbin.com/screens/7752aca7-8b40-48ab-88d6-9120d16e0a5d) | Tabs (Home / Timeline / Files); collapsible groups (General / System); icon + label left, value right; footer with keyboard hints "Options ⌘O · Open ⌘↵". | – |
| Attio | [Record activity + details](https://mobbin.com/screens/297adfeb-8312-496b-8acf-41839a6cf775) | Activity shows **field changes as diffs** ("Stage → Meeting", "Priority → Medium") with "Hide all changes". Ideal for Fluently's History/provenance. "Show all values" folds long lists. | – |
| Lightfield | [Account details](https://mobbin.com/screens/fac4a061-cb45-4087-85fd-edf77fc1e557) | Property list at ~40/60 split; muted activity lines; "See less". | – |
| Productboard | [AI agent panel](https://mobbin.com/screens/f954f10d-e228-47d5-bfe8-0b4c70c1bf27) | AI transparency: "Thought for 3s", to-do list 5/6, explicit approve prompt; folded sections with counts (Findings 1). | Error copy is technical. |
| Slack Lists | [Item panel](https://mobbin.com/screens/bd2ec76f-35af-4d6e-bff4-dcd21392850d) | Simple property list + "+ Add field"; close × top-right. | – |
| Bonsai | [Overlay panel](https://mobbin.com/screens/00c7365d-5ad5-4766-8c10-3cd8162359d0) | Sections split by hairlines (Files / Subtasks / Activity). | Panel covers content without dimming. |
| Salesforce | [Lead record](https://mobbin.com/screens/fe7e0ef9-62e6-43d7-8bb6-679f301119c4) | – | Anti-reference: three busy columns, saturated blue, edit pencils on every field. |

**Recurring patterns**
- **Header**: type label · title · actions (more, close). **Body**: property list (label left, value right). **Then** folded sections with counts.
- History shown as **diffs** (old → new), grouped by day.
- Keyboard hints in the footer for power users.
- AI work is shown **step by step** with time taken, not hidden.

## (f) Long-form reports and documents with citations

| App | Reference | Worth taking | Avoid |
|---|---|---|---|
| Elicit | [Research report](https://mobbin.com/screens/00c13c4c-e8c3-4638-8911-a77ba160421f) | **Strongest overall match.** Reading column + right panel with *Status steps* (Gather papers 50 found · Screen 10 included · Extract 50 data points), each with "Details ↗". Academic reference list (author, year, italic title), download BIB/RIS/TXT. Small-caps teal "REFERENCES". | – |
| Gemini Notebook | [Sources / Chat / Report](https://mobbin.com/screens/80c2ce7c-50a3-4d5a-b3c8-14ac3e709c7d) | Inline **numbered citation chips** (small grey rounded numbers); "View prompt and 8 sources"; sources as a checkbox list. | Three panes is too much at 1024 px. |
| Microsoft Copilot | [References + "See my thinking"](https://mobbin.com/screens/e631b279-cfc4-4c1c-85c9-f06c838b8df2) | Numbered references with favicon + domain pill + title; a side timeline of searches done. | – |
| Perplexity | [Report](https://mobbin.com/screens/35e0e1a5-1f34-42d1-ae92-02b6153923ca) | **Serif headings** for an editorial feel; inline source pill "patents.justia +1"; small meta cards (Sources 10 · Usage 58 s). | – |
| Dropbox Dash | [Answer with chips](https://mobbin.com/screens/0ed228dc-8cf8-447a-a094-18f123d07414) | Citation chip after each bullet with the truncated document title; "Analyzing 20 sources from Gmail ›". | – |
| Dovetail | [Insight doc with evidence](https://mobbin.com/screens/0cdf12f8-8b0a-4d5c-8beb-aaa877029afa) | Each claim followed by **evidence quote cards** (who, quote, when). The research-tool way of proving a point. | – |
| Productboard | [Doc with anchored comments](https://mobbin.com/screens/13c1beb4-2f38-4332-b02b-a28fc0f4ccda) | Each comment quotes the text it's about (left rule). | – |
| Craft | [Document with contents](https://mobbin.com/screens/c09148cb-41c1-42af-9811-8ae622ec63a5) | Serif doc as a sheet on a background; left **table of contents**; comments panel. | Purple headings and photo background. |
| Notion | [Doc + AI suggested revision](https://mobbin.com/screens/2d0fd0b0-b97a-40ec-ae1d-ec8d9141b49c) | "Suggested revision" as a quote block with left rule; "Where it could be sharper" bullets. Same pattern as Fluently's suggestion block. | – |

**Recurring patterns**
- **Reading column ~640–720 px**, generous leading, often a serif for headings or body.
- **Numbered inline markers** (small rounded chip or superscript) → a numbered reference list at the end, plus a hover preview.
- A **status / provenance panel** beside the report: steps, counts, time, sources.
- **Evidence shown as quotes** under claims.
- Export actions (PDF, BIB) at the end, not in the header.

## (g) Sign in, sign up and password reset

| App | Reference | Worth taking | Avoid |
|---|---|---|---|
| PlanetScale | [Reset password flow (6 screens)](https://mobbin.com/flows/e86e6344-9be7-433c-8879-6796cdc1a097) | **Most fitting.** Split layout: form on the left, logo on the right of a hairline. Black button; "show" text toggle inside the field. Success returns to Sign in with a left-ruled note "Your password has been changed successfully". | – |
| Basecamp | [Reset password flow (10 screens)](https://mobbin.com/flows/9fc01538-38a9-44ee-a047-607a9488a369) | Warm off-white ground, centred card with soft shadow; the reset confirmation is a **pale yellow notice inside the same sign-in card**, so people stay where they were. Includes a 2FA step. | Green Verify button breaks the one-action-colour rule. |
| Toggl Track | [Reset password flow (7 screens)](https://mobbin.com/flows/09c2be35-fd5c-43b6-8dc8-e59693017402) | Privacy-safe copy: "If an account exists for x, you'll get instructions…", plus spam-folder hint and "try resending". | Large decorative shapes; brand pink. |
| Airtable | [Reset password flow (7 screens)](https://mobbin.com/flows/06ac41e5-ae82-47ab-97ec-01da72cf8705) | Simple grey box "Please check your email." + "Back to sign in"; success box with a tick. | Pale-blue disabled button that looks clickable. |

**Recurring patterns**
- 360–400 px form, one column, labels above fields, one filled button.
- Confirmation **inside the same card**, never a new dead-end page.
- "If an account exists…" wording (doesn't reveal which emails are registered).
- Password "show" toggle as a word, not just an eye icon.

## (h) Empty, loading and error states

| App | Reference | Worth taking | Avoid |
|---|---|---|---|
| Elicit | [Report running](https://mobbin.com/screens/232b3136-ccbb-42e7-a45c-412ea436f330) | **Model for Fluently runs.** "0:27 elapsed (5 minutes estimated)"; steps with ticks and counts, spinner on the current one; "Synthesizing findings…"; chat disabled *with a reason*. Email when done. | – |
| Emergent | [Deployment steps](https://mobbin.com/screens/dff53201-0975-445f-b0e1-75aa0353d9ba) | Steps in mono; current row tinted with a timer (04:29); pending rows hollow circles. Technical style. | – |
| AirOps | [Report loading](https://mobbin.com/screens/0a9b3407-3578-4f6b-b18b-b6d9ae306fc4) | Progress bar + checklist (current spinner, pending grey) + rotating tip card. | Marketing testimonials beside a loading state. |
| Customer.io | [Extracting styles](https://mobbin.com/screens/507233fa-1da3-404e-b6eb-014bc1cc0aa7) | Tiny diagram input → AI → output; "up to 2 minutes"; Cancel. | – |
| Attio | [Empty tasks](https://mobbin.com/screens/314e2a2a-3588-4858-bdb1-47fa2b2652ca) | Line illustration **made from the product's own shapes** (nodes + dashed lines). "No tasks found / Create your first task". | Blue button. |
| Twenty | [Empty table](https://mobbin.com/screens/f2a33566-0463-4736-a7da-fe3e96456fa6) | Keeps column headers visible so the empty state still teaches the structure. | – |
| folk | [Empty tasks](https://mobbin.com/screens/73306cb8-ee7e-4466-9e73-7d2cc0c1ab90) | Smallest possible: grey icon, title, one line, black pill button. | – |
| Remote | [Error in a stepper](https://mobbin.com/screens/33a0fa06-a623-4e22-b705-4175ce2216a9) | Error keeps the step bar (Upload ✓ Map fields ✓ Review ✓) so **progress isn't lost**; "Retry or contact…". | Blue illustration. |
| PayPal | [Something went wrong](https://mobbin.com/screens/71044211-2f4a-4b72-a66f-867a5ea94b35) | "This happens sometimes. Trying again may help." + a visible **Debug ID** for support. | – |
| Tines | [App error](https://mobbin.com/screens/46945d84-1bbf-4bb5-8c41-efb07ce31baf) | Technical detail folded under "▸ Error signature". | – |

**Recurring patterns**
- Running: **elapsed + estimate, named steps with counts, current step marked**, and an option to leave and be told later.
- Empty: **title says what's missing, one line says why it matters, one button**; show the structure (headers, lanes) behind it.
- Error: **plain cause, what still worked, Retry, a way out**, and a reference ID folded away.
- Avoid cute filler copy while loading ([HubSpot "Preparing a symphony of words…"](https://mobbin.com/screens/5a3dd8f9-433b-4637-97eb-f8e53e0f9667)).

## (i) Motion and micro-interactions (inferred from flows)

Mobbin captures still frames, so these are the *before → after* states. The timing is ours to set.

| App | Reference | What the sequence shows | Take / avoid |
|---|---|---|---|
| ZARA | [Removing items flow](https://mobbin.com/flows/0520753e-f205-432c-98d5-76d4321ca50d) | Select mode → delete → **hairline-box toast bottom-left** "2 items have been deleted · Undo · ×". | Take: square, editorial toast in Fluently's bottom-left spot (MI9). |
| Amie | [Deleting a todo flow](https://mobbin.com/flows/8a41c48d-ed44-4397-805d-10e083d92632) | Context menu with shortcut keys (D, H, ⌘C) → toast card bottom-right with icon, title, "Deleted from Inbox". | Take: shortcut hints in menus. |
| Amazon | [Deleting an item flow](https://mobbin.com/flows/41db0b39-0a7e-4faf-9859-b85c12ef66d8) | Row collapses into "✓ Deleted · Undo" **in place**. No toast. | Take for list rows and report findings. |
| Vercel | [Neutral toast](https://mobbin.com/screens/9f8c0969-ce76-4c2f-a6a0-c1e8d397833f) vs [blue toast](https://mobbin.com/screens/155a2a7e-c47a-4e29-93b5-8d2f2bbff727) | White toast with × for neutral events; solid blue for success. | Take the white; avoid solid blue (shouts). |
| Vercel | [Transfer in progress](https://mobbin.com/screens/22a1d517-64da-43ae-a07c-26516328bb86) | Amber banner + tiny diagram + spinner → success toast. Background work explained. | Take. |
| Codecademy | [Drag a card](https://mobbin.com/screens/64bb8ce2-464e-4a98-a102-b5eaeeb78335) | Lift on drag (shadow + slight offset), handle visible. | Take the lift; soften the shadow. |
| Magnific | [Node running](https://mobbin.com/screens/53175434-ff9e-4e18-b6a1-78cd056b2a4c) | Glow along the card edge while working. | Take as the "running" signal only. |
| Wrike | [Expand in place](https://mobbin.com/screens/ce789a3c-b984-4893-9499-c09ed5b2a1c2) | Card shows children inline. | Take (MI13). |

**Recurring patterns**
- Toasts: **one line + Undo + close**, neutral surface, a corner that's always the same.
- Undo **in place** for rows; toast for canvas objects.
- Running state lives **on the object** that's being worked on.
- Drag: lift (shadow + 1–2° or 2–4 px offset), valid targets highlighted.

## Extra: email previews in a phone frame

| App | Reference | Worth taking |
|---|---|---|
| Klaviyo | [Preview + audit panel](https://mobbin.com/screens/3df3f472-9fbd-4ac5-9f56-58d6fad42583) | Outline phone frame + right panel with an "Audit template" action and size check ("not at risk of clipping"). **Audit next to preview** is Fluently's exact job. |
| Mailchimp | [Preview modal](https://mobbin.com/screens/b7a5f781-cf04-4d99-a57d-62c45a6794af) | Desktop / Mobile / Inbox segmented toggle; Email Info property list (To, From, Subject, Preview text); serif headings. |
| Square | [Campaign + phone](https://mobbin.com/screens/212a7ddd-dea8-4458-8175-81e12c0c6198) | Form left, phone right on grey; choice cards with tick; black main button. |
| Flodesk | [Editorial email](https://mobbin.com/screens/473db85d-a8e2-4336-9664-4b390c63ae26) | Hover toolbar per block, the way to attach findings to parts of an email. |

---

## What this means for Fluently

1. **The audit has strong precedents.** Searchable's "14 outstanding issues → 3 high / 7 medium / 4 low → numbered table" and Spellbook's "Priority / Issue / Why it matters (cited) / Suggested revision" are the two shapes to copy for audit findings.
2. **Strength needs a second channel besides colour.** Attio (dot + word) and GitLab (shape + word) both pass in greyscale. Fluently's current pastel pill + word works; adding a small shape or meter would make it stronger.
3. **Runs should look like Elicit.** Elapsed + estimate, steps with counts, current step marked, and leave-and-be-told.
4. **The canvas consensus is calm**: dot grid, white cards with a hairline, a small type label, thin grey connectors, dashed for AI-suggested links, controls gathered in one small bar. Fluently's 03b direction already sits here.
5. **Reports work best editorial.** A serif (Perplexity, Craft, Mailchimp) plus numbered chips and a provenance panel.
