import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./radio-group.tokens.json";

/** Radio group for AI agents (04 section 2). */
export const radioGroupMeta = {
  component: {
    name: "RadioGroup",
    category: "molecules",
    type: "input",
    description: "Pick exactly one of 2 to 5 visible options (New project: quick or full audit).",
    path: "components/ui/radio-group.tsx",
    status: "built",
  },
  props: {
    value: { type: "string", description: "The chosen option." },
    onValueChange: { type: "(value) => void", description: "Called when the choice changes." },
    RadioGroupItem: {
      type: "{ value, id }",
      required: true,
      description: "One option; pair with a Label.",
    },
  },
  variants: {
    axes: { style: ["plain", "card"] },
    purpose: {
      "style.plain": "A list of short options with labels.",
      "style.card":
        "Each option is a bordered card with a title and a line of explanation (New project mode).",
    },
  },
  relationships: {
    mustBeParentOf: ["RadioGroupItem"],
    requires: ["Label for each item, and a group label"],
    exposesState: ["data-state"],
    role: "radiogroup, with radio children",
    keyboardSupport: "Tab enters the group at the chosen option; arrow keys move and choose.",
    screenReader: 'Announces the group name, the option and its position ("2 of 3").',
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["radio", "choice", "option", "one of", "mode"],
    selectionCriteria: {
      "style.plain": "Short options that need no explanation.",
      "style.card": "Options with consequences people should compare.",
    },
    usage: {
      useCases: ["Quick or full audit on New project"],
      commonPatterns: [
        { name: "Mode choice", composition: "RadioGroup(card) > 2 items, each Label + muted line" },
      ],
      antiPatterns: [
        {
          scenario: "More than 5 options",
          reason: "Too much to scan.",
          alternative: "Use Select.",
        },
        {
          scenario: "No option chosen by default when one is usual",
          reason: "An extra step for most people.",
          alternative: "Preselect the common choice.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
