// The contract every component's description must satisfy (specs/design-system/05-agent-readiness.md),
// from the agentic-design-systems skill. Agents read these files to pick the right component, variant
// and tokens without inventing patterns. `validateMeta` (./validate.ts) enforces it in `pnpm test`.

export type PropDef = {
  type: string;
  required?: boolean;
  default?: string | number | boolean | null;
  description: string;
  /** For string unions: the allowed values. */
  values?: readonly string[];
};

export type AntiPattern = { scenario: string; reason: string; alternative: string };

export type ComponentMeta = {
  component: {
    name: string;
    category: "atoms" | "molecules" | "organisms";
    type: "interactive" | "display" | "container" | "input" | "navigation";
    description: string;
    /** Where the component lives in the repo. */
    path: string;
    /** Built, needed for Fluently soon, or core for client work (04-components.md). */
    status: "built" | "fluently-soon" | "core-for-clients";
    figma?: { nodeId: string | null };
  };
  props: Record<string, PropDef>;
  variants: {
    /** Independent dimensions, e.g. appearance × size. */
    axes: Record<string, readonly string[]>;
    /** What each axis value is for, keyed "axis.value". Every value needs one. */
    purpose: Record<string, string>;
    invalidCombinations?: { axes: Record<string, string>; reason: string }[];
  };
  relationships: {
    requires?: string[];
    mustBeChildOf?: string[];
    mustBeParentOf?: string[];
    optionalSibling?: string[];
    commonPartners?: string[];
    triggers?: string[];
    blocksWhen?: { when: string; effect: string }[];
    exposesState?: string[];
    role: string;
    keyboardSupport: string;
    screenReader: string;
  };
  /** Component-scoped token names only (e.g. "button.primary.bg"), grouped by kind. */
  tokens: {
    color?: Record<string, string>;
    spacing?: Record<string, string>;
    typography?: Record<string, string>;
    border?: Record<string, string>;
    motion?: Record<string, string>;
    elevation?: Record<string, string>;
    opacity?: Record<string, string>;
  };
  aiHints: {
    priority: "high" | "medium" | "low";
    keywords: string[];
    /** When to choose each axis value, keyed "axis.value". */
    selectionCriteria: Record<string, string>;
    usage: {
      useCases: string[];
      commonPatterns: { name: string; composition: string }[];
      antiPatterns: AntiPattern[];
    };
  };
};

/**
 * A component the system plans but hasn't built (04: "core for clients"). Agents see it in the
 * index so they don't invent their own; it gets a full ComponentMeta, tokens and code only when a
 * client or Fluently needs it.
 */
export type PlannedComponent = {
  name: string;
  category: ComponentMeta["component"]["category"];
  type: ComponentMeta["component"]["type"];
  description: string;
  /** Where it will live when built. */
  plannedPath: string;
  variants: string[];
  keywords: string[];
  /** What to use today instead. */
  meanwhile: string;
};
