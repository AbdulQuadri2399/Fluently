import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./checkbox.tokens.json";

/** Checkbox for AI agents (04 section 2). */
export const checkboxMeta = {
  component: {
    name: "Checkbox",
    category: "atoms",
    type: "input",
    description:
      "Turns one option on or off, or picks several from a list (selecting opportunities). Takes effect on save, not at once.",
    path: "components/ui/checkbox.tsx",
    status: "built",
  },
  props: {
    checked: {
      type: "boolean | 'indeterminate'",
      description: "On, off, or mixed (some of a group).",
    },
    onCheckedChange: { type: "(checked) => void", description: "Called when toggled." },
    disabled: { type: "boolean", default: false, description: "Rare; explain why nearby." },
  },
  variants: {
    axes: { state: ["unchecked", "checked", "mixed"] },
    purpose: {
      "state.unchecked": "Off.",
      "state.checked": "On: filled ink with a tick.",
      "state.mixed": "A parent where only some children are on.",
    },
  },
  relationships: {
    requires: ["Label"],
    exposesState: ["data-state", "aria-checked"],
    role: "checkbox",
    keyboardSupport:
      "Tab to focus; Space toggles. The 20 px box sits in a label row at least 24 px tall (DS11).",
    screenReader: "Announced with its label and whether it's checked, not checked or mixed.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["checkbox", "tick", "select", "multi-select", "option"],
    selectionCriteria: {
      "state.unchecked": "Default unless the person chose it before.",
      "state.checked": "When the option is on.",
      "state.mixed": "Only for a parent of a group.",
    },
    usage: {
      useCases: ["Choose opportunities at the decision bar", "Load this email's images"],
      commonPatterns: [{ name: "Option", composition: "Checkbox + Label in one row" }],
      antiPatterns: [
        {
          scenario: "A checkbox that changes something immediately",
          reason: "Checkboxes imply a later save.",
          alternative: "Use Switch for instant settings.",
        },
        {
          scenario: "Checkboxes for one-of-many choices",
          reason: "People can tick several.",
          alternative: "Use Radio group.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
