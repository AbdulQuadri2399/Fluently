import type { ComponentMeta } from "@/lib/design-system/schema";

/** Dialog's description for AI agents (specs/design-system/05, 06-motion.md). */
export const dialogMeta = {
  component: {
    name: "Dialog",
    category: "organisms",
    type: "container",
    description:
      "A box over a dimmed page that asks for a decision or a short form: confirm a delete, add an email, rename a project. Focus is trapped inside; Esc closes.",
    path: "components/ui/dialog.tsx",
    status: "built",
    figma: {
      nodeId: null,
    },
  },
  props: {
    open: {
      type: "boolean",
      description: "Controlled open state.",
    },
    onOpenChange: {
      type: "(open) => void",
      description: "Called on Esc, the close button or clicking outside.",
    },
    closeLabel: {
      type: "string",
      default: "Close",
      description: "Spoken name of the × button.",
    },
  },
  variants: {
    axes: {
      kind: ["confirm", "form", "info"],
    },
    purpose: {
      "kind.confirm": "Asks before a destructive or irreversible action; danger button last.",
      "kind.form": "A short form (add email, add source) with its own primary button.",
      "kind.info": "Explains something that needs reading before going on; one button.",
    },
  },
  relationships: {
    requires: ["DialogTitle"],
    mustBeParentOf: ["DialogTitle", "DialogDescription"],
    commonPartners: ["Button", "TextField", "Toast (the result)"],
    triggers: ["Toast (after confirming)"],
    exposesState: ["data-state"],
    role: "dialog (aria-modal)",
    keyboardSupport:
      "Focus moves inside and is trapped; Tab cycles; Esc closes; focus returns to what opened it.",
    screenReader: "Announced as a dialog with its title and description.",
  },
  tokens: {
    color: {
      overlay: "dialog.overlay",
      bg: "dialog.bg",
      fg: "dialog.fg",
      muted: "dialog.muted",
    },
    spacing: {
      padding: "dialog.padding",
      "max-width": "dialog.max-width",
    },
    border: {
      radius: "dialog.radius",
    },
    motion: {
      open: "dialog.open",
      close: "dialog.close",
      ease: "dialog.ease",
    },
    elevation: {
      shadow: "dialog.shadow",
    },
  },
  aiHints: {
    priority: "high",
    keywords: ["dialog", "modal", "confirm", "popup", "delete", "form"],
    selectionCriteria: {
      "kind.confirm":
        "Only for destructive or irreversible actions; reversible ones use Undo in a Toast instead.",
      "kind.form": "A form short enough to finish without leaving the page.",
      "kind.info": "Rare; prefer inline text.",
    },
    usage: {
      useCases: ["Delete this theme?", "Add an email", "Rename a project", "Raise the AI budget"],
      commonPatterns: [
        {
          name: "Confirm delete",
          composition:
            "Dialog > DialogTitle + DialogDescription + footer: Button(ghost, Cancel) + Button(danger, Delete theme)",
        },
      ],
      antiPatterns: [
        {
          scenario: "A confirm dialog for something that can be undone",
          reason: "It interrupts for no reason.",
          alternative: "Do it, then show a Toast with Undo.",
        },
        {
          scenario: "A dialog without a title",
          reason: "Screen readers announce an unnamed dialog.",
          alternative: "Always include DialogTitle (visually hidden if needed).",
        },
        {
          scenario: "Opening a dialog from another dialog",
          reason: "People lose their place; focus handling breaks.",
          alternative: "Use steps inside one dialog, or a page.",
        },
        {
          scenario: "Zooming the dialog in from nothing, or bouncing it",
          reason: "Feels flashy and disorienting (06-motion.md).",
          alternative: "Fade with a grow from 98%: 200 ms open, 150 ms close.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
