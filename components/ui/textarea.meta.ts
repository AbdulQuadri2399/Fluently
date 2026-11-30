import type { ComponentMeta } from "@/lib/design-system/schema";

/** TextArea's description for AI agents (specs/design-system/05, 06-motion.md). */
export const textAreaMeta = {
  component: {
    name: "TextArea",
    category: "atoms",
    type: "input",
    description: "A multi-line text input, at least 96 px tall. Same rules as TextField.",
    path: "components/ui/textarea.tsx",
    status: "built",
    figma: {
      nodeId: null,
    },
  },
  props: {
    rows: {
      type: "number",
      description: "Starting height in lines.",
    },
    "aria-invalid": {
      type: "boolean",
      description: "Value failed a check; pair with an error message.",
    },
  },
  variants: {
    axes: {
      state: ["default", "invalid"],
    },
    purpose: {
      "state.default": "Field border at 3:1 contrast.",
      "state.invalid": "Red border plus a message in words.",
    },
  },
  relationships: {
    requires: ["Label"],
    commonPartners: ["Label", "Help text", "Error message", "CoachedField"],
    role: "textbox (multi-line)",
    keyboardSupport: "Tab to focus; Enter adds a line.",
    screenReader: "Announced by its label; help and error read via aria-describedby.",
  },
  tokens: {
    color: {
      bg: "text-area.bg",
      fg: "text-area.fg",
      placeholder: "text-area.placeholder",
      border: "text-area.border",
      "border-invalid": "text-area.border-invalid",
      "focus-ring": "text-area.focus-ring",
    },
    spacing: {
      "min-height": "text-area.min-height",
      "padding-x": "text-area.padding-x",
      "padding-y": "text-area.padding-y",
    },
    border: {
      radius: "text-area.radius",
    },
    typography: {
      "font-size": "text-area.font-size",
    },
  },
  aiHints: {
    priority: "medium",
    keywords: ["textarea", "multi-line", "notes", "description", "competitors"],
    selectionCriteria: {
      "state.default": "Answers longer than a line (objectives, audience, competitors).",
      "state.invalid": "After a check fails.",
    },
    usage: {
      useCases: ["Audience and context", "Competitors, one per line", "Pasted email HTML"],
      commonPatterns: [
        {
          name: "Labelled area with a line limit",
          composition: 'Label + TextArea + help text ("Up to five, one per line")',
        },
      ],
      antiPatterns: [
        {
          scenario: "Using a TextArea for a single value",
          reason: "It suggests a long answer is expected.",
          alternative: "Use TextField.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
