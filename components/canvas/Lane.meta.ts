import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./Lane.tokens.json";

/** Lane's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const laneMeta = {
  component: {
    name: "Lane",
    category: "molecules",
    type: "display",
    description:
      "One stage of the tree. LaneHeader is pinned above the canvas: the lane name, its card count in a small outlined badge, then Expand all / Collapse all (when any card can open; DS31) and an add (+) button. Stages aren't numbered; left-to-right order shows the sequence (DS27). LaneBody is the pale column the cards sit in. LaneDivider is a dotted line with a small-caps name that splits a lane into parts (Research findings, Friction findings, Audit Report; AC33.7).",
    path: "components/canvas/Lane.tsx",
    status: "built",
  },
  props: {
    name: {
      type: "string",
      description: "The lane name, from 03.",
      required: true,
    },
    count: {
      type: "number",
      description: "Cards in the lane; hidden when 0.",
      required: true,
    },
    countLabel: {
      type: "string",
      description: 'Spoken count, e.g. "4 cards".',
      required: true,
    },
    addLabel: {
      type: "string",
      description: 'Spoken name of +, e.g. "Add a card to Themes".',
      required: true,
    },
    toggleAll: {
      type: "{ allOpen: boolean; label: string; onToggle: () => void }",
      description:
        'Opens or closes every card in the lane that can open; label "Expand all Themes" / "Collapse all Themes" (DS31). Absent when no card can open.',
    },
  },
  variants: {
    axes: {
      state: ["empty", "filled"],
    },
    purpose: {
      "state.empty": "No cards yet: the name only.",
      "state.filled": "With the card count in a badge after the name.",
    },
  },
  relationships: {
    mustBeParentOf: ["Tree card (in LaneBody)"],
    commonPartners: ["Tree card", "Add card dialog", "Canvas controls"],
    role: "none; the + is a button",
    keyboardSupport: "Tab reaches Expand all, then the + button; Enter opens Add card.",
    screenReader: "Reads the name and the count in words; + by its label.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["lane", "column", "stage", "swimlane", "header"],
    selectionCriteria: {
      "state.empty": "Stages not reached.",
      "state.filled": "Stages with cards.",
    },
    usage: {
      useCases: ["The seven stages of the tree"],
      commonPatterns: [
        {
          name: "Canvas",
          composition: "Lane strip: LaneHeader × 7; canvas: LaneBody × 7 with Tree cards",
        },
      ],
      antiPatterns: [
        {
          scenario: "Showing the stage by colour",
          reason: "Colour alone isn't read by everyone.",
          alternative: "The lane name and its left-to-right position say the stage.",
        },
        {
          scenario: "Numbering the lanes next to a count",
          reason: "A stage number is easily read as a count (DS27).",
          alternative: "Name plus count badge only.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
