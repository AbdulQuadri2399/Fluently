import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./CanvasControls.tokens.json";

/** CanvasControls's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const canvasControlsMeta = {
  component: {
    name: "CanvasControls",
    category: "molecules",
    type: "interactive",
    description:
      "Zoom out, zoom in and fit, floating bottom-right of the canvas. Fit animates over 300 ms; zoom steps don't. Each button has its name as a tooltip.",
    path: "components/canvas/CanvasControls.tsx",
    status: "built",
  },
  props: {
    labels: {
      type: "{ zoomOut, zoomIn, fit }",
      description: "Spoken names, from 03.",
      required: true,
    },
  },
  variants: {
    axes: {
      control: ["zoom-out", "zoom-in", "fit"],
    },
    purpose: {
      "control.zoom-out": "See more of the tree.",
      "control.zoom-in": "Read cards closer.",
      "control.fit": "Bring the whole tree into view.",
    },
  },
  relationships: {
    requires: ["React Flow provider", "Tooltip"],
    commonPartners: ["Lane", "Tree card"],
    role: "group of buttons",
    keyboardSupport: "Tab to each; Enter activates; tooltips show on focus.",
    screenReader: "Each button by its name.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["zoom", "fit", "canvas controls", "toolbar", "map controls"],
    selectionCriteria: {
      "control.zoom-out": "Always shown.",
      "control.zoom-in": "Always shown.",
      "control.fit": "Always shown.",
    },
    usage: {
      useCases: ["Zoom the tree"],
      commonPatterns: [
        {
          name: "Canvas",
          composition: "Tree canvas > CanvasControls bottom-right",
        },
      ],
      antiPatterns: [
        {
          scenario: "Controls without names",
          reason: "Icon-only buttons need words for screen readers.",
          alternative: "Pass labels from 03.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
