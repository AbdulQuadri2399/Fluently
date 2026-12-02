import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./sheet.tokens.json";

/** Sheet for AI agents (04 section 6; DS19 side panel motion). */
export const sheetMeta = {
  component: {
    name: "Sheet",
    category: "organisms",
    type: "container",
    description:
      "A 384 px panel that slides in from the right over the page (12 px + fade) for a task that keeps the page in view, like editing details. Has a close button.",
    path: "components/ui/sheet.tsx",
    status: "built",
  },
  props: {
    open: { type: "boolean", description: "Whether it shows." },
    onOpenChange: {
      type: "(open) => void",
      description: "Called on close (Esc, close button, outside click).",
    },
    SheetTitle: {
      type: "ReactNode",
      required: true,
      description: "Its name, read first by screen readers.",
    },
    closeLabel: {
      type: "string",
      default: "Close",
      description: "Spoken name of the close button.",
    },
  },
  variants: {
    axes: { side: ["right"] },
    purpose: { "side.right": "The only side; matches the canvas side panel." },
  },
  relationships: {
    requires: ["SheetTitle"],
    commonPartners: ["Button", "Text field", "Property list"],
    role: "dialog (modal)",
    keyboardSupport:
      "Focus moves inside on open and is trapped; Esc closes and returns focus to what opened it.",
    screenReader: "Announced as a dialog with its title.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["sheet", "drawer", "panel", "slide over"],
    selectionCriteria: { "side.right": "Always." },
    usage: {
      useCases: ["Edit details while seeing the page behind"],
      commonPatterns: [
        { name: "Edit panel", composition: "Sheet > SheetTitle + form + Button(primary) footer" },
      ],
      antiPatterns: [
        {
          scenario: "A sheet for a yes-or-no question",
          reason: "Too much space for a decision.",
          alternative: "Use Dialog.",
        },
        {
          scenario: "A sheet on the canvas",
          reason: "The canvas has its own side panel that doesn't cover the tree.",
          alternative: "Use Side panel.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
