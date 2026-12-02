import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./select.tokens.json";

/** Select's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const selectMeta = {
  component: {
    name: "Select",
    category: "atoms",
    type: "input",
    description:
      "Pick one value from a list in a form, using the browser's own select styled like Text field, so it works with every keyboard and screen reader.",
    path: "components/ui/select.tsx",
    status: "built",
  },
  props: {
    value: {
      type: "string",
      description: "The chosen value.",
    },
    onChange: {
      type: "(event) => void",
      description: "Called when the choice changes.",
    },
    size: {
      type: "enum",
      description: "36 px, or 32 px in dense rows.",
      values: ["default", "sm"],
      default: "default",
    },
    children: {
      type: "option elements",
      description: "The options; a first empty option names what to choose.",
      required: true,
    },
  },
  variants: {
    axes: {
      size: ["default", "sm"],
    },
    purpose: {
      "size.default": "Forms.",
      "size.sm": "Dense rows next to small buttons.",
    },
  },
  relationships: {
    requires: ["Label or aria-label"],
    commonPartners: ["Label", "FieldHelp"],
    role: "combobox (native select)",
    keyboardSupport: "Native: arrow keys change, typing jumps, Alt+↓ opens.",
    screenReader: "Native: announces label, value and position.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["select", "dropdown", "picker", "choose", "options"],
    selectionCriteria: {
      "size.default": "Default.",
      "size.sm": "Card actions and table rows.",
    },
    usage: {
      useCases: [
        "Sector on the brief",
        "AI model per stage in settings",
        "Add a connection on a card",
      ],
      commonPatterns: [
        {
          name: "Field",
          composition: "Label + Select + FieldHelp",
        },
      ],
      antiPatterns: [
        {
          scenario: "A select with 2 or 3 options",
          reason: "Hides choices people could see at once.",
          alternative: "Use Radio group or Segmented control.",
        },
        {
          scenario: "A select to run an action",
          reason: "Selects choose values.",
          alternative: "Use Menu.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
