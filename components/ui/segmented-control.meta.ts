import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./segmented-control.tokens.json";

/** SegmentedControl's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const segmentedControlMeta = {
  component: {
    name: "SegmentedControl",
    category: "molecules",
    type: "interactive",
    description:
      "Two to four mutually exclusive views of the same content side by side (Canvas / List; Active / Archived). The chosen one sits raised on a white chip.",
    path: "components/ui/segmented-control.tsx",
    status: "built",
  },
  props: {
    label: {
      type: "string",
      description: "The group's spoken name.",
      required: true,
    },
    options: {
      type: "{ value, label, icon? }[]",
      description: "2 to 4 options.",
      required: true,
    },
    value: {
      type: "string",
      description: "The chosen option.",
      required: true,
    },
    onChange: {
      type: "(value) => void",
      description: "Called with the new value.",
      required: true,
    },
  },
  variants: {
    axes: {
      options: ["two", "three-or-four"],
    },
    purpose: {
      "options.two": "A pair of views, the common case.",
      "options.three-or-four": "A few views; never more than four.",
    },
  },
  relationships: {
    commonPartners: ["Search field", "Table"],
    exposesState: ["aria-pressed on each option"],
    role: "group of toggle buttons",
    keyboardSupport:
      "Tab to each option; Enter or Space chooses. Switching doesn't animate (DS20).",
    screenReader: "The group label, then each option as pressed or not pressed.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["segmented control", "toggle", "view switch", "filter", "button group"],
    selectionCriteria: {
      "options.two": "Canvas / List, Active / Archived.",
      "options.three-or-four": "Only when every option is a short word.",
    },
    usage: {
      useCases: ["Canvas or list view", "Active or archived projects"],
      commonPatterns: [
        {
          name: "List toolbar",
          composition: "SearchField + SegmentedControl(Active / Archived)",
        },
      ],
      antiPatterns: [
        {
          scenario: "Options that lead to different pages",
          reason: "That's navigation.",
          alternative: "Use Tabs or links.",
        },
        {
          scenario: "More than four options",
          reason: "Too cramped to read.",
          alternative: "Use Select.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
