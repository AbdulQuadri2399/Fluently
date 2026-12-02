# 04: Component map

*Plain English: every building block the system needs (DS16: Fluently's needs plus the standard set every web app needs; DS16 estimated 50 to 60, the full count came to 67), grouped by job, with where it lives in today's code and what to do next. Each is marked:*
- **Built**: exists in Fluently's code; it needs restyling to Paper & Ink, not inventing.
- **Fluently soon**: Fluently needs it in the next steps of phase 1 or the agreed design decisions.
- **Core for clients**: standard web-app parts Fluently doesn't need yet; designed for the agency base.

Date: 2026-11-30 · Status: draft for review · Tokens: 03-tokens.md · Decisions: decisions.md

Counts: **67 components**: 48 built, 5 Fluently soon, 14 core for clients. **Update 2026-12-02 (DS24): all 53 that Fluently uses are built and agent-ready; the 14 core for clients are described in `lib/design-system/planned.ts` and built when needed.** ("Built" includes pieces that exist only as one-off code and need turning into a proper component.)

## Ground rules for every component (core)
- Built only from purpose-named tokens (03 section 2 onwards), so themes change the look without touching the component.
- Behaviour differences between clients are **variants in the core**; a client-only replacement is a rare, marked escape hatch (DS3).
- Every interactive part: visible focus ring, keyboard path, ≥ 24 px pointer target on desktop, ≥ 44 px on touch (DS11), and a reduced-motion version.
- Colour is never the only signal: words, shapes or position carry the meaning too.

---

## 1. Actions
| Component | Status | In code today | Variants and states | Notes |
|---|---|---|---|---|
| Button | Built · **agent-ready** (`button.meta.ts`) | `components/ui/button.tsx` | primary (one per view), secondary, ghost, danger · sizes default 36 / small 32 / icon · loading (with label), disabled with reason | Restyle: `action.bg`, press `scale(0.98)` |
| Icon button | Built | inside `button.tsx` (`size="icon"`) | ghost / secondary · tooltip required | Promote to its own component with a required accessible name |
| Link | Built (ad hoc) | inline Tailwind in many screens | inline, standalone, quiet | Make one component: `accent.default` for citations, `text.default` underline elsewhere |
| Menu (dropdown) | Built | `components/ui/dropdown-menu.tsx` | items, separators, danger item, keyboard | Used by project menu, download menu, account menu |
| Command menu (⌘K) | Core for clients | — | search, groups, shortcuts, empty state · opens with no animation | Borrowed idea from Direction B; useful for power users later |

## 2. Inputs and forms
| Component | Status | In code today | Variants and states | Notes |
|---|---|---|---|---|
| Text field | Built · **agent-ready** | `components/ui/input.tsx` | default, error (with message), disabled, read-only | Border must move to `border.field` (3:1) |
| Text area | Built · **agent-ready** | `components/ui/textarea.tsx` | auto-grow, line limit (competitors: 5 lines) | |
| Coached field | Built | `components/intake/CoachedField.tsx` | idle, suggestion shown, accepted, unavailable | Fluently-specific: AI suggestion under a field |
| Label and help text | Built | `components/ui/label.tsx` | required marker in words, help, error | |
| Checkbox | Built | `components/ui/checkbox.tsx` | checked, mixed, disabled | |
| Radio group | Built | `components/ui/radio-group.tsx` | card style (New project mode), plain | |
| Select | Built (native) | `<select>` on the brief (Sector) | native styled | A custom select is core for clients |
| Switch | Core for clients | checkbox used today ("Load this email's images") | on/off with label | |
| Segmented control | Built (ad hoc) | canvas/list view toggle | 2–4 options | Make one component |
| File drop zone | Built | `components/intake/UploadList.tsx`, toolkit upload | idle, drag-over, uploading, rejected file named | |
| Search field | Built (ad hoc) | sidebar search | with shortcut hint | |
| Date picker | Core for clients | — | single date, range | |
| Form layout | Core for clients | each form hand-laid | one column, sections, sticky action bar | |

## 3. Data display
| Component | Status | In code today | Variants and states | Notes |
|---|---|---|---|---|
| Badge (type) | Built | `components/ui/badge.tsx` (kind=type) | neutral | 4 px corners, no icon |
| Status pill | Built | `badge.tsx` (kind=status) | ok, warn, bad, info, neutral | Words always present |
| Strength tag | Built · **agent-ready**, dots added | `components/canvas/StrengthTag.tsx` | High / Med / Low; strength vs confidence wording | **Add the dot shape** ●●○ (DS10) |
| Status circle | Built · **agent-ready** | small green tick on cards today | not run yet, running, up to date, out of date (+ reason) | DS13; accessible name and tooltip |
| Table | Built · **agent-ready** | `components/ui/table.tsx` | comfortable / compact rows, sticky header, sortable header, right-aligned numbers | Horizontal hairlines only, small-caps headers |
| Data table with sorting and filters | Core for clients | — | sort, filter chips, empty, loading rows | Builds on Table |
| Property list | Built | details panel rows in `Inspector.tsx` | label/value, editable value | |
| Findings list | Built · **agent-ready** | `components/email/EmailAuditSection.tsx` | grouped by part; Friction / Working well; proof kind (quote, read from the image, measured) | Restyle to Spellbook shape: finding · why it matters (cited) · suggested change (02) |
| Link list | Built | `components/email/LinkList.tsx` | button vs link, main, above/below the fold, small to tap, low contrast | Email-specific |
| Avatar | Built (ad hoc) | account menu initials | initials, image | |
| Key (keyboard shortcut) | Core for clients | — | single, combo | Geist Mono, `radius.xs` |
| Chart: bar, line, sparkline | Core for clients | — | ink default; categories only when comparing; direct labels | Uses `chart.*` tokens |
| Empty state | Built | `components/projects/States.tsx` and others | first use, no results, nothing yet | Plain words + one action |
| Skeleton | Built | `components/ui/skeleton.tsx` | text line, card, table row | |

## 4. Feedback
| Component | Status | In code today | Variants and states | Notes |
|---|---|---|---|---|
| Toast | Built · **agent-ready** | `components/ui/toaster.tsx` | success, error, with Undo (10 s) | Hairline toast, bottom-left, fade only |
| Inline alert | Built (ad hoc) | `role="alert"` paragraphs | error, warning, info | Make one component |
| Banner | Built (ad hoc) | trial / budget notices | info, warning | |
| Run progress | Fluently soon | `components/canvas/ActivityPanel.tsx` (activity log) | steps with counts, time, estimate, current step; uses status circles | DS14; reused by research and the quick audit |
| Decision bar | Built | `components/canvas/CheckpointBar.tsx` | minimised, standard, expanded; waiting, running, needs you | Fluently-specific |
| Progress bar | Core for clients | — | determinate, indeterminate | |
| Tooltip | Built | `components/ui/tooltip.tsx` | text, with shortcut | 300 ms delay on hover, none on focus |

## 5. Navigation and layout
| Component | Status | In code today | Variants and states | Notes |
|---|---|---|---|---|
| App shell and sidebar | Built | `components/shell/AppShell.tsx`, `Sidebar.tsx` | expanded, collapsed | |
| Project header and tabs | Built | `components/canvas/ProjectShell.tsx`, `components/ui/tabs.tsx` | Canvas / Brief / Report | |
| Tabs | Built | `components/ui/tabs.tsx` | underline (Fluently), pill (core variant) | Variant choice is themeable behaviour (DS3) |
| Breadcrumbs | Core for clients | — | 2–4 levels, truncation | |
| Pagination | Core for clients | — | numbered, load more | |
| Side panel | Built | `components/canvas/Inspector.tsx`, `components/ui/sheet.tsx` | 384 px, slides 12 px + fade | |
| Page header | Built (ad hoc) | each page | title (Newsreader), meta line, actions | Make one component |
| Section and divider | Core for clients | ad hoc | | |

## 6. Overlays
| Component | Status | In code today | Variants and states | Notes |
|---|---|---|---|---|
| Dialog | Built · **agent-ready** | `components/ui/dialog.tsx` | standard, confirm (destructive), form | `radius.xl`, `elevation.overlay` |
| Popover and hover card | Fluently soon | — | citation preview card | 300 ms hover delay (02 A, micro-interaction 1) |
| Sheet | Built | `components/ui/sheet.tsx` | right side | |

## 7. Canvas (Fluently-specific, but generic enough for any staged method)
| Component | Status | In code today | Variants and states | Notes |
|---|---|---|---|---|
| Tree card | Built · **agent-ready** | `components/canvas/NodeCard.tsx` | collapsed, expanded, selected, dimmed (trace), new arrival, AI-suggested | Add status circle (DS13); small-caps type label |
| Attachment strip | Built | `components/canvas/AttachmentStrip.tsx` | email (phone shape), screens, sources; open / showing | |
| Lane and lane header | Fluently soon | `components/canvas/TreeCanvas.tsx` | numbered header "3 Themes · 4" (DS12), add (+), empty lane | |
| Connector | Built | `components/canvas/DashedEdge.tsx` | solid accepted, dashed AI-suggested, traced | Switch from all-dashed to solid (DS10) |
| Canvas controls | Built | zoom/fit in `TreeCanvas.tsx` | zoom in/out, fit, list view toggle | |
| List view | Built | `components/canvas/ListView.tsx` | grouped by lane, stage spelled out "3 · Theme" | DS12 |
| Add card dialog | Built | `components/canvas/AddCardDialog.tsx` | per lane | |

## 8. Report and evidence (Fluently-specific)
| Component | Status | In code today | Variants and states | Notes |
|---|---|---|---|---|
| Report layout | Built | `components/report/ReportView.tsx` | reading column 680 px, Newsreader | Restyle per Direction A |
| Citation marker | Built · **agent-ready** | numbered references in the report | superscript ink-blue, hover/focus preview | Pairs with the hover card |
| Reference list | Built | report references | numbered, hanging indent, source type and date | |
| Evidence quote card | Core for clients | — | quote, source, date | From Direction C; optional |

## 9. Email (Fluently-specific)
| Component | Status | In code today | Variants and states | Notes |
|---|---|---|---|---|
| Phone frame | Built | `components/email/PhoneFrame.tsx` | iPhone-style, scaled, 580 px fold | D45 |
| Email preview | Built | `components/email/EmailPreview.tsx` | live, images on/off, fold line | |
| Measured facts list | Built | `components/email/EmailRenderSection.tsx` | fits/shrunk, contrast, preheader, colours | |

## 10. Brand and identity
| Component | Status | Notes |
|---|---|---|
| Logo lockup | Core for clients | Fluently mark today is a letter tile; each theme supplies its own |
| Icon set | Built | Phosphor icons (03b); icon style is themeable (DS2) |
| Illustration style | Core for clients | Empty-state drawings; none in Paper & Ink beyond simple diagrams |

---

## Suggested order
1. **Foundations in code:** generate the token file from 03, swap `app/globals.css` to purpose names, fix `border.field`.
2. **Restyle what's built** (48): buttons, fields, cards, report, tables, strength tag with dots.
3. **Fluently soon** (5): status circle, run progress, numbered lanes, citation marker, popover and hover card.
4. **Core for clients** (14): designed in Figma first, built when a client or Fluently needs them.
