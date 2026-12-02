import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./PropertyList.tokens.json";

/** PropertyList's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const propertyListMeta = {
  component: {
    name: "PropertyList",
    category: "molecules",
    type: "display",
    description:
      "Label and value pairs about one thing (a card's type, stage, status, strength) in the side panel. Labels muted in a 110 px column; values wrap.",
    path: "components/canvas/PropertyList.tsx",
    status: "built",
  },
  props: {
    items: {
      type: "[label, value][]",
      description: "The pairs, labels from 03.",
      required: true,
    },
  },
  variants: {
    axes: {
      density: ["comfortable"],
    },
    purpose: {
      "density.comfortable": "10 px between rows; the only density so far.",
    },
  },
  relationships: {
    commonPartners: ["Side panel", "Sheet"],
    role: "description list (dl, dt, dd)",
    keyboardSupport: "Not focusable unless a value contains a link.",
    screenReader: "Each label is read with its value.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["properties", "details", "key value", "metadata", "description list"],
    selectionCriteria: {
      "density.comfortable": "Always.",
    },
    usage: {
      useCases: ["A card's details in the side panel"],
      commonPatterns: [
        {
          name: "Details",
          composition: "Side panel > title + PropertyList",
        },
      ],
      antiPatterns: [
        {
          scenario: "A table for two columns of label and value",
          reason: "Tables imply comparing rows.",
          alternative: "Use PropertyList.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
