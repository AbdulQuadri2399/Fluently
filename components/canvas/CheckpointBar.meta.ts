import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./CheckpointBar.tokens.json";

/** DecisionBar's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const decisionBarMeta = {
  component: {
    name: "DecisionBar",
    category: "organisms",
    type: "interactive",
    description:
      "The bar at the bottom of the canvas (SCR8): what's done, what to decide now, and one main action. Minimised, standard or expanded; the size is remembered. Its state comes from the project (barState).",
    path: "components/canvas/CheckpointBar.tsx",
    status: "built",
  },
  props: {
    state: {
      type: "BarState",
      description: "What to show: waiting, running, choose opportunities, failed and so on.",
      required: true,
    },
    onStart: {
      type: "() => Promise<void>",
      description: "Start the next stage.",
      required: true,
    },
    onCancel: {
      type: "(runId) => Promise<void>",
      description: "Cancel a run.",
      required: true,
    },
    onApprove: {
      type: "(selection) => Promise<boolean>",
      description: "Approve the chosen opportunities.",
    },
  },
  variants: {
    axes: {
      size: ["minimised", "standard", "expanded"],
      mood: ["waiting", "running", "needs-you"],
    },
    purpose: {
      "size.minimised": "One line.",
      "size.standard": "Summary and the main action.",
      "size.expanded": "Full detail: steps, choices.",
      "mood.waiting": "Nothing to do yet.",
      "mood.running": "A stage is working: steps and time.",
      "mood.needs-you": "A decision is waiting: one primary action.",
    },
  },
  relationships: {
    requires: ["Button", "Status circle"],
    commonPartners: ["Run progress", "Checkbox"],
    exposesState: ["data-size"],
    role: "region with a live area",
    keyboardSupport: "Tab reaches its actions; the size buttons toggle.",
    screenReader: "Changes of state are announced politely.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "high",
    keywords: ["checkpoint", "decision bar", "bottom bar", "action bar", "next step"],
    selectionCriteria: {
      "size.minimised": "When the person wants room.",
      "size.standard": "Default.",
      "size.expanded": "Choosing opportunities.",
      "mood.waiting": "Before a stage can start.",
      "mood.running": "During a run.",
      "mood.needs-you": "At a checkpoint.",
    },
    usage: {
      useCases: ["Start research", "Choose opportunities", "Research paused at the budget"],
      commonPatterns: [
        {
          name: "Checkpoint",
          composition: "DecisionBar(needs-you) > summary + Checkbox list + Button(primary)",
        },
      ],
      antiPatterns: [
        {
          scenario: "Two primary actions in the bar",
          reason: "The next step must be obvious.",
          alternative: "One primary; others ghost.",
        },
        {
          scenario: "Showing a run's state only with a spinner",
          reason: "People can't tell progress.",
          alternative: "Step list with counts and time.",
        },
        {
          scenario: "Hiding the bar during a run",
          reason: "People lose track.",
          alternative: "Keep it, minimised if they choose.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
