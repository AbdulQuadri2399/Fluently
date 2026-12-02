import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./banner.tokens.json";

/** Banner's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const bannerMeta = {
  component: {
    name: "Banner",
    category: "molecules",
    type: "display",
    description:
      "A full-width notice at the top of a page or area about the situation as a whole (no toolkit yet, AI budget nearly used). Icon, words, and at most one action on the right.",
    path: "components/ui/banner.tsx",
    status: "built",
  },
  props: {
    tone: {
      type: "enum",
      description: "Information or a warning.",
      values: ["info", "warning"],
      default: "info",
    },
    children: {
      type: "ReactNode",
      description: "The notice, one or two sentences.",
      required: true,
    },
    action: {
      type: "ReactNode",
      description: "At most one Button (secondary, sm).",
    },
  },
  variants: {
    axes: {
      tone: ["info", "warning"],
    },
    purpose: {
      "tone.info": "Something worth knowing that doesn't block work.",
      "tone.warning": "Something that will block or limit work soon, with what to do.",
    },
  },
  relationships: {
    commonPartners: ["Button (secondary, sm)", "Page header"],
    role: "status",
    keyboardSupport: "Only its action is focusable.",
    screenReader: "Announced politely when it appears; the icon is hidden.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["banner", "notice", "announcement", "warning", "callout"],
    selectionCriteria: {
      "tone.info": "Neutral news about the page.",
      "tone.warning": "A limit or missing setup people should act on.",
    },
    usage: {
      useCases: ["No toolkit uploaded yet", "AI budget nearly used"],
      commonPatterns: [
        {
          name: "Missing setup",
          composition:
            'Banner(warning, "No toolkit yet") + Button(secondary, sm, "Upload toolkit")',
        },
      ],
      antiPatterns: [
        {
          scenario: "A banner for an error in one field or form",
          reason: "It's far from the problem.",
          alternative: "Use Inline alert or FieldHelp next to it.",
        },
        {
          scenario: "Several banners stacked",
          reason: "None of them gets read.",
          alternative: "Show the most important one.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
