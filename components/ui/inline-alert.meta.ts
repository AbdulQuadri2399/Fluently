import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./inline-alert.tokens.json";

/** InlineAlert's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const inlineAlertMeta = {
  component: {
    name: "InlineAlert",
    category: "molecules",
    type: "display",
    description:
      "A message inside a form, dialog or section about what just happened there: an error that stopped the action (announced), a warning, or a note. The words carry the meaning; icon and colour repeat it.",
    path: "components/ui/inline-alert.tsx",
    status: "built",
  },
  props: {
    tone: {
      type: "enum",
      description: "Error, warning or note.",
      values: ["error", "warning", "info"],
      default: "error",
    },
    boxed: {
      type: "boolean",
      description: "A pale background, for a form-level error at the top of a dialog.",
      default: false,
    },
    children: {
      type: "ReactNode",
      description: "What happened and what to do, from 03.",
      required: true,
    },
  },
  variants: {
    axes: {
      tone: ["error", "warning", "info"],
    },
    purpose: {
      "tone.error": "The action failed and nothing changed.",
      "tone.warning": "It worked, with something to check.",
      "tone.info": "A neutral note about this area.",
    },
  },
  relationships: {
    commonPartners: ["Dialog", "Form", "Button"],
    exposesState: ["data-tone"],
    role: "alert (error) or status",
    keyboardSupport: "Not focusable.",
    screenReader: "Errors are announced at once; others politely.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "high",
    keywords: ["alert", "error", "inline error", "message", "warning", "notice"],
    selectionCriteria: {
      "tone.error": "Saving, uploading or signing in failed.",
      "tone.warning": "Partial success.",
      "tone.info": "Context people may need.",
    },
    usage: {
      useCases: ["Couldn't add this email", "Sign-in details not recognised", "Export didn't work"],
      commonPatterns: [
        {
          name: "Form error",
          composition: "Dialog > InlineAlert(error, boxed) above the fields + footer Buttons",
        },
      ],
      antiPatterns: [
        {
          scenario: "An error shown only in red, with no words about what to do",
          reason: "People can't recover.",
          alternative: "Say what failed and the next step.",
        },
        {
          scenario: "An inline alert for a single field's problem",
          reason: "It's not next to the field.",
          alternative: "Use FieldHelp tone=error under the field.",
        },
        {
          scenario: "Using a Toast for an error inside a dialog",
          reason: "The toast disappears and isn't where people look.",
          alternative: "InlineAlert inside the dialog.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
