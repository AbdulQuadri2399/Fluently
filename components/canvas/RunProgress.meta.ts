import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./RunProgress.tokens.json";

/** RunProgress's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const runProgressMeta = {
  component: {
    name: "RunProgress",
    category: "molecules",
    type: "display",
    description:
      "The steps of a run (DS14): one row per step with its status circle (turning while running, a tick when done), what it found and kept, and how long it took, counting up while it runs. Failed steps say so in words and show no circle (DS17).",
    path: "components/canvas/RunProgress.tsx",
    status: "built",
  },
  props: {
    events: {
      type: "RunActivity['events']",
      description: "The run's activity events.",
      required: true,
    },
    live: {
      type: "boolean",
      description: "Counts the running step's time up each second.",
      required: true,
    },
  },
  variants: {
    axes: {
      step: ["running", "done", "failed"],
    },
    purpose: {
      "step.running": "Working now: turning circle, time counting up, marked as the current step.",
      "step.done": 'Finished: tick, counts, "took m:ss".',
      "step.failed": "Didn't work: red words, no circle.",
    },
  },
  relationships: {
    requires: ["Status circle"],
    commonPartners: ["Activity panel (Sheet)", "Decision bar"],
    exposesState: ["data-state", "aria-current=step"],
    role: "ordered list",
    keyboardSupport: "Not focusable.",
    screenReader: "Each step: its status circle's name, the step, counts and time.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["progress", "steps", "run", "stepper", "activity", "status"],
    selectionCriteria: {
      "step.running": "Set by a started event without done.",
      "step.done": "Set by done.",
      "step.failed": "Set by failed.",
    },
    usage: {
      useCases: ["Research run steps in See what it's doing"],
      commonPatterns: [
        {
          name: "Activity",
          composition: "Sheet > Research questions + RunProgress + Activity log",
        },
      ],
      antiPatterns: [
        {
          scenario: "A percentage bar for a run with unknown length",
          reason: "It lies.",
          alternative: "Show steps, counts and time.",
        },
        {
          scenario: "Colour alone for each step's state",
          reason: "Not everyone sees it.",
          alternative: "Status circle shapes and words.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
