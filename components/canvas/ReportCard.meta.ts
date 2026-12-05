import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./ReportCard.tokens.json";

/** ReportCard's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const reportCardMeta = {
  component: {
    name: "ReportCard",
    category: "molecules",
    type: "navigation",
    description:
      "The Audit Report on the canvas (AC33.9): one solid ink card at the bottom of the Themes lane, under a dotted divider, below the themes it is built from. Opening it goes to the Report tab. Not a stored card: it can't be edited, moved or deleted.",
    path: "components/canvas/ReportCard.tsx",
    status: "built",
  },
  props: {
    data: {
      type: "{ href, title, summary, open }",
      description: "Where it goes and its words, from 03 (canvasCopy.reportCard).",
      required: true,
    },
  },
  variants: {
    axes: {
      state: ["ready"],
    },
    purpose: {
      "state.ready": "Shown once the project has themes.",
    },
  },
  relationships: {
    mustBeChildOf: ["Lane (Themes)"],
    commonPartners: ["Lane divider", "Tree card (theme)"],
    role: "group with a link",
    keyboardSupport: "Tab reaches Open the report; Enter follows it.",
    screenReader: "Reads the title, the counts and the link.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["report", "output", "audit report", "summary card"],
    selectionCriteria: {
      "state.ready": "Automatic: the canvas adds it when there are themes.",
    },
    usage: {
      useCases: ["Show on the tree that the report is built from the themes"],
      commonPatterns: [
        {
          name: "Themes lane",
          composition: "Tree cards (themes), then LaneDivider(Audit Report), then ReportCard",
        },
      ],
      antiPatterns: [
        {
          scenario: "More than one report card",
          reason: "There is one report per project.",
          alternative: "One card; the Report tab has the rest.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
