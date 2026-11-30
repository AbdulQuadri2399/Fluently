import type { ComponentMeta } from "@/lib/design-system/schema";

/** TextField's description for AI agents (specs/design-system/05, 06-motion.md). */
export const textFieldMeta = {
  component: {
    name: "TextField",
    category: "atoms",
    type: "input",
    description: "A single-line text input. Pair with a label, help text and an error message.",
    path: "components/ui/input.tsx",
    status: "built",
    figma: {
      nodeId: null,
    },
  },
  props: {
    type: {
      type: "string",
      default: "text",
      description: "Native input type: text, email, password, url, search.",
    },
    "aria-invalid": {
      type: "boolean",
      description:
        "Set when its value fails a check; the border turns red and the message must say why.",
    },
    disabled: {
      type: "boolean",
      description: "Avoid; prefer read-only or explaining why.",
    },
  },
  variants: {
    axes: {
      state: ["default", "invalid", "disabled"],
    },
    purpose: {
      "state.default": "Field border at 3:1 contrast, ink focus ring.",
      "state.invalid": "Red border, with an error message linked by aria-describedby.",
      "state.disabled": "40% opacity; can't be edited.",
    },
  },
  relationships: {
    requires: ["Label"],
    commonPartners: ["Label", "Help text", "Error message", "Form", "CoachedField"],
    exposesState: ["aria-invalid"],
    role: "textbox",
    keyboardSupport: "Tab to focus (2 px ink ring); type to edit.",
    screenReader: "Announced by its label; help and error text read via aria-describedby.",
  },
  tokens: {
    color: {
      bg: "text-field.bg",
      fg: "text-field.fg",
      placeholder: "text-field.placeholder",
      border: "text-field.border",
      "border-invalid": "text-field.border-invalid",
      "focus-ring": "text-field.focus-ring",
    },
    spacing: {
      height: "text-field.height",
      "padding-x": "text-field.padding-x",
    },
    border: {
      radius: "text-field.radius",
    },
    typography: {
      "font-size": "text-field.font-size",
    },
    opacity: {
      "disabled-opacity": "text-field.disabled-opacity",
    },
  },
  aiHints: {
    priority: "high",
    keywords: ["input", "text field", "field", "form", "email", "password", "search"],
    selectionCriteria: {
      "state.default": "Any single-line entry.",
      "state.invalid":
        "After a check fails (on blur or submit), never while typing the first characters.",
      "state.disabled": "Only when the value can't apply at all; otherwise leave it editable.",
    },
    usage: {
      useCases: ["Brief fields", "Sign-in and reset", "Project name", "Search"],
      commonPatterns: [
        {
          name: "Labelled field",
          composition: "Label + TextField + help or error text",
        },
      ],
      antiPatterns: [
        {
          scenario: "A field without a visible label (placeholder only)",
          reason: "The placeholder disappears when typing and isn't a reliable name.",
          alternative: "Always use a Label; placeholder is an example at most.",
        },
        {
          scenario: "An error shown by red border only",
          reason: "Colour alone isn't enough.",
          alternative: "Add the message in words, linked with aria-describedby.",
        },
        {
          scenario: "Shaking the field on error",
          reason: "It reads as being told off and is hard to follow (06-motion.md).",
          alternative: "Fade in the border and message (120 ms).",
        },
        {
          scenario: "A light grey border below 3:1 contrast",
          reason: "People can't tell it's a field (WCAG 1.4.11).",
          alternative: "Use the text-field border token (border.field).",
        },
      ],
    },
  },
} satisfies ComponentMeta;
