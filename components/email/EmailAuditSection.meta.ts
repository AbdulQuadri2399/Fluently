import type { ComponentMeta } from "@/lib/design-system/schema";

/** FindingsList's description for AI agents (specs/design-system/05, 06-motion.md). */
export const findingsListMeta = {
  component: {
    name: "FindingsList",
    category: "organisms",
    type: "display",
    description:
      "An email's quick-audit findings in the side panel: grouped by part, each with Friction or Working well, the lens, the principle, its strength and its proof; problems outside the toolkit apart; and notes on what was left out.",
    path: "components/email/EmailAuditSection.tsx",
    status: "built",
    figma: {
      nodeId: null,
    },
  },
  props: {
    emailId: {
      type: "string",
      required: true,
      description: "Which email.",
    },
    fns: {
      type: "{ load, start }",
      required: true,
      description: "Read the audit; start a run.",
    },
  },
  variants: {
    axes: {
      state: ["not-run", "running", "done", "failed"],
    },
    purpose: {
      "state.not-run": '"Not audited yet" and a Run button.',
      "state.running": "Status line; checks every 2 s.",
      "state.done": "Summary, principles used, findings by part, Not in the toolkit, notes.",
      "state.failed": "What went wrong in words, with Run again.",
    },
  },
  relationships: {
    mustBeChildOf: ["Side panel (email card)"],
    mustBeParentOf: ["StrengthTag", "Badge", "Button"],
    commonPartners: ["Phone view", "Email parts"],
    exposesState: ["data-testid=audit-finding"],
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
          composition:
            "Verdict badge + lens badge + StrengthTag + principle name + proof line + explanation",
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
          scenario: "Mixing problems outside the toolkit in with toolkit findings",
          reason: "They aren't toolkit findings (AC31.8).",
          alternative: 'Keep the "Not in the toolkit" section.',
        },
      ],
    },
  },
} satisfies ComponentMeta;
