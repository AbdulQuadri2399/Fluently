import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./icon-button.tokens.json";

/** IconButton's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const iconButtonMeta = {
  component: {
    name: "IconButton",
    category: "atoms",
    type: "interactive",
    description:
      "An icon-only action for well-known actions (close, more, expand, zoom) with the two things it must have: a spoken name and a tooltip with the same words. Built on Button, so it has no tokens of its own.",
    path: "components/ui/icon-button.tsx",
    status: "built",
  },
  props: {
    label: {
      type: "string",
      description: "The spoken name and tooltip text.",
      required: true,
    },
    icon: {
      type: "ReactNode",
      description: "A Phosphor icon, aria-hidden.",
      required: true,
    },
    variant: {
      type: "enum",
      description: "Quiet or outlined.",
      values: ["ghost", "secondary"],
      default: "ghost",
    },
    tooltip: {
      type: "boolean",
      description: "Show the tooltip (turn off only inside another trigger that has one).",
      default: true,
    },
  },
  variants: {
    axes: {
      variant: ["ghost", "secondary"],
    },
    purpose: {
      "variant.ghost": "Quiet: in toolbars, card corners, menus.",
      "variant.secondary": "Outlined: when it needs to be found on a busy surface.",
    },
  },
  relationships: {
    requires: ["Button", "Tooltip"],
    commonPartners: ["Menu (as trigger)", "Dialog (close)", "Canvas controls"],
    role: "button",
    keyboardSupport: "Tab to focus; Enter or Space activates; the tooltip shows on focus.",
    screenReader: "Read by its label.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "high",
    keywords: ["icon button", "close", "more", "kebab", "toolbar button"],
    selectionCriteria: {
      "variant.ghost": "Default.",
      "variant.secondary": "Standing alone on a plain area.",
    },
    usage: {
      useCases: ["Project ⋯ menu", "Close a panel"],
      commonPatterns: [
        {
          name: "Overflow menu",
          composition: "Menu > DropdownMenuTrigger(asChild) > IconButton(label, ⋯)",
        },
      ],
      antiPatterns: [
        {
          scenario: "An icon button for the main action",
          reason: "The main action needs words.",
          alternative: "Use Button(primary).",
        },
        {
          scenario: "An unfamiliar icon with no words",
          reason: "People guess.",
          alternative: "Use Button with a label.",
        },
        {
          scenario: "A delete icon button",
          reason: "Destructive actions must say what they destroy.",
          alternative: "Use a Menu danger item or Button(danger) with words.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
