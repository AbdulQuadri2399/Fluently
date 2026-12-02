import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./PhoneFrame.tokens.json";

/** PhoneFrame's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const phoneFrameMeta = {
  component: {
    name: "PhoneFrame",
    category: "organisms",
    type: "container",
    description:
      "An iPhone-style mail app around an email (D45): status bar, toolbar, sender, subject, the email scrolling inside, and the bottom bar; a 580 px fold. Its colours are fixed device colours, the same in light and dark, because a real phone doesn't follow Fluently's theme.",
    path: "components/email/PhoneFrame.tsx",
    status: "built",
  },
  props: {
    subject: {
      type: "string",
      description: "The email's subject line.",
      required: true,
    },
    scale: {
      type: "number",
      description: "Shrinks the whole phone to fit.",
      default: 1,
    },
    children: {
      type: "ReactNode",
      description: "The email preview.",
      required: true,
    },
  },
  variants: {
    axes: {
      scale: ["full", "scaled"],
    },
    purpose: {
      "scale.full": "1 to 1, in the side panel.",
      "scale.scaled": "Shrunk, on cards and in dialogs.",
    },
  },
  relationships: {
    commonPartners: ["Email preview", "Measured facts list"],
    role: "figure",
    keyboardSupport:
      "The email inside scrolls with the keyboard; the frame itself isn't focusable.",
    screenReader: "Decorative chrome is hidden; the email is read.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["phone", "device frame", "mockup", "iphone", "mail app"],
    selectionCriteria: {
      "scale.full": "When there's room.",
      "scale.scaled": "When the frame must fit a column.",
    },
    usage: {
      useCases: ["Preview an email as it opens on a phone"],
      commonPatterns: [
        {
          name: "Email",
          composition: "PhoneFrame(subject) > EmailPreviewFrame",
        },
      ],
      antiPatterns: [
        {
          scenario: "Theming the phone's colours",
          reason: "A real phone looks the same whatever Fluently's theme.",
          alternative: "Keep the device.* colours.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
