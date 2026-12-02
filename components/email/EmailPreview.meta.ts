import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./EmailPreview.tokens.json";

/** EmailPreview's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const emailPreviewMeta = {
  component: {
    name: "EmailPreview",
    category: "organisms",
    type: "display",
    description:
      "The email as a mail app shows it, inside the phone: sandboxed, no scripts, no network (D38), with a dashed line at the end of the first screen and an images on/off switch; plus the preheader and buttons above.",
    path: "components/email/EmailPreview.tsx",
    status: "built",
  },
  props: {
    html: {
      type: "string",
      description: "The email's HTML.",
      required: true,
    },
    subject: {
      type: "string",
      description: "Subject line.",
      required: true,
    },
    width: {
      type: "number",
      description: "The phone width.",
      required: true,
    },
    images: {
      type: "boolean",
      description: "Load the email's images.",
      required: true,
    },
  },
  variants: {
    axes: {
      images: ["on", "off"],
    },
    purpose: {
      "images.on": "As most people see it.",
      "images.off": "As people with images blocked see it.",
    },
  },
  relationships: {
    requires: ["Phone frame"],
    commonPartners: ["Link list", "Measured facts list"],
    role: "iframe with a title",
    keyboardSupport: "The email scrolls with the keyboard.",
    screenReader: "The frame is named by the subject.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["email preview", "render", "iframe", "html email"],
    selectionCriteria: {
      "images.on": "Default after people allow it.",
      "images.off": "Default (privacy).",
    },
    usage: {
      useCases: ["Expanded email card", "Preview from the brief"],
      commonPatterns: [
        {
          name: "Email",
          composition: "PhoneFrame > EmailPreview",
        },
      ],
      antiPatterns: [
        {
          scenario: "Running the email's scripts",
          reason: "Unsafe and unrealistic.",
          alternative: "Keep the sandbox.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
