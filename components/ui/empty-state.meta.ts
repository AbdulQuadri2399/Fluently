import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./empty-state.tokens.json";

/** EmptyState's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const emptyStateMeta = {
  component: {
    name: "EmptyState",
    category: "molecules",
    type: "display",
    description:
      "What a list or page shows when there's nothing in it: plain words and at most one action. First use explains and invites; no results offers a way back; error says what failed and offers to try again.",
    path: "components/ui/empty-state.tsx",
    status: "built",
  },
  props: {
    kind: {
      type: "enum",
      description: "Which situation.",
      values: ["first-use", "no-results", "error"],
      default: "first-use",
    },
    title: {
      type: "string",
      description: "First use only: a short heading.",
    },
    children: {
      type: "ReactNode",
      description: "The words, from the screens and wording file (03).",
      required: true,
    },
    action: {
      type: "ReactNode",
      description: "One Button: primary for first use, secondary otherwise.",
    },
  },
  variants: {
    axes: {
      kind: ["first-use", "no-results", "error"],
    },
    purpose: {
      "kind.first-use":
        "Nothing has been made yet: explain what goes here and offer the first step.",
      "kind.no-results": "A search or filter found nothing: say so and offer to clear it.",
      "kind.error": "Loading failed: say so in red words with an icon, announced, with Try again.",
    },
  },
  relationships: {
    commonPartners: ["Button", "Search field", "Table"],
    exposesState: ["data-kind", "role=alert on errors"],
    role: "none, or alert for errors",
    keyboardSupport: "Only its action is focusable.",
    screenReader: "Read as text; the error kind is announced when it appears.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["empty state", "no results", "nothing here", "zero state", "error", "blank"],
    selectionCriteria: {
      "kind.first-use": "A list that is empty because nothing exists yet.",
      "kind.no-results": "A filtered or searched list with no matches.",
      "kind.error": "When the list couldn't load.",
    },
    usage: {
      useCases: ["No projects yet", "No projects match this search", "Projects couldn't load"],
      commonPatterns: [
        {
          name: "First use",
          composition: 'EmptyState(first-use, title) + Button(primary, "New project")',
        },
      ],
      antiPatterns: [
        {
          scenario: "An empty table with headers and no rows",
          reason: "It looks broken.",
          alternative: "Show EmptyState in place of the table.",
        },
        {
          scenario: "Illustrations or jokes in an error state",
          reason: "People need to know what to do, fast.",
          alternative: "Plain words and Try again.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
