import type { ComponentMeta } from "@/lib/design-system/schema";

/** Toast's description for AI agents (specs/design-system/05, 06-motion.md). */
export const toastMeta = {
  component: {
    name: "Toast",
    category: "molecules",
    type: "display",
    description:
      'A short note bottom-left saying what just happened ("Theme deleted."), with an optional Undo. 5 seconds, or 10 with Undo; pauses on hover or focus.',
    path: "components/ui/toaster.tsx",
    status: "built",
    figma: {
      nodeId: null,
    },
  },
  props: {
    message: {
      type: "string",
      required: true,
      description:
        'Past tense, what happened: "Card updated." From the screens and wording file (03).',
    },
    action: {
      type: "{ label: 'Undo', onClick }",
      description: "Only Undo; keeps the toast for 10 s.",
    },
  },
  variants: {
    axes: {
      kind: ["done", "with-undo", "error"],
    },
    purpose: {
      "kind.done": "Confirms a saved change: 5 s.",
      "kind.with-undo": "After a delete or merge: Undo for 10 s.",
      "kind.error": "Something couldn't be done and nothing changed; says what to do.",
    },
  },
  relationships: {
    commonPartners: ["Button (ghost, sm, Undo)", "Dialog (after confirming)"],
    role: "status (polite live region)",
    keyboardSupport:
      "The Undo button is reachable by Tab while the toast shows; hovering or focusing pauses the timer.",
    screenReader: "Announced politely without moving focus.",
  },
  tokens: {
    color: {
      bg: "toast.bg",
      fg: "toast.fg",
      border: "toast.border",
    },
    border: {
      radius: "toast.radius",
    },
    typography: {
      "font-size": "toast.font-size",
    },
    elevation: {
      shadow: "toast.shadow",
    },
  },
  aiHints: {
    priority: "medium",
    keywords: ["toast", "notification", "snackbar", "undo", "saved", "message"],
    selectionCriteria: {
      "kind.done": "After a change that isn't otherwise visible.",
      "kind.with-undo": "After delete, merge, remove.",
      "kind.error": "When an action failed and the page can't show it inline.",
    },
    usage: {
      useCases: ["Theme deleted, with Undo", "Connected.", "Couldn't save"],
      commonPatterns: [
        {
          name: "Delete with Undo",
          composition: 'Toast("Theme deleted.") + Button(ghost, sm, "Undo")',
        },
      ],
      antiPatterns: [
        {
          scenario: "A toast for errors that need the person to fix a field",
          reason: "They'll miss it, and it disappears.",
          alternative: "Show the error next to the field.",
        },
        {
          scenario: "Several actions in one toast",
          reason: "There's no time to decide.",
          alternative: "One action at most: Undo.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
