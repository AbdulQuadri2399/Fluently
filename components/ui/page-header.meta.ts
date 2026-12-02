import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./page-header.tokens.json";

/** PageHeader's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const pageHeaderMeta = {
  component: {
    name: "PageHeader",
    category: "molecules",
    type: "display",
    description:
      "The top of a page: the title (the page's only h1), an optional line of facts under it, and the page's actions on the right, primary last.",
    path: "components/ui/page-header.tsx",
    status: "built",
  },
  props: {
    title: {
      type: "ReactNode",
      description: "The page name, from 03.",
      required: true,
    },
    meta: {
      type: "ReactNode",
      description: "A muted line: counts, dates, owner.",
    },
    actions: {
      type: "ReactNode",
      description: "Buttons: secondary first, one primary last.",
    },
  },
  variants: {
    axes: {
      actions: ["none", "some"],
    },
    purpose: {
      "actions.none": "A page you only read.",
      "actions.some": "A page with things to do; one primary at most.",
    },
  },
  relationships: {
    mustBeParentOf: ["h1"],
    commonPartners: ["Button", "Banner"],
    role: "banner region with a level-1 heading",
    keyboardSupport: "Only the actions are focusable.",
    screenReader: "The title is the page's main heading.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["page header", "title", "heading", "h1", "page actions"],
    selectionCriteria: {
      "actions.none": "Reading pages.",
      "actions.some": "Lists and settings pages.",
    },
    usage: {
      useCases: ["Projects page", "Toolkit page", "Settings page"],
      commonPatterns: [
        {
          name: "List page",
          composition: 'PageHeader(title "Projects", actions Button(primary, "New project"))',
        },
      ],
      antiPatterns: [
        {
          scenario: "Two primary buttons in a page header",
          reason: "People can't tell which moves things forward.",
          alternative: "One primary; others secondary.",
        },
        {
          scenario: "A second h1 elsewhere on the page",
          reason: "Screen-reader users lose the page structure.",
          alternative: "Use h2 for sections.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
