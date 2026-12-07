import { describeTokens } from "@/lib/design-system/describeTokens";
import type { ComponentMeta } from "@/lib/design-system/schema";
import tokens from "./NodeCard.tokens.json";

/** TreeCard's description for AI agents (specs/design-system/05, 06-motion.md). */
export const treeCardMeta = {
  component: {
    name: "TreeCard",
    category: "organisms",
    type: "interactive",
    description:
      "One card on the Opportunity Solution Tree canvas (objective, email, evidence, finding, theme, opportunity, gap…): its reference number and title, markers, a status circle, and, only when something is hidden, a footer line that says what opening shows (DS31).",
    path: "components/canvas/NodeCard.tsx",
    status: "built",
    figma: {
      nodeId: null,
    },
  },
  props: {
    node: {
      type: "TreeNode",
      required: true,
      description: "The card's data (type, title, status, stale, provenance, confidence).",
    },
    running: {
      type: "boolean",
      required: true,
      description: "Whether its stage is running now.",
    },
    selected: {
      type: "boolean",
      description: "Open in the side panel: ink outline and halo.",
    },
    expanded: {
      type: "boolean",
      description: "Shows the card's contents in place; cards below make room.",
    },
    onToggle: {
      type: "(id) => void",
      description: "Expand or collapse; without it the card shows no opener.",
    },
    cardRef: {
      type: "string",
      description: 'Reference number ("F3", "T1", "Gap 1"); hovering explains it (DS30, DS31).',
    },
    links: {
      type: "string[]",
      description: "Reference numbers of the cards it is built from, shown when opened (DS31).",
    },
  },
  variants: {
    axes: {
      state: ["default", "selected", "dimmed", "ai-suggested", "failed"],
      expansion: ["collapsed", "expanded"],
    },
    purpose: {
      "state.default": "Resting on the canvas.",
      "state.selected": "Open in the side panel: ink outline plus a soft halo.",
      "state.dimmed": "Off the traced path: 35% opacity, not clickable.",
      "state.ai-suggested": "Proposed by the AI and not accepted yet: dashed edge.",
      "state.failed": 'Its step failed: red edge and a "Failed" marker, no status circle.',
      "expansion.collapsed":
        "Number and title, plus warnings. Findings, themes, opportunities and gaps hide their summary line and tags until opened; other cards keep their one status line.",
      "expansion.expanded":
        "Adds the summary, tags and contents (built from, why, sources, proof, preview) below; 200 ms, cards below make room.",
    },
    invalidCombinations: [
      {
        axes: {
          state: "dimmed",
          expansion: "expanded",
        },
        reason: "Dimmed cards aren't clickable, so they can't be expanded.",
      },
    ],
  },
  relationships: {
    mustBeChildOf: ["Canvas lane", "List view"],
    mustBeParentOf: ["StatusCircle", "StrengthTag (themes, opportunities)"],
    optionalSibling: ["TreeCard"],
    commonPartners: ["Side panel", "Connector", "AttachmentStrip", "StatusCircle", "StrengthTag"],
    triggers: ["Side panel (click)", "Trace mode (from the side panel)"],
    blocksWhen: [
      {
        when: "dimmed while tracing",
        effect: "Pointer events off; Esc clears tracing.",
      },
    ],
    exposesState: ["data-testid", "data-dimmed"],
    role: "group (a React Flow node), with a footer button to open it when something is hidden",
    keyboardSupport:
      "Tab reaches the footer button (aria-expanded, aria-controls); Enter selects the card; Esc clears tracing.",
    screenReader:
      "Reads the title, the status line and markers as words; the status circle reads its state; the type icon is hidden.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "high",
    keywords: [
      "card",
      "node",
      "tree",
      "canvas",
      "theme",
      "opportunity",
      "finding",
      "evidence",
      "objective",
      "stage",
    ],
    selectionCriteria: {
      "state.default": "Normal.",
      "state.selected": "When its id is the open card.",
      "state.dimmed": "When tracing and it isn't on the path.",
      "state.ai-suggested": "When the AI proposed it and nobody accepted it.",
      "state.failed": "When its node status is failed.",
      "expansion.collapsed": "Default.",
      "expansion.expanded": "When the person expands it.",
    },
    usage: {
      useCases: ["Every item on the tree canvas", "Rows in the list view"],
      commonPatterns: [
        {
          name: "Theme card",
          composition:
            'TreeCard > "T1" + title + footer "Show 3 findings and why"; opened: summary + StrengthTag + Built from + Why this strength',
        },
        {
          name: "Opener on a card with nothing hidden",
          composition: "Never: objectives, a passed ethics check and overrides have no footer",
        },
        {
          name: "Email card",
          composition:
            'TreeCard > title + "2 buttons · no preheader" + AttachmentStrip(email) + StatusCircle',
        },
      ],
      antiPatterns: [
        {
          scenario: "Showing the stage with a coloured edge or tint on the card",
          reason:
            "Stage is shown by the numbered lane header (DS12); colour on cards is reserved for attention.",
          alternative: 'Rely on the lane header; spell out "3 · Theme" outside the canvas.',
        },
        {
          scenario: "More than one status line, or long paragraphs on the card",
          reason: "Cards say one thing; the canvas becomes unreadable.",
          alternative: "Keep one status line; put detail in the side panel or the expanded view.",
        },
        {
          scenario: "Using colour alone for a marker (a red dot for failed)",
          reason: "Colour-blind users and printouts lose it.",
          alternative: 'Markers always have words: "Failed", "Out of date".',
        },
        {
          scenario: "Animating cards on hover (lift, scale)",
          reason: "Hover is frequent; movement there feels busy (06-motion.md).",
          alternative: "Change the background colour only.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
