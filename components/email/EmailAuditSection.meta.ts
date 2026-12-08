import type { ComponentMeta } from "@/lib/design-system/schema";

/** FindingsList's description for AI agents (specs/design-system/05, 06-motion.md). */
export const findingsListMeta = {
  component: {
    name: "FindingsList",
    category: "organisms",
    type: "display",
    description:
      "The Overview tab of an email's side panel (DS33): run the quick audit, then one Needs attention list (open) and folds for Working well, Technical checks passed and the principles used. Every item carries a tag: Toolkit · principle, Technical check (measured from the phone view) or Outside the toolkit.",
    path: "components/email/EmailAuditSection.tsx",
    status: "built",
    figma: {
      nodeId: null,
    },
  },
  props: {
    audit: {
      type: "EmailAudit (from useEmailAudit)",
      required: true,
      description:
        "The audit's state and start(); the hook loads it and keeps checking while it runs.",
    },
    checks: {
      type: "PhoneCheck[] | null",
      required: true,
      description: "Technical checks from the phone view; null until it's prepared.",
    },
  },
  variants: {
    axes: {
      state: ["not-run", "running", "done", "failed"],
    },
    purpose: {
      "state.not-run": '"Not audited yet" and a Run button.',
      "state.running": "Status line; checks every 2 s.",
      "state.done":
        "Summary, Needs attention (friction and failing checks), folds for what works, notes.",
      "state.failed": "What went wrong in words, with Run again.",
    },
  },
  relationships: {
    mustBeChildOf: ["Side panel (email card)"],
    mustBeParentOf: ["StrengthTag", "Badge", "Button"],
    commonPartners: ["Phone view", "Email parts"],
    exposesState: [
      "data-testid=audit-finding",
      "data-testid=technical-check",
      "data-testid=finding-kind",
    ],
    role: 'region labelled "Quick audit"',
    keyboardSupport: "Run button and the principles disclosure are tabbable.",
    screenReader: 'Each part is a labelled region; proofs read as "From the email: …".',
  },
  tokens: {
    color: {
      fg: "findings-list.fg",
      muted: "findings-list.muted",
      border: "findings-list.border",
      error: "findings-list.error",
      "chip-bg": "findings-list.chip-bg",
    },
    border: {
      radius: "findings-list.radius",
    },
    typography: {
      "quote-font-size": "findings-list.quote-font-size",
    },
  },
  aiHints: {
    priority: "medium",
    keywords: [
      "findings",
      "audit",
      "quick audit",
      "friction",
      "working well",
      "principle",
      "proof",
    ],
    selectionCriteria: {
      "state.not-run": "No audit row yet.",
      "state.running": "Audit status running.",
      "state.done": "Audit status done.",
      "state.failed": "Audit status failed.",
    },
    usage: {
      useCases: ["Quick audit of one email"],
      commonPatterns: [
        {
          name: "One finding",
          composition: "Kind tag + part badge + StrengthTag + proof line + explanation",
        },
      ],
      antiPatterns: [
        {
          scenario: "A finding without its proof",
          reason: "Nobody can check it (AC31.7).",
          alternative:
            "Always show the quote, the named part read from the image, or the measured fact.",
        },
        {
          scenario: "An item without its kind tag",
          reason:
            "Toolkit judgements, measurements and problems outside the toolkit carry different weight (AC31.8, DS33).",
          alternative: "Always tag: Toolkit · principle, Technical check or Outside the toolkit.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
