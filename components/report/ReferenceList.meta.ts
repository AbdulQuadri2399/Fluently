import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./ReferenceList.tokens.json";

/** ReferenceList's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const referenceListMeta = {
  component: {
    name: "ReferenceList",
    category: "molecules",
    type: "display",
    description:
      "The numbered sources at the end of the report: number, title (a link when there's an address), and a muted line with the kind of source. Each has the id citation markers jump to; when jumped to it glows pale blue and fades over 1.5 s.",
    path: "components/report/ReferenceList.tsx",
    status: "built",
  },
  props: {
    items: {
      type: "{ id, n, title, url, kind, detail? }[]",
      description: "The sources, numbered in order of first use.",
      required: true,
    },
  },
  variants: {
    axes: {
      item: ["linked", "unlinked"],
    },
    purpose: {
      "item.linked": "A source with an address: the title opens it in a new tab.",
      "item.unlinked": "An uploaded file or toolkit entry: plain title.",
    },
  },
  relationships: {
    commonPartners: ["Citation marker", "Report layout"],
    role: "ordered list",
    keyboardSupport: "Tab reaches each linked title.",
    screenReader: "Read as a numbered list; jumping to a reference moves focus to it.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["references", "bibliography", "sources", "citations", "footnotes"],
    selectionCriteria: {
      "item.linked": "Papers and web pages.",
      "item.unlinked": "Uploads and toolkit principles.",
    },
    usage: {
      useCases: ["Sources at the end of the Audit Report"],
      commonPatterns: [
        {
          name: "Report end",
          composition: "Report layout > Section(References) > ReferenceList",
        },
      ],
      antiPatterns: [
        {
          scenario: "Numbering sources in a different order from the text",
          reason: "Readers can't find them.",
          alternative: "Number in order of first citation.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
