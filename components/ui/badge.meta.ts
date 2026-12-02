import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./badge.tokens.json";

/** Badge (type) and Status pill for AI agents (04 section 3). */
export const badgeMeta = {
  component: {
    name: "Badge",
    category: "atoms",
    type: "display",
    description:
      'A short label. kind="type" names a category (4 px corners, neutral: "Content"); kind="status" is a status pill (fully round, pastel tone, words always present: "Friction", "Working well").',
    path: "components/ui/badge.tsx",
    status: "built",
  },
  props: {
    kind: {
      type: "enum",
      values: ["status", "type"],
      default: "type",
      description: "Status pill or type badge.",
    },
    tone: {
      type: "enum",
      values: ["neutral", "ok", "warn", "bad", "info"],
      default: "neutral",
      description: "Colour of a status pill; type badges stay neutral.",
    },
    children: {
      type: "ReactNode",
      required: true,
      description: "The words (an optional 12 px icon first).",
    },
  },
  variants: {
    axes: { kind: ["status", "type"], tone: ["neutral", "ok", "warn", "bad", "info"] },
    purpose: {
      "kind.status": "A state that can change: passed, friction, flagged.",
      "kind.type": "What something is: lens, principle type, part of an email.",
      "tone.neutral": "No judgement.",
      "tone.ok": "Good: working well, passed.",
      "tone.warn": "Needs a look: friction, weak evidence.",
      "tone.bad": "Failed or flagged.",
      "tone.info": "Changed by a person (overridden), or informational.",
    },
    invalidCombinations: [
      {
        axes: { kind: "type", tone: "ok" },
        reason: "Type badges are categories, never judgements.",
      },
      {
        axes: { kind: "type", tone: "warn" },
        reason: "Type badges are categories, never judgements.",
      },
      {
        axes: { kind: "type", tone: "bad" },
        reason: "Type badges are categories, never judgements.",
      },
      {
        axes: { kind: "type", tone: "info" },
        reason: "Type badges are categories, never judgements.",
      },
    ],
  },
  relationships: {
    commonPartners: ["Findings list", "Tree card", "Strength tag", "Table"],
    role: "none (inline text)",
    keyboardSupport: "Not focusable.",
    screenReader: "Read as its words; icons are hidden.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["badge", "pill", "tag", "status", "chip", "label"],
    selectionCriteria: {
      "kind.status": "When the label is a result or state.",
      "kind.type": "When the label is a category.",
      "tone.neutral": "Type badges, and statuses with no judgement.",
      "tone.ok": "Positive results.",
      "tone.warn": "Things to look at.",
      "tone.bad": "Failures.",
      "tone.info": "Overrides and notes.",
    },
    usage: {
      useCases: ["Friction / Working well on a finding", "Lens: Structure, Content, Visual"],
      commonPatterns: [
        { name: "Finding header", composition: "Badge(status, warn) + Badge(type) + Strength tag" },
      ],
      antiPatterns: [
        {
          scenario: "Evidence strength shown with a Badge",
          reason: "Strength has its own shape (dots).",
          alternative: "Use Strength tag.",
        },
        {
          scenario: "A coloured badge with an icon but no words",
          reason: "Colour and icons alone aren't understood by everyone.",
          alternative: "Always include the words.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
