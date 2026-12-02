import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./text-link.tokens.json";

/** TextLink's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const textLinkMeta = {
  component: {
    name: "TextLink",
    category: "atoms",
    type: "navigation",
    description:
      "A link to another page or place. Inline links sit in sentences (underlined); standalone links stand on their own line; quiet links are muted, for secondary ways out like Back to the canvas.",
    path: "components/ui/text-link.tsx",
    status: "built",
  },
  props: {
    href: {
      type: "string",
      description: "Where it goes.",
      required: true,
    },
    variant: {
      type: "enum",
      description: "How it sits.",
      values: ["inline", "standalone", "quiet"],
      default: "inline",
    },
    external: {
      type: "boolean",
      description: "Opens another site in a new tab and says so to screen readers.",
      default: false,
    },
  },
  variants: {
    axes: {
      variant: ["inline", "standalone", "quiet"],
    },
    purpose: {
      "variant.inline": "Inside a sentence: ink, underlined.",
      "variant.standalone": "On its own line: ink, underline on hover.",
      "variant.quiet": "Secondary navigation: muted, ink on hover.",
    },
  },
  relationships: {
    commonPartners: ["Citation marker (in-page link)", "Page header"],
    role: "link",
    keyboardSupport: "Tab to focus (visible ring); Enter follows it.",
    screenReader: 'Read as a link with its words; external links add "opens in a new tab".',
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "high",
    keywords: ["link", "anchor", "href", "navigate", "back"],
    selectionCriteria: {
      "variant.inline": "In running text.",
      "variant.standalone": "A link that is the main way on.",
      "variant.quiet": "Back links and minor links.",
    },
    usage: {
      useCases: ["Back to the canvas", "Open the source", "See all citations"],
      commonPatterns: [
        {
          name: "Back link",
          composition: 'TextLink(quiet, "Back to the canvas")',
        },
      ],
      antiPatterns: [
        {
          scenario: "A link styled as a button for an action",
          reason: "Actions and navigation behave differently.",
          alternative: "Use Button for actions, or Button asChild for a button-looking link.",
        },
        {
          scenario: '"Click here" as link words',
          reason: "Links are often read out of context.",
          alternative: "Say where it goes.",
        },
        {
          scenario: "Opening every link in a new tab",
          reason: "It breaks the Back button.",
          alternative: "Only external sites, with external=true.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
