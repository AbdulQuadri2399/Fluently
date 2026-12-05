import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./EvidenceKind.tokens.json";

/** EvidenceKind's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const evidenceKindMeta = {
  component: {
    name: "EvidenceKind",
    category: "atoms",
    type: "display",
    description:
      "What kind of evidence a finding or theme rests on (DS28): an outline-only label with an icon on the left. Qualitative (speech bubble: what people say), quantitative (bar chart: what was measured) or mixed (pie: both).",
    path: "components/canvas/EvidenceKind.tsx",
    status: "built",
  },
  props: {
    kind: {
      type: "enum",
      description: "Which kind.",
      values: ["qualitative", "quantitative", "mixed"],
      required: true,
    },
    label: {
      type: "string",
      description: "The word, from 03 (canvasCopy.evidenceKind).",
      required: true,
    },
  },
  variants: {
    axes: {
      kind: ["qualitative", "quantitative", "mixed"],
    },
    purpose: {
      "kind.qualitative":
        "All its sources are what people say: reviews, forums, interviews, quotes.",
      "kind.quantitative": "All its sources are measured: data, experiments, measured email facts.",
      "kind.mixed": "Some of each.",
    },
  },
  relationships: {
    commonPartners: ["Strength tag", "Tree card", "Findings list"],
    role: "none (inline text)",
    keyboardSupport: "Not focusable.",
    screenReader: "Read as its word; the icon is hidden.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["qualitative", "quantitative", "mixed", "evidence type", "label", "ghost pill"],
    selectionCriteria: {
      "kind.qualitative": "Every source labelled qualitative.",
      "kind.quantitative": "Every source labelled quantitative.",
      "kind.mixed": "Sources of both kinds.",
    },
    usage: {
      useCases: ["Findings and themes on the canvas"],
      commonPatterns: [
        {
          name: "Card tags",
          composition: "EvidenceKind + StrengthTag in the tags row",
        },
      ],
      antiPatterns: [
        {
          scenario: "A filled pill for the evidence kind",
          reason: "It competes with strength and status, which are the judgements.",
          alternative: "Keep it outline only.",
        },
        {
          scenario: "Showing kind for AI-only inference",
          reason: "There are no sources to classify.",
          alternative: "Leave the label off.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
