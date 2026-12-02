import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./Sidebar.tokens.json";

/** Sidebar's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const sidebarMeta = {
  component: {
    name: "Sidebar",
    category: "organisms",
    type: "navigation",
    description:
      "The global sidebar: product name, search, New project, Projects and Toolkit links, recent projects, help, and the account menu. Expanded or collapsed (icons with tooltips).",
    path: "components/shell/Sidebar.tsx",
    status: "built",
  },
  props: {
    email: {
      type: "string",
      description: "For the account menu.",
      required: true,
    },
    projects: {
      type: "SidebarProject[]",
      description: "Recent projects.",
      required: true,
    },
    signOut: {
      type: "() => Promise<void>",
      description: "Signs out.",
      required: true,
    },
    onHelp: {
      type: "() => void",
      description: "Opens the introduction.",
      required: true,
    },
  },
  variants: {
    axes: {
      state: ["expanded", "collapsed"],
    },
    purpose: {
      "state.expanded": "Labels shown.",
      "state.collapsed": "Icons only, names in tooltips.",
    },
  },
  relationships: {
    mustBeChildOf: ["AppShell"],
    requires: ["Menu (account)", "Avatar"],
    exposesState: ["aria-current on the current link"],
    role: "navigation",
    keyboardSupport: 'Tab through links; "/" focuses search.',
    screenReader: "A navigation landmark; the current page is marked.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["sidebar", "navigation", "nav", "menu", "drawer"],
    selectionCriteria: {
      "state.expanded": "Default.",
      "state.collapsed": "When the person wants room.",
    },
    usage: {
      useCases: ["Move between projects, toolkit and settings"],
      commonPatterns: [
        {
          name: "Shell",
          composition: "AppShell > Sidebar + page",
        },
      ],
      antiPatterns: [
        {
          scenario: "Page actions in the sidebar",
          reason: "The sidebar is for going places.",
          alternative: "Put actions in the Page header.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
