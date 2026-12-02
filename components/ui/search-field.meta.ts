import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./search-field.tokens.json";

/** SearchField's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const searchFieldMeta = {
  component: {
    name: "SearchField",
    category: "atoms",
    type: "input",
    description:
      "A search box: magnifying glass, the field, and an optional keyboard shortcut hint. Filters as people type; Esc clears it.",
    path: "components/ui/search-field.tsx",
    status: "built",
  },
  props: {
    value: {
      type: "string",
      description: "The search text.",
    },
    onChange: {
      type: "(event) => void",
      description: "Called as people type.",
    },
    shortcut: {
      type: "string",
      description: 'A key hint shown on the right, e.g. "/".',
    },
    placeholder: {
      type: "string",
      description: "What can be searched, from 03.",
    },
  },
  variants: {
    axes: {
      shortcut: ["none", "shown"],
    },
    purpose: {
      "shortcut.none": "Most search boxes.",
      "shortcut.shown": "A global search that a key focuses.",
    },
  },
  relationships: {
    requires: ["Label (visible or sr-only)"],
    commonPartners: ["Segmented control", "Table", "Empty state (no results)"],
    role: "searchbox",
    keyboardSupport: "Type to filter; Esc clears; the shortcut focuses it.",
    screenReader: "Announced as a search field with its label.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["search", "filter", "find", "query"],
    selectionCriteria: {
      "shortcut.none": "Default.",
      "shortcut.shown": "When a keyboard shortcut exists.",
    },
    usage: {
      useCases: ["Search projects"],
      commonPatterns: [
        {
          name: "Searchable list",
          composition: "SearchField + Table, EmptyState(no-results) when nothing matches",
        },
      ],
      antiPatterns: [
        {
          scenario: "Search with no visible or hidden label",
          reason: "Screen readers can't name it.",
          alternative: "Add a label, sr-only if needed.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
