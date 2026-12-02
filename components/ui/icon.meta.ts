import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./icon.tokens.json";

/** Icon's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const iconMeta = {
  component: {
    name: "Icon",
    category: "atoms",
    type: "display",
    description:
      "The icon set: Phosphor, regular weight, drawn in the text colour around it, in three sizes. Decorative unless a label is given; an icon never carries meaning alone.",
    path: "components/ui/icon.tsx",
    status: "built",
  },
  props: {
    icon: {
      type: "Phosphor icon",
      description: "Which glyph.",
      required: true,
    },
    size: {
      type: "enum",
      description: "14, 16 or 20 px.",
      values: ["sm", "md", "lg"],
      default: "md",
    },
    label: {
      type: "string",
      description: "Only when the icon stands alone and means something.",
    },
  },
  variants: {
    axes: {
      size: ["sm", "md", "lg"],
    },
    purpose: {
      "size.sm": "Inside small controls and tags (14 px).",
      "size.md": "Default (16 px).",
      "size.lg": "Empty states and headers (20 px).",
    },
  },
  relationships: {
    commonPartners: ["Button", "Icon button", "Badge"],
    role: "img when labelled; otherwise hidden",
    keyboardSupport: "Not focusable.",
    screenReader: "Hidden unless labelled.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["icon", "glyph", "phosphor", "symbol"],
    selectionCriteria: {
      "size.sm": "Dense places.",
      "size.md": "Everywhere else.",
      "size.lg": "Large, sparse areas.",
    },
    usage: {
      useCases: ["Every icon in the app"],
      commonPatterns: [
        {
          name: "Button with icon",
          composition: "Button > Icon(sm) + label",
        },
      ],
      antiPatterns: [
        {
          scenario: "Mixing icon sets or weights",
          reason: "It looks careless.",
          alternative: "Phosphor regular only.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
