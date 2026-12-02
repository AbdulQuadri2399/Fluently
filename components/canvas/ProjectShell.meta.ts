import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./ProjectShell.tokens.json";

/** ProjectHeader's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const projectHeaderMeta = {
  component: {
    name: "ProjectHeader",
    category: "organisms",
    type: "navigation",
    description:
      "The top of a project: name, mode · channel, toolkit version, AI spend, the project menu, and the Canvas / Brief / Report tabs (links). Also signs people back in on the spot if their session ends.",
    path: "components/canvas/ProjectShell.tsx",
    status: "built",
  },
  props: {
    header: {
      type: "HeaderInfo",
      description: "The project's facts.",
      required: true,
    },
    children: {
      type: "ReactNode",
      description: "The tab's page.",
      required: true,
    },
    projectActions: {
      type: "ProjectMenuActions",
      description: "Rename, archive, delete.",
    },
  },
  variants: {
    axes: {
      tab: ["canvas", "brief", "report"],
    },
    purpose: {
      "tab.canvas": "The tree.",
      "tab.brief": "Objectives and uploads.",
      "tab.report": "The Audit Report.",
    },
  },
  relationships: {
    requires: ["Menu", "Icon button"],
    commonPartners: ["Decision bar", "Side panel"],
    exposesState: ["aria-current=page on the open tab"],
    role: "header with a navigation of links",
    keyboardSupport: "Tab through the tabs (links) and menu.",
    screenReader: "Project name as heading; tabs as links with the current one marked.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["project header", "tabs", "project nav", "breadcrumb"],
    selectionCriteria: {
      "tab.canvas": "Default after the brief is approved.",
      "tab.brief": "Before approval.",
      "tab.report": "After research.",
    },
    usage: {
      useCases: ["Every project page"],
      commonPatterns: [
        {
          name: "Project",
          composition: "ProjectHeader > tabs + page",
        },
      ],
      antiPatterns: [
        {
          scenario: "Using Tabs (buttons) for Canvas / Brief / Report",
          reason: "They are pages with addresses.",
          alternative: "Keep them links.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
