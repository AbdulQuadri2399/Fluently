import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./CoachedField.tokens.json";

/** CoachedField's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const coachedFieldMeta = {
  component: {
    name: "CoachedField",
    category: "organisms",
    type: "input",
    description:
      "A brief field with an AI coach (AC8.2 to AC8.5): a text area, then, after leaving it, a suggestion card under it with Use this, Edit or Keep mine. The person's words are never changed without a choice.",
    path: "components/intake/CoachedField.tsx",
    status: "built",
  },
  props: {
    field: {
      type: "Field",
      description: "Which brief field.",
      required: true,
    },
    value: {
      type: "string",
      description: "The text.",
      required: true,
    },
    coach: {
      type: "CoachState",
      description: "idle, loading, unavailable or suggestion.",
      required: true,
    },
    onUse: {
      type: "() => void",
      description: "Replace with the suggestion.",
      required: true,
    },
    onEdit: {
      type: "() => void",
      description: "Put the suggestion in the box to edit.",
      required: true,
    },
    onKeep: {
      type: "() => void",
      description: "Keep the person's words.",
      required: true,
    },
  },
  variants: {
    axes: {
      coach: ["idle", "loading", "suggestion", "unavailable"],
    },
    purpose: {
      "coach.idle": "Just the field.",
      "coach.loading": "A quiet note that a suggestion is coming.",
      "coach.suggestion": "A suggestion card under the field with three choices.",
      "coach.unavailable": "The coach couldn't help; the field works as normal.",
    },
  },
  relationships: {
    requires: ["Label", "Text area", "Button"],
    commonPartners: ["Brief page"],
    role: "group: label, textbox, then a region for the suggestion",
    keyboardSupport: "Tab from the field reaches Use this, Edit, Keep mine.",
    screenReader: "The suggestion is announced politely when it appears.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["coach", "ai suggestion", "assist", "rewrite", "brief field"],
    selectionCriteria: {
      "coach.idle": "Before leaving the field.",
      "coach.loading": "Right after leaving it.",
      "coach.suggestion": "When the coach returns a rewrite.",
      "coach.unavailable": "When the AI call fails.",
    },
    usage: {
      useCases: ["Objectives on the brief"],
      commonPatterns: [
        {
          name: "Brief",
          composition: "CoachedField × each brief question",
        },
      ],
      antiPatterns: [
        {
          scenario: "Replacing the person's text automatically",
          reason: "They lose their words and trust.",
          alternative: "Offer the suggestion with a choice.",
        },
        {
          scenario: "Showing suggestions while typing",
          reason: "It interrupts.",
          alternative: "Wait until they leave the field.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
