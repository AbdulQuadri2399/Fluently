import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./DashedEdge.tokens.json";

/** Connector's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const connectorMeta = {
  component: {
    name: "Connector",
    category: "atoms",
    type: "display",
    description:
      "The line between two tree cards, with a small circle at the receiving end. Solid for links people have (DS10); dashed when AI-suggested or while a stage runs along it (the dashes flow). Ink and thicker on a traced path.",
    path: "components/canvas/DashedEdge.tsx",
    status: "built",
  },
  props: {
    "data.traced": {
      type: "boolean",
      description: "On the traced path.",
      default: false,
    },
    "data.running": {
      type: "boolean",
      description: "A stage is building the card it feeds.",
      default: false,
    },
    "data.suggested": {
      type: "boolean",
      description: "Proposed by AI, not yet accepted.",
      default: false,
    },
  },
  variants: {
    axes: {
      style: ["solid", "dashed"],
      emphasis: ["normal", "traced"],
    },
    purpose: {
      "style.solid": "An accepted link.",
      "style.dashed": "AI-suggested, or running.",
      "emphasis.normal": "Grey connector line.",
      "emphasis.traced": "Ink, 1.75 px, on the evidence path.",
    },
  },
  relationships: {
    commonPartners: ["Tree card", "Lane"],
    exposesState: ["data-style"],
    role: "none (decorative); the list view states connections",
    keyboardSupport: "Not focusable.",
    screenReader: "Hidden; connections are listed in the side panel and list view.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["edge", "connector", "line", "link", "arrow"],
    selectionCriteria: {
      "style.solid": "Default.",
      "style.dashed": "suggested or running.",
      "emphasis.normal": "Default.",
      "emphasis.traced": "While tracing.",
    },
    usage: {
      useCases: ["Lines between cards"],
      commonPatterns: [
        {
          name: "Tree",
          composition: "Tree card → Connector → Tree card",
        },
      ],
      antiPatterns: [
        {
          scenario: "Dashed lines for every link",
          reason: "Dashes mean suggested (DS10).",
          alternative: "Solid unless suggested or running.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
