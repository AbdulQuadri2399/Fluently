import type { ComponentMeta } from "@/lib/design-system/schema";

/** CitationMarker's description for AI agents (specs/design-system/05, 06-motion.md). */
export const citationMarkerMeta = {
  component: {
    name: "CitationMarker",
    category: "atoms",
    type: "interactive",
    description:
      "A source number after a sentence in the report: ink-blue superscript linking to its reference, with a preview card on hover (after 300 ms) or keyboard focus (at once).",
    path: "components/report/CitationMarker.tsx",
    status: "built",
    figma: {
      nodeId: null,
    },
  },
  props: {
    n: {
      type: "number",
      required: true,
      description: "The reference number.",
    },
    title: {
      type: "string",
      required: true,
      description: "Source title for the preview.",
    },
    detail: {
      type: "string",
      description: "Kind, authors, year.",
    },
    label: {
      type: "string",
      required: true,
      description: 'Spoken name: "Source 3: …".',
    },
  },
  variants: {
    axes: {
      state: ["rest", "previewing", "target"],
    },
    purpose: {
      "state.rest": "Small ink-blue superscript number.",
      "state.previewing": "Card rises 4 px into view, 150 ms (DS19).",
      "state.target":
        "After clicking, the reference it points to glows pale blue, fading over 1.5 s.",
    },
  },
  relationships: {
    mustBeChildOf: ["Report paragraph or list item"],
    requires: ["Reference list with matching ids (ref-n)"],
    commonPartners: ["Reference list"],
    triggers: ["Scroll to the reference"],
    role: "link",
    keyboardSupport: "Tab focuses it and shows the preview at once; Enter jumps to the reference.",
    screenReader:
      'Announced as "Source 3: title"; the preview card is hidden from screen readers because the label already says it.',
  },
  tokens: {
    color: {
      fg: "citation-marker.fg",
      "card-bg": "citation-marker.card-bg",
      "card-fg": "citation-marker.card-fg",
      "card-muted": "citation-marker.card-muted",
      "card-border": "citation-marker.card-border",
      glow: "citation-marker.glow",
    },
    border: {
      "card-radius": "citation-marker.card-radius",
    },
    motion: {
      "hover-delay": "citation-marker.hover-delay",
      enter: "citation-marker.enter",
      ease: "citation-marker.ease",
    },
    elevation: {
      "card-shadow": "citation-marker.card-shadow",
    },
  },
  aiHints: {
    priority: "high",
    keywords: ["citation", "reference", "source", "footnote", "evidence"],
    selectionCriteria: {
      "state.rest": "Default.",
      "state.previewing": "On hover after 300 ms, or on focus.",
      "state.target": "When its reference is the page target.",
    },
    usage: {
      useCases: ["Findings and opportunities in the Audit Report"],
      commonPatterns: [
        {
          name: "Cited sentence",
          composition: "Sentence text + CitationMarker(1) + CitationMarker(2)",
        },
      ],
      antiPatterns: [
        {
          scenario: "A claim with no source and no label",
          reason: "Every output must be traced to evidence.",
          alternative: "Cite it, or label it AI independent inference.",
        },
        {
          scenario: "Showing the full source inline instead of a number",
          reason: "Breaks reading.",
          alternative: "Use the marker; the preview and reference list carry the detail.",
        },
        {
          scenario: "A preview that only opens on mouse hover",
          reason: "Keyboard users never see it.",
          alternative: "Open on focus too (built in).",
        },
      ],
    },
  },
} satisfies ComponentMeta;
