import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./LinkList.tokens.json";

/** LinkList's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const linkListMeta = {
  component: {
    name: "LinkList",
    category: "molecules",
    type: "display",
    description:
      "Every meaningful link in an email: buttons first, then plain links. Each says which it is and, once measured, whether it's above the fold, too small to tap or low contrast.",
    path: "components/email/LinkList.tsx",
    status: "built",
  },
  props: {
    parts: {
      type: "{ ctas, links }",
      description: "From the email's parts.",
      required: true,
    },
    positions: {
      type: "Record<string, LinkPosition>",
      description: "Above or below the fold, once laid out.",
    },
    measured: {
      type: "MeasuredLink[]",
      description: "Tap size and contrast, once measured.",
    },
  },
  variants: {
    axes: {
      link: ["button", "link"],
    },
    purpose: {
      "link.button": "Designed as a button, or standing in as the call to action.",
      "link.link": "A plain text link.",
    },
  },
  relationships: {
    commonPartners: ["Email preview", "Measured facts list"],
    role: "list",
    keyboardSupport: "Not focusable; it describes links.",
    screenReader: "Each row read with its badges in words.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["links", "cta", "buttons", "email links"],
    selectionCriteria: {
      "link.button": "Calls to action.",
      "link.link": "Everything else that leads somewhere.",
    },
    usage: {
      useCases: ["Buttons and links in an email card"],
      commonPatterns: [
        {
          name: "Email parts",
          composition: "Side panel > LinkList",
        },
      ],
      antiPatterns: [
        {
          scenario: "Showing fold position by colour only",
          reason: "Not everyone sees it.",
          alternative: "Use the words above or below the fold.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
