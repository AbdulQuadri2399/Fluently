import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./ListView.tokens.json";

/** ListView's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const listViewMeta = {
  component: {
    name: "ListView",
    category: "organisms",
    type: "navigation",
    description:
      'The accessible alternative to the canvas: every card as a list item under numbered lane headings, each card\'s stage spelled out as "3 · Theme" (DS12).',
    path: "components/canvas/ListView.tsx",
    status: "built",
  },
  props: {
    nodes: {
      type: "TreeNode[]",
      description: "All cards.",
      required: true,
    },
    selectedId: {
      type: "string | null",
      description: "The open card.",
    },
    onSelect: {
      type: "(id) => void",
      description: "Opens a card.",
      required: true,
    },
  },
  variants: {
    axes: {
      item: ["default", "current"],
    },
    purpose: {
      "item.default": "A card.",
      "item.current": "The card open in the side panel.",
    },
  },
  relationships: {
    commonPartners: ["Side panel", "Segmented control (Canvas / List)"],
    exposesState: ["aria-current"],
    role: "regions with headings, lists of buttons",
    keyboardSupport: "Tab through cards; Enter opens one.",
    screenReader: "Each lane is a region named by number and name.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["list view", "accessible", "outline", "tree list"],
    selectionCriteria: {
      "item.default": "Default.",
      "item.current": "When selected.",
    },
    usage: {
      useCases: ["Use the tree without the canvas"],
      commonPatterns: [
        {
          name: "Toggle",
          composition: "SegmentedControl(Canvas / List) > ListView",
        },
      ],
      antiPatterns: [
        {
          scenario: "Leaving cards out of the list view",
          reason: "It must match the canvas.",
          alternative: "List every card.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
