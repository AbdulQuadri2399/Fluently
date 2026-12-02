import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./AddCardDialog.tokens.json";

/** AddCardDialog's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const addCardDialogMeta = {
  component: {
    name: "AddCardDialog",
    category: "organisms",
    type: "interactive",
    description:
      "Add a card by hand to a lane: only the types the lane allows, a title, notes and the links that type needs. Also MergeDialog: merge cards of one type into one.",
    path: "components/canvas/AddCardDialog.tsx",
    status: "built",
  },
  props: {
    types: {
      type: "string[]",
      description: "Types this lane allows.",
      required: true,
    },
    nodes: {
      type: "TreeNode[]",
      description: "Cards to link to.",
      required: true,
    },
    onAdd: {
      type: "(input) => Promise",
      description: "Creates the card.",
      required: true,
    },
    onClose: {
      type: "() => void",
      description: "Closes.",
      required: true,
    },
  },
  variants: {
    axes: {
      mode: ["add", "merge"],
    },
    purpose: {
      "mode.add": "A new card.",
      "mode.merge": "Several cards into one, with a new title.",
    },
  },
  relationships: {
    requires: ["Dialog", "Text field", "Text area", "Button"],
    role: "dialog",
    keyboardSupport: "Focus starts in the first field; Esc closes.",
    screenReader: "Announced as a dialog with its title; errors are announced.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["add card", "new card", "create", "merge"],
    selectionCriteria: {
      "mode.add": "The lane's + button.",
      "mode.merge": "Merge from the side panel.",
    },
    usage: {
      useCases: ["Add a theme by hand", "Merge two findings"],
      commonPatterns: [
        {
          name: "Add",
          composition: "Dialog > type + Text field + Text area + links + Buttons",
        },
      ],
      antiPatterns: [
        {
          scenario: "Allowing a type the lane doesn't hold",
          reason: "The tree breaks.",
          alternative: "Offer only the lane's types.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
