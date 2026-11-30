import type { ComponentMeta } from "@/lib/design-system/schema";

/** Table's description for AI agents (specs/design-system/05, 06-motion.md). */
export const tableMeta = {
  component: {
    name: "Table",
    category: "organisms",
    type: "display",
    description:
      "Rows of comparable records with column headings: projects, members, toolkit principles, findings. Horizontal lines only; numbers right-aligned.",
    path: "components/ui/table.tsx",
    status: "built",
    figma: {
      nodeId: null,
    },
  },
  props: {
    children: {
      type: "TableHeader + TableBody",
      required: true,
      description: "Use TableRow, TableHead, TableCell inside.",
    },
  },
  variants: {
    axes: {
      density: ["comfortable", "compact"],
    },
    purpose: {
      "density.comfortable": "36 px rows (default).",
      "density.compact": "32 px rows for long lists (findings, principles).",
    },
  },
  relationships: {
    mustBeParentOf: ["TableHeader", "TableBody"],
    commonPartners: ["Button (sm, row actions)", "StrengthTag", "Empty state", "Pagination"],
    role: "table",
    keyboardSupport: "Interactive cells (links, buttons) are tabbable in reading order.",
    screenReader: "Read as a table with column headings.",
  },
  tokens: {
    color: {
      border: "table.border",
      "row-hover": "table.row-hover",
      "head-fg": "table.head-fg",
    },
    spacing: {
      "cell-padding-x": "table.cell-padding-x",
      "cell-padding-y": "table.cell-padding-y",
    },
    typography: {
      "font-size": "table.font-size",
    },
  },
  aiHints: {
    priority: "medium",
    keywords: ["table", "list", "rows", "columns", "data", "grid"],
    selectionCriteria: {
      "density.comfortable": "Default.",
      "density.compact": "Long lists people scan; pointer targets stay at least 24 px (DS11).",
    },
    usage: {
      useCases: ["Projects list", "Workspace members", "Toolkit principles"],
      commonPatterns: [
        {
          name: "Data table",
          composition:
            "Table > TableHeader(TableRow > TableHead…) + TableBody(TableRow > TableCell…)",
        },
      ],
      antiPatterns: [
        {
          scenario: "Vertical lines between every column and zebra stripes",
          reason: "Visual noise; Paper & Ink uses horizontal hairlines only.",
          alternative: "Keep horizontal hairlines.",
        },
        {
          scenario: "Numbers left-aligned in proportional figures",
          reason: "Columns of numbers can't be compared.",
          alternative: "Right-align with tabular figures.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
