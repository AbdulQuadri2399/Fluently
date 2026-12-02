import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./ReportView.tokens.json";

/** ReportLayout's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const reportLayoutMeta = {
  component: {
    name: "ReportLayout",
    category: "organisms",
    type: "container",
    description:
      "The Audit Report: a 680 px reading column with numbered sections, findings with strength tags and citations, gaps, and references at the end. Marks itself out of date when the tree has changed.",
    path: "components/report/ReportView.tsx",
    status: "built",
  },
  props: {
    report: {
      type: "Report",
      description: "The report data.",
      required: true,
    },
    canvasHref: {
      type: "string",
      description: "Back to the canvas.",
      required: true,
    },
    citationsHref: {
      type: "string",
      description: "The citation check page.",
      required: true,
    },
    actions: {
      type: "ReactNode",
      description: "Download menu.",
    },
  },
  variants: {
    axes: {
      state: ["current", "stale", "not-yet"],
    },
    purpose: {
      "state.current": "The report.",
      "state.stale": "With a note that the tree changed since.",
      "state.not-yet": "Nothing to report until research finishes.",
    },
  },
  relationships: {
    requires: ["Citation marker", "Reference list", "Strength tag"],
    role: "article with sections",
    keyboardSupport: "Citation numbers jump to their reference; Back returns.",
    screenReader: 'Sections are headings; citations read as "Source n: title".',
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["report", "document", "reading", "audit report", "article"],
    selectionCriteria: {
      "state.current": "Default.",
      "state.stale": "After changes.",
      "state.not-yet": "Before research.",
    },
    usage: {
      useCases: ["Read and share the Audit Report"],
      commonPatterns: [
        {
          name: "Report",
          composition: "ReportLayout > sections + CitationMarker + ReferenceList",
        },
      ],
      antiPatterns: [
        {
          scenario: "Wider than 680 px",
          reason: "Long lines are hard to read.",
          alternative: "Keep the reading column.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
