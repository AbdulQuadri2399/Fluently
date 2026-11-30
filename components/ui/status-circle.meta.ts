import type { ComponentMeta } from "@/lib/design-system/schema";

/** Status circle's description for AI agents (DS13). */
export const statusCircleMeta = {
  component: {
    name: "StatusCircle",
    category: "atoms",
    type: "display",
    description:
      "A small circle that says whether something has run: not run yet, running, up to date, or out of date. Sits in a card's top-right corner, list rows and the side panel.",
    path: "components/ui/status-circle.tsx",
    status: "built",
    figma: { nodeId: "4:58" },
  },
  props: {
    state: {
      type: "enum",
      values: ["new", "running", "done", "stale"],
      required: true,
      description: "Which of the four states. Work it out with runState() for canvas cards.",
    },
    label: {
      type: "string",
      required: true,
      description:
        "The state in words, from the screens and wording file (03): canvasCopy.runState.",
    },
    reason: {
      type: "string",
      description:
        'Why it\'s out of date ("You edited this after the last run."). Only for state "stale".',
    },
    className: {
      type: "string",
      description: "Layout only (margins, alignment). Never colour or size.",
    },
  },
  variants: {
    axes: { state: ["new", "running", "done", "stale"] },
    purpose: {
      "state.new": "Added and not run yet: an empty outline in muted ink.",
      "state.running":
        "Being worked on now: a quarter arc turning on a faint track, once every 1.2 s, easing in and out. Stops turning under reduced motion.",
      "state.done": "Has run and nothing it depends on changed: a filled ink circle with a tick.",
      "state.stale":
        "Out of date: half filled in amber. The only state with colour, because it needs the person.",
    },
  },
  relationships: {
    mustBeChildOf: ["Tree card corner", "List row", "Side panel header", "Run progress step"],
    commonPartners: ["Tree card", "Run progress", "Tooltip"],
    exposesState: ["data-state"],
    role: "img",
    keyboardSupport:
      "Not focusable itself; its words are read with the card, row or step it belongs to.",
    screenReader:
      "Announced by its label, plus the reason when out of date (aria-label and <title>).",
  },
  tokens: {
    color: {
      new: "status-circle.new",
      "running-track": "status-circle.running-track",
      "running-arc": "status-circle.running-arc",
      "done-fill": "status-circle.done-fill",
      "done-tick": "status-circle.done-tick",
      stale: "status-circle.stale",
    },
    spacing: { size: "status-circle.size" },
    motion: { spin: "status-circle.spin", "spin-ease": "status-circle.spin-ease" },
  },
  aiHints: {
    priority: "high",
    keywords: [
      "status",
      "state",
      "run",
      "progress",
      "out of date",
      "stale",
      "running",
      "done",
      "new",
      "indicator",
    ],
    selectionCriteria: {
      "state.new": "A card a person added by hand, or an email not yet audited.",
      "state.running": "The card or step is being worked on right now.",
      "state.done": "It has run (or a person approved it) and nothing upstream changed.",
      "state.stale":
        "Something it's built from changed, or a person edited an AI card, since it last ran.",
    },
    usage: {
      useCases: [
        "Top-right corner of every tree card",
        "Leading each row in the list view",
        "Each step in Run progress",
      ],
      commonPatterns: [
        {
          name: "Card corner",
          composition:
            "Tree card > header row > StatusCircle (right-aligned), next to the expand button",
        },
        {
          name: "Out of date in the side panel",
          composition: 'Side panel > StatusCircle(stale) + the word "Out of date" + the reason',
        },
      ],
      antiPatterns: [
        {
          scenario: "Showing a failed card with a status circle",
          reason:
            "Failure isn't one of the four states; a circle would hide that it needs a retry.",
          alternative: 'Keep the card\'s red "Failed" marker and show no circle.',
        },
        {
          scenario: "Using green, or any colour, to mean up to date",
          reason: "Colour is reserved for what needs the person; done should be quiet.",
          alternative: 'Use state "done": the ink circle with a tick.',
        },
        {
          scenario: "A status circle with no label",
          reason: "The shape alone isn't announced and isn't learned by new users.",
          alternative: "Always pass label (and reason for stale) from canvasCopy.runState.",
        },
        {
          scenario: "Using the status circle for evidence strength",
          reason:
            "Strength has its own tag with words and dots; mixing them confuses two meanings.",
          alternative: "Use StrengthTag for High / Med / Low.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
