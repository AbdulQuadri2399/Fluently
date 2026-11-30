# 06: Motion

*Plain English: how everything in Fluently moves, and what deliberately doesn't. Decided with the owner on the demo page (https://claude.ai/artifact/6weENw8zhtZmQMydbjZu8Q), 2026-11-30: DS18 (quiet and purposeful), DS19 (signature moments), DS20 (every component), DS21 (loaders ease in and out), DS22 (special moments). Every component's description file (`*.meta.ts`) must use these values through its own motion tokens.*

## Rules (core, every theme)
1. Things arriving slow down at the end (`ease.out`); things leaving are faster than they arrived (`ease.exit`).
2. Things moving from one place to another use `ease.in-out`; loops (anything repeating while you wait) use `ease.loop`.
3. Pop-ups grow out of what was clicked (menus from their button; dialogs from 98%), never from nothing.
4. Keyboard and very frequent actions don't animate.
5. Nothing bounces (no springs in the `calm` preset).
6. Motion can be interrupted; it never blocks input.
7. Under reduced motion: movement removed, loops stop, quick 120 ms fades only. The words always carry the meaning.

## Tokens (03-tokens.md section 5, plus)
| Token | Value |
|---|---|
| `duration.instant` / `fast` / `base` / `slow` | 0 / 120 / 200 / 300 ms |
| `duration.panel` | 240 ms |
| `duration.spin` | 1200 ms (one turn of a spinner) |
| `duration.loop` | 1600 ms (progress bar sweep, placeholder breathing) |
| `ease.out` | cubic-bezier(0.23, 1, 0.32, 1) |
| `ease.in-out` | cubic-bezier(0.77, 0, 0.175, 1) |
| `ease.exit` | cubic-bezier(0.3, 0, 1, 1) |
| `ease.panel` | cubic-bezier(0.32, 0.72, 0, 1) |
| `ease.loop` | cubic-bezier(0.45, 0, 0.55, 1) |

## Signature moments (DS19)
| Moment | Motion |
|---|---|
| Citation preview | 150 ms `ease.out`, rise 4 px; 300 ms wait on hover, none on keyboard focus |
| Trace the evidence | 200 ms `ease.in-out`; off-path cards to 35%; path lines become solid ink |
| Cards arrive | 200 ms `ease.out`, rise 6 px, 40 ms between cards, at most 5 staggered |
| Side panel opens | 240 ms `ease.panel`, slide 12 px + fade |
| Delete with Undo | card 120 ms fade to 98%; note 200 ms fade, stays 10 s |

## Every component (DS20)
| Component | Motion |
|---|---|
| Button | press: 98% scale, 120 ms `ease.out` |
| Switch | knob 200 ms `ease.out`; colour 120 ms |
| Segmented control | highlight slides 200 ms `ease.in-out` |
| Tabs | underline slides 200 ms `ease.in-out`; content swaps with no animation |
| Menu | open 150 ms, close 100 ms; fade + grow from 97% out of its button |
| Dialog | open 200 ms, close 150 ms; dim fades; box fades + grows from 98% |
| Tooltip | 300 ms wait the first time, then instant between neighbours; 120 ms fade |
| Card expand | height 200 ms `ease.in-out`; contents fade in just after (60 ms) |
| Field error | border and message fade in 120 ms; no shaking |
| Loading → content | 200 ms cross-fade in place |
| Status circle | running turns every 1.2 s on `ease.loop`; changes cross-fade 120 ms |
| Decision bar | resizes 240 ms `ease.panel` |
| Zoom to fit | 300 ms `ease.in-out`, only when asked |
| Drag a card | lift 120 ms (shadow + 101%); drop settles 200 ms `ease.out` |

## Special moments (DS21, DS22)
| Moment | Motion |
|---|---|
| Button while working | spinner turns every 1.2 s on `ease.loop`; label swaps to the "…ing" words |
| Progress bar, unknown length | a short bar glides back and forth, 1.6 s each way, `ease.loop` |
| Loading placeholder | grey bars breathe between 100% and 45% opacity, 1.6 s, `ease.loop` |
| Run progress moves on | circle to tick 120 ms, then highlight slides to the next step 200 ms `ease.in-out` |
| A card goes out of date | thin amber ring appears (120 ms) and fades over 600 ms; the label stays |
| Jump to a reference | scroll 400 ms `ease.in-out`; reference glows pale blue, fading over 1.5 s |
| An AI suggestion appears | 200 ms `ease.out`, rise 4 px |
| Several notes | newest at the bottom; older move up 200 ms `ease.in-out` |
| A number changes | 120 ms cross-fade; never counts up |
| Dragging over a lane | tint + dashed edge, 120 ms |

## What doesn't move
Command menu (opens instantly) · keyboard focus moving between cards · switching Canvas / Brief / Report (content) · typing and "Saved" · hover on cards and rows · lines on the canvas (they appear with their cards) · page loads.
