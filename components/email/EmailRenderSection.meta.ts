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
      "The phone view at the top of an email's side panel (DS33): the email at phone width and the images switch. The render behind it is prepared without asking (useEmailPhone); only a failure shows Try again. Its measurements appear as technical checks in the Overview tab.",
    path: "components/email/EmailRenderSection.tsx",
    status: "built",
  },
  props: {
    phone: {
      type: "EmailPhone (from useEmailPhone)",
      description: "The preview, the images setting and the render's status.",
      required: true,
    },
  },
  variants: {
    axes: {
      state: ["preparing", "ready", "failed"],
    },
    purpose: {
      "state.preparing": '"Preparing the phone view…" (announced).',
      "state.ready": "The phone only.",
      "state.failed": "Says it couldn't prepare, with Try again (announced).",
    },
  },
  relationships: {
    requires: ["Button", "Phone frame"],
    commonPartners: ["Findings list", "Link list"],
    role: "section",
    keyboardSupport: "The images switch and Try again are reachable by Tab.",
    screenReader: "Facts are a list; errors are announced.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["measured", "facts", "render", "email check", "contrast"],
    selectionCriteria: {
      "state.preparing": "No saved render yet; one is being made.",
      "state.ready": "A render exists for this images setting.",
      "state.failed": "The render failed.",
    },
    usage: {
      useCases: ["Side panel of an email card"],
      commonPatterns: [
        {
          name: "Email card panel",
          composition: "SidePanel > MeasuredFacts (summary) > tabs: Findings list | Email | About",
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
