import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./label.tokens.json";

/** Label and help text for AI agents (04 section 2). */
export const labelMeta = {
  component: {
    name: "Label",
    category: "atoms",
    type: "display",
    description:
      "The name above a form field (Label), and the line below it (FieldHelp): help in muted text, or an error in red that says what to fix.",
    path: "components/ui/label.tsx",
    status: "built",
  },
  props: {
    htmlFor: { type: "string", required: true, description: "The id of the field it names." },
    children: {
      type: "ReactNode",
      required: true,
      description: "Words from the screens and wording file (03).",
    },
    "FieldHelp.tone": {
      type: "enum",
      values: ["help", "error"],
      default: "help",
      description: "Help text, or an error message (announced).",
    },
  },
  variants: {
    axes: { tone: ["help", "error"] },
    purpose: {
      "tone.help": "Explains what to type or why it's asked.",
      "tone.error":
        "Says what's wrong and how to fix it, after a submit or when leaving the field.",
    },
  },
  relationships: {
    commonPartners: ["Text field", "Text area", "Select", "Coached field", "Checkbox"],
    exposesState: ["role=alert on errors"],
    role: "label (Label); paragraph or alert (FieldHelp)",
    keyboardSupport: "Clicking the label focuses its field; no focus of its own.",
    screenReader:
      "The field is announced with its label; point aria-describedby at FieldHelp so help and errors are read with it.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "high",
    keywords: ["label", "help text", "hint", "error message", "validation", "form"],
    selectionCriteria: {
      "tone.help": "Only when the label alone leaves doubt.",
      "tone.error":
        "When the value can't be accepted; replace the help line rather than stacking both.",
    },
    usage: {
      useCases: [
        "Name the Subject line field",
        "Explain the HTML or EML file limits",
        "Say the email's HTML is missing",
      ],
      commonPatterns: [
        { name: "Field", composition: "Label + Text field(aria-describedby) + FieldHelp" },
      ],
      antiPatterns: [
        {
          scenario: "Placeholder text used instead of a label",
          reason: "It disappears when typing and is low contrast.",
          alternative: "Always show a Label; use the placeholder only for an example.",
        },
        {
          scenario: "An error shown only as a red border",
          reason: "Colour alone isn't seen by everyone.",
          alternative: "Add FieldHelp tone=error with words.",
        },
        {
          scenario: "Errors in a toast after submitting a form",
          reason: "The toast disappears and isn't next to the problem.",
          alternative: "FieldHelp under each field that needs fixing.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
