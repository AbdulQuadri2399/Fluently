import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./dropdown-menu.tokens.json";

/** Menu's description for AI agents (specs/design-system/04 section 1). */
export const menuMeta = {
  component: {
    name: "Menu",
    category: "molecules",
    type: "interactive",
    description:
      "A short list of actions that opens from a button (project ⋯ menu, Download, account menu). Not for choosing a value in a form (use Select or Radio group).",
    path: "components/ui/dropdown-menu.tsx",
    status: "built",
  },
  props: {
    DropdownMenuTrigger: {
      type: "ReactNode (asChild Button)",
      required: true,
      description: "Usually an Icon button (⋯) or a secondary Button.",
    },
    DropdownMenuItem: {
      type: "ReactNode",
      required: true,
      description: 'One action, a verb first ("Rename", "Download PDF").',
    },
    DropdownMenuLabel: { type: "ReactNode", description: "A small muted heading for a group." },
    DropdownMenuSeparator: {
      type: "element",
      description: "A hairline between groups; the danger item goes last, after one.",
    },
  },
  variants: {
    axes: { item: ["default", "danger"] },
    purpose: {
      "item.default": "An ordinary action.",
      "item.danger": "Deletes or can't be undone: red words, last, and it opens a confirm Dialog.",
    },
  },
  relationships: {
    requires: ["Button or Icon button as trigger"],
    mustBeParentOf: ["DropdownMenuItem"],
    triggers: ["Dialog (confirm before danger items)"],
    exposesState: ["data-state", "data-highlighted"],
    role: "menu, with menuitem children",
    keyboardSupport:
      "Enter, Space or ↓ opens; arrow keys move; Enter chooses; Esc closes and returns focus to the trigger; typing a letter jumps.",
    screenReader:
      "The trigger announces it has a menu and whether it's open; items are read by their words.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["menu", "dropdown", "more", "overflow", "actions", "kebab"],
    selectionCriteria: {
      "item.default": "Every item that doesn't destroy anything.",
      "item.danger": "Delete, remove, leave: one per menu at most, at the bottom.",
    },
    usage: {
      useCases: [
        "Project menu (rename, duplicate, delete)",
        "Download the report as PDF or Word",
        "Account menu (sign out)",
      ],
      commonPatterns: [
        {
          name: "Overflow menu",
          composition: 'Icon button("More actions", ⋯) > Menu: items + separator + danger item',
        },
      ],
      antiPatterns: [
        {
          scenario: "Putting the page's main action inside a menu",
          reason: "People can't find it.",
          alternative: "Show it as a primary Button.",
        },
        {
          scenario: "A danger item that acts at once",
          reason: "One slip loses work.",
          alternative: "Open a confirm Dialog, then offer Undo in a Toast.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
