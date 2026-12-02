import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./AppShell.tokens.json";

/** AppShell's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const appShellMeta = {
  component: {
    name: "AppShell",
    category: "organisms",
    type: "container",
    description:
      "The signed-in layout: Sidebar on the left, the page on the right, a desktop-only notice below 1024 px, and the first-run introduction.",
    path: "components/shell/AppShell.tsx",
    status: "built",
  },
  props: {
    children: {
      type: "ReactNode",
      description: "The page.",
      required: true,
    },
    email: {
      type: "string",
      description: "The signed-in person's email.",
      required: true,
    },
    projects: {
      type: "SidebarProject[]",
      description: "Recent projects for the sidebar.",
      required: true,
    },
    showOnboarding: {
      type: "boolean",
      description: "Open the introduction on first visit.",
      required: true,
    },
  },
  variants: {
    axes: {
      viewport: ["desktop", "narrow"],
    },
    purpose: {
      "viewport.desktop": "1024 px and wider: sidebar and page.",
      "viewport.narrow": "Below 1024 px: a notice that Fluently needs a larger screen.",
    },
  },
  relationships: {
    mustBeParentOf: ["Sidebar", "page content"],
    role: "layout; the page provides main",
    keyboardSupport: "Sidebar first in the tab order, then the page.",
    screenReader: "Navigation landmark (sidebar) then the page's main.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["layout", "shell", "app frame", "chrome"],
    selectionCriteria: {
      "viewport.desktop": "Automatic.",
      "viewport.narrow": "Automatic.",
    },
    usage: {
      useCases: ["Every signed-in page"],
      commonPatterns: [
        {
          name: "Page",
          composition: "AppShell > Sidebar + PageHeader + content",
        },
      ],
      antiPatterns: [
        {
          scenario: "A second sidebar inside a page",
          reason: "Two navigations compete.",
          alternative: "Use Tabs or a Side panel.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
