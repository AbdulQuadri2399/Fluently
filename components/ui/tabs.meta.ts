import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./tabs.tokens.json";

/** Tabs for AI agents (04 section 5). */
export const tabsMeta = {
  component: {
    name: "Tabs",
    category: "molecules",
    type: "navigation",
    description:
      "Switches between views of the same thing on one page (Paste HTML / Upload a file; settings sections). Underline style.",
    path: "components/ui/tabs.tsx",
    status: "built",
  },
  props: {
    value: { type: "string", description: "The open tab." },
    TabsTrigger: {
      type: "{ value, children }",
      required: true,
      description: "One tab name, 1 to 2 words.",
    },
    TabsContent: {
      type: "{ value, children }",
      required: true,
      description: "The panel for a tab.",
    },
  },
  variants: {
    axes: { style: ["underline", "pill"] },
    purpose: {
      "style.underline": "Fluently's style: a 2 px ink underline under the open tab.",
      "style.pill": "Core variant for client themes (DS3); not used by Fluently.",
    },
  },
  relationships: {
    mustBeParentOf: ["TabsList", "TabsContent"],
    exposesState: ["data-state=active"],
    role: "tablist, tab, tabpanel",
    keyboardSupport:
      "Tab reaches the open tab; arrow keys move between tabs; the panel follows in the tab order. Switching content doesn't animate (DS20).",
    screenReader: "Announces the tab name, that it's selected, and its position.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["tabs", "tab", "switch view", "segments"],
    selectionCriteria: {
      "style.underline": "Always in Fluently.",
      "style.pill": "Only in a client theme that asks for it.",
    },
    usage: {
      useCases: ["Add an email: Paste HTML or Upload a file", "Settings sections"],
      commonPatterns: [
        { name: "Two ways in", composition: "Tabs > TabsList(2 triggers) + 2 TabsContent" },
      ],
      antiPatterns: [
        {
          scenario: "Tabs that move between pages of a project (Canvas / Brief / Report)",
          reason: "Those are links with their own address.",
          alternative: "Use Project header and tabs, which are links.",
        },
        {
          scenario: "A tab to toggle between two layouts of the same content",
          reason: "That's a view switch.",
          alternative: "Use Segmented control.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
