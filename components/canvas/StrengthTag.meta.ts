import type { ComponentMeta } from "@/lib/design-system/schema";

/** Strength tag's description for AI agents (AC12.12, DS10). */
export const strengthTagMeta = {
  component: {
    name: "StrengthTag",
    category: "atoms",
    type: "display",
    description:
      "How strong the evidence is (High, Med, Low) for a theme, or how confident Fluently is in an opportunity. A pastel pill with the word and a dot shape.",
    path: "components/canvas/StrengthTag.tsx",
    status: "built",
    figma: { nodeId: "4:68" },
  },
  props: {
    level: {
      type: "enum",
      values: ["High", "Med", "Low"],
      required: true,
      description: "Worked out in code (lib/rules/confidence.ts), never by the model.",
    },
    of: {
      type: "enum",
      values: ["strength", "confidence"],
      required: true,
      description:
        '"strength" for themes and findings; "confidence" for opportunities (AC12.6, AC12.11).',
    },
    className: { type: "string", description: "Layout only. Never colour." },
  },
  variants: {
    axes: { level: ["High", "Med", "Low"], of: ["strength", "confidence"] },
    purpose: {
      "level.High": "Several sources of more than one kind agree: green, ●●●.",
      "level.Med": "Some support: amber, ●●○.",
      "level.Low": "One source, AI-only, or sources disagree: red, ●○○.",
      "of.strength": 'Says "High strength": evidence behind a theme or finding.',
      "of.confidence": 'Says "High confidence": how sure Fluently is about an opportunity.',
    },
  },
  relationships: {
    commonPartners: ["Tree card", "Findings list", "Report", "Side panel"],
    role: "none (text)",
    keyboardSupport: "Not interactive.",
    screenReader: 'Reads the words, e.g. "Med strength"; the dots are hidden from screen readers.',
  },
  tokens: {
    color: {
      "high.fg": "strength-tag.high.fg",
      "high.bg": "strength-tag.high.bg",
      "med.fg": "strength-tag.med.fg",
      "med.bg": "strength-tag.med.bg",
      "low.fg": "strength-tag.low.fg",
      "low.bg": "strength-tag.low.bg",
    },
    border: { radius: "strength-tag.radius" },
    typography: { "font-size": "strength-tag.font-size" },
  },
  aiHints: {
    priority: "high",
    keywords: [
      "strength",
      "confidence",
      "evidence",
      "high",
      "medium",
      "low",
      "score",
      "tag",
      "pill",
    ],
    selectionCriteria: {
      "level.High":
        "Use the level computed by lib/rules/confidence.ts; never pick it by judgement.",
      "level.Med": "As computed.",
      "level.Low": "As computed; cards built on Low also show a gap card (AC13.1).",
      "of.strength": "Themes and findings.",
      "of.confidence": "Opportunities.",
    },
    usage: {
      useCases: [
        "Status line of a theme or opportunity card",
        "Each finding in the quick audit",
        "Report theme headers",
      ],
      commonPatterns: [
        { name: "Theme card", composition: "Tree card > status line > StrengthTag(of=strength)" },
      ],
      antiPatterns: [
        {
          scenario: "Showing strength by colour alone, e.g. a coloured dot or border",
          reason: "People who don't see colour, and printouts, lose the meaning.",
          alternative: "Use StrengthTag: word, dots and colour together.",
        },
        {
          scenario: "Using a numeric score or percentage instead",
          reason:
            "Phase 1 has no impact score; numbers suggest precision the evidence doesn't have.",
          alternative: "Use the three levels.",
        },
        {
          scenario: 'Saying "confidence" on a theme or "strength" on an opportunity',
          reason: "They mean different things (AC12.6, AC12.11).",
          alternative: "Set `of` from the card type.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
