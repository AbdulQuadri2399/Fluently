import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./skeleton.tokens.json";

/** Skeleton for AI agents (04 section 3; DS21 loop curve). */
export const skeletonMeta = {
  component: {
    name: "Skeleton",
    category: "atoms",
    type: "display",
    description:
      "A grey placeholder in the shape of content that is loading (a text line, a card, a table row). Breathes gently; still under reduced motion.",
    path: "components/ui/skeleton.tsx",
    status: "built",
  },
  props: {
    className: { type: "string", description: "Size and shape only (h-4 w-40, rounded-md)." },
  },
  variants: {
    axes: { shape: ["line", "card", "row"] },
    purpose: {
      "shape.line": "A line of text.",
      "shape.card": "A card or panel.",
      "shape.row": "A table or list row.",
    },
  },
  relationships: {
    commonPartners: ["Table", "Tree card", "Empty state"],
    blocksWhen: [
      { when: "the content arrives", effect: "Replaced by the real content with a 120 ms fade." },
    ],
    role: "none (aria-hidden); the region around it sets aria-busy",
    keyboardSupport: "Not focusable.",
    screenReader: "Hidden; announce loading on the container (aria-busy) or with a status line.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["skeleton", "loading", "placeholder", "shimmer"],
    selectionCriteria: {
      "shape.line": "Loading text.",
      "shape.card": "Loading cards.",
      "shape.row": "Loading lists and tables.",
    },
    usage: {
      useCases: ["Projects list while loading", "Email preview while rendering"],
      commonPatterns: [
        { name: "Loading list", composition: "3 × Skeleton(row) inside the list's own layout" },
      ],
      antiPatterns: [
        {
          scenario: "A skeleton for a wait under 300 ms",
          reason: "It flashes.",
          alternative: "Show nothing, or keep the old content.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
