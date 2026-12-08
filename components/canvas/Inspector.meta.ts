import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./Inspector.tokens.json";

/** SidePanel's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const sidePanelMeta = {
  component: {
    name: "SidePanel",
    category: "organisms",
    type: "container",
    description:
      "The 384 px details panel on the right of the canvas, laid out the same way for every card (DS33): header (type chip, a More actions menu with Edit and Show what this is built from, close), title, a summary (status, the traced path; an email's phone view), then tabs: Overview, Sources or Email when the card has them, and About (properties, Linked cards and History folds, remove). Slides in 12 px with a fade over 240 ms (DS19); the canvas stays usable beside it.",
    path: "components/canvas/Inspector.tsx",
    status: "built",
  },
  props: {
    node: {
      type: "TreeNode",
      description: "The selected card.",
      required: true,
    },
    onClose: {
      type: "() => void",
      description: "Closes the panel.",
      required: true,
    },
    onSelect: {
      type: "(id) => void",
      description: "Selects a connected card.",
      required: true,
    },
    loadHistory: {
      type: "(id) => Promise",
      description: "Change history.",
      required: true,
    },
  },
  variants: {
    axes: {
      mode: ["reading", "editing"],
    },
    purpose: {
      "mode.reading": "Details of the card.",
      "mode.editing": "Title and notes in a form; a stale copy is refused and the text kept.",
    },
  },
  relationships: {
    requires: ["Property list", "Button", "Icon button"],
    commonPartners: ["Tree card", "Email preview", "Findings list"],
    role: "complementary region",
    keyboardSupport: "Esc closes and returns focus to the card; Tab moves through its sections.",
    screenReader: "A labelled region with the card's title as heading.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "high",
    keywords: ["side panel", "inspector", "details", "drawer", "properties panel"],
    selectionCriteria: {
      "mode.reading": "Default.",
      "mode.editing": "After Edit.",
    },
    usage: {
      useCases: ["Read a card's evidence", "Edit a card", "See an email's preview and audit"],
      commonPatterns: [
        {
          name: "Details",
          composition:
            "SidePanel > header + title + summary + PanelTabs (Overview | Sources/Email | About) > PanelFold",
        },
      ],
      antiPatterns: [
        {
          scenario: "Covering the canvas with a modal for details",
          reason: "People lose their place in the tree.",
          alternative: "Use the side panel.",
        },
        {
          scenario:
            "Putting the same fact in two places, or a section only one card type has where others have something else",
          reason: "People learn where things live; repeats and moved sections break that (DS33).",
          alternative: "Summary, then tabs, then folds; each fact once.",
        },
        {
          scenario: "Saving edits as people type",
          reason: "Edits clash with runs.",
          alternative: "Save on Save, refusing stale copies.",
        },
        {
          scenario: "A second panel on top",
          reason: "Too many layers.",
          alternative: "Replace the panel's content.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
