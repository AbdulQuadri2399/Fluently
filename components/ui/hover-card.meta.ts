import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./hover-card.tokens.json";

/** HoverCard's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const hoverCardMeta = {
  component: {
    name: "HoverCard",
    category: "molecules",
    type: "display",
    description:
      "A small preview card above its trigger: after a 300 ms wait on hover, at once on keyboard focus, rising 4 px over 150 ms. Pure CSS. A preview only: the trigger's own name must say the same.",
    path: "components/ui/hover-card.tsx",
    status: "built",
  },
  props: {
    trigger: {
      type: "ReactNode",
      description: "A focusable element (link or button).",
      required: true,
    },
    children: {
      type: "ReactNode",
      description: "The preview: a title line, then HoverCardDetail.",
      required: true,
    },
  },
  variants: {
    axes: {
      content: ["title", "title-and-detail"],
    },
    purpose: {
      "content.title": "Just a name.",
      "content.title-and-detail": "A name and one muted line (kind, authors, year).",
    },
  },
  relationships: {
    commonPartners: ["Citation marker"],
    role: "none (aria-hidden preview)",
    keyboardSupport: "Shows while the trigger has focus; no focus inside it.",
    screenReader: "Hidden; the trigger's aria-label carries the same words.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["hover card", "popover", "preview", "peek", "tooltip card"],
    selectionCriteria: {
      "content.title": "Short previews.",
      "content.title-and-detail": "Citation previews.",
    },
    usage: {
      useCases: ["Preview a source behind a citation number"],
      commonPatterns: [
        {
          name: "Citation",
          composition: "CitationMarker = HoverCard(trigger <a>, title + HoverCardDetail)",
        },
      ],
      antiPatterns: [
        {
          scenario: "Buttons or links inside a hover card",
          reason: "It can't be reached by keyboard and closes when the pointer leaves.",
          alternative: "Open a Dialog or Side panel instead.",
        },
        {
          scenario: "Information only in the hover card",
          reason: "Touch users never see it.",
          alternative: "Put the essentials in the trigger's name or on the page.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
