import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./EmailRenderSection.tokens.json";

/** MeasuredFacts's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const measuredFactsMeta = {
  component: {
    name: "MeasuredFacts",
    category: "organisms",
    type: "display",
    description:
      "The phone view of an email for the audit: render it, see the picture the audit will use, and what the code measured in plain words (fits or shrunk, contrast, preheader, colours).",
    path: "components/email/EmailRenderSection.tsx",
    status: "built",
  },
  props: {
    emailId: {
      type: "string",
      description: "Which email.",
      required: true,
    },
    parts: {
      type: "EmailParts",
      description: "Its parts.",
      required: true,
    },
    fns: {
      type: "EmailRenderFns",
      description: "Load and render.",
      required: true,
    },
  },
  variants: {
    axes: {
      state: ["not-rendered", "rendered", "failed"],
    },
    purpose: {
      "state.not-rendered": "Offers to render.",
      "state.rendered": "Picture and measured facts.",
      "state.failed": "Says the render failed (announced).",
    },
  },
  relationships: {
    requires: ["Button", "Phone frame"],
    commonPartners: ["Findings list", "Link list"],
    role: "section",
    keyboardSupport: "Render and the images switch are reachable by Tab.",
    screenReader: "Facts are a list; errors are announced.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["measured", "facts", "render", "email check", "contrast"],
    selectionCriteria: {
      "state.not-rendered": "Before rendering.",
      "state.rendered": "After.",
      "state.failed": "On error.",
    },
    usage: {
      useCases: ["Side panel of an email card"],
      commonPatterns: [
        {
          name: "Email card panel",
          composition: "SidePanel > MeasuredFacts + Findings list",
        },
      ],
      antiPatterns: [
        {
          scenario: "Showing a measurement only as a colour",
          reason: "Not everyone sees it.",
          alternative: "Say it in words.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
