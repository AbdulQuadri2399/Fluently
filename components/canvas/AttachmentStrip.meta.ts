import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./AttachmentStrip.tokens.json";

/** AttachmentStrip's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const attachmentStripMeta = {
  component: {
    name: "AttachmentStrip",
    category: "molecules",
    type: "interactive",
    description:
      "A strip along the bottom of a card that has something behind it (an email, screens, sources): says what is attached and that the side panel shows it; clicking opens the panel.",
    path: "components/canvas/AttachmentStrip.tsx",
    status: "built",
  },
  props: {
    Icon: {
      type: "Phosphor icon",
      description: "What kind of thing.",
      required: true,
    },
    phone: {
      type: "boolean",
      description: "Draws a small phone for emails.",
      default: false,
    },
    title: {
      type: "string",
      description: "What is attached.",
      required: true,
    },
    hint: {
      type: "string",
      description: "Where it shows.",
      required: true,
    },
    selected: {
      type: "boolean",
      description: "The card is open in the panel.",
      default: false,
    },
  },
  variants: {
    axes: {
      state: ["open", "showing"],
    },
    purpose: {
      "state.open": "Invites opening the side panel.",
      "state.showing": "The panel already shows it.",
    },
  },
  relationships: {
    mustBeChildOf: ["Tree card"],
    role: "part of the card's button",
    keyboardSupport: "Activates with the card.",
    screenReader: "Read with the card.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["attachment", "asset", "file", "affordance"],
    selectionCriteria: {
      "state.open": "Card not selected.",
      "state.showing": "Card selected.",
    },
    usage: {
      useCases: ["Email cards", "Screens", "Sources"],
      commonPatterns: [
        {
          name: "Card",
          composition: "Tree card > body + AttachmentStrip",
        },
      ],
      antiPatterns: [
        {
          scenario: "A strip on a card with nothing behind it",
          reason: "It promises something that isn't there.",
          alternative: "Only when there's an attachment.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
