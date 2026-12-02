import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./tooltip.tokens.json";

/** Tooltip for AI agents (04 section 4; 06-motion.md). */
export const tooltipMeta = {
  component: {
    name: "Tooltip",
    category: "atoms",
    type: "display",
    description:
      "A small dark label naming an icon-only control or explaining a blocked one. Appears after 300 ms on hover, at once on keyboard focus.",
    path: "components/ui/tooltip.tsx",
    status: "built",
  },
  props: {
    TooltipTrigger: {
      type: "ReactNode (asChild)",
      required: true,
      description: "A focusable control.",
    },
    TooltipContent: {
      type: "string",
      required: true,
      description: "A few words; the same as the control's spoken name.",
    },
    side: {
      type: "enum",
      values: ["top", "right", "bottom", "left"],
      default: "top",
      description: "Where it appears.",
    },
  },
  variants: {
    axes: { content: ["name", "reason"] },
    purpose: {
      "content.name": "Names an icon-only control (Zoom in).",
      "content.reason": "Says why a control is blocked (Button disabledReason).",
    },
  },
  relationships: {
    commonPartners: ["Icon button", "Button (disabledReason)", "Status circle"],
    role: "tooltip",
    keyboardSupport: "Shows when the trigger is focused, hides on Esc or blur.",
    screenReader: "Read as the trigger's description.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["tooltip", "hint", "hover", "label", "title"],
    selectionCriteria: {
      "content.name": "Every icon-only control.",
      "content.reason": "Every blocked control.",
    },
    usage: {
      useCases: ["Name the zoom buttons", "Explain why Start research is blocked"],
      commonPatterns: [
        {
          name: "Icon button",
          composition: "Tooltip > TooltipTrigger(Icon button aria-label=X) + TooltipContent(X)",
        },
      ],
      antiPatterns: [
        {
          scenario: "Important information only in a tooltip",
          reason: "Touch and many keyboard users never see it.",
          alternative: "Put it on the page.",
        },
        {
          scenario: "Links or buttons inside a tooltip",
          reason: "It closes when the pointer moves.",
          alternative: "Use a Popover or hover card.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
