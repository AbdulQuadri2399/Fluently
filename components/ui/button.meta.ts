import type { ComponentMeta } from "@/lib/design-system/schema";

/**
 * Button's description for AI agents (specs/design-system/05-agent-readiness.md). Lives next to the
 * component; `pnpm test` checks it against the schema, the token files and the code.
 */
export const buttonMeta = {
  component: {
    name: "Button",
    category: "atoms",
    type: "interactive",
    description:
      "Starts an action on this page: saving, starting a run, confirming, cancelling or deleting. Not for going to another page (use Link).",
    path: "components/ui/button.tsx",
    status: "built",
    figma: { nodeId: "3:122" },
  },
  props: {
    variant: {
      type: "enum",
      values: ["primary", "secondary", "ghost", "danger"],
      default: "primary",
      description: "How much weight the action has. See variants.purpose.",
    },
    size: {
      type: "enum",
      values: ["default", "sm", "icon"],
      default: "default",
      description: "36 px default, 32 px small (dense rows, toolbars), 36 px square icon-only.",
    },
    children: {
      type: "ReactNode",
      required: true,
      description: 'The label, a verb that says what happens ("Start research", "Delete theme").',
    },
    loading: {
      type: "boolean",
      default: false,
      description:
        "Shows a spinner (three dots under reduced motion), swaps in loadingLabel, and ignores clicks.",
    },
    loadingLabel: {
      type: "string",
      description:
        'The "…ing" label shown while loading ("Starting…"). Copy comes from the screens and wording file (03).',
    },
    disabledReason: {
      type: "string",
      description:
        "Blocks the action but keeps the button focusable, and tells people why (tooltip and screen-reader description). Use instead of `disabled`.",
    },
    "aria-label": {
      type: "string",
      description: 'Required when size is "icon": the spoken name of the action.',
    },
    asChild: {
      type: "boolean",
      default: false,
      description: "Renders the child element (for example a Link) with button styling.",
    },
    onClick: {
      type: "(event) => void",
      description: "Runs the action. Not called while loading or blocked.",
    },
  },
  variants: {
    axes: {
      variant: ["primary", "secondary", "ghost", "danger"],
      size: ["default", "sm", "icon"],
    },
    purpose: {
      "variant.primary": "The one action that moves the work forward on this view. Filled black.",
      "variant.secondary": "Other useful actions next to the main one. Outlined.",
      "variant.ghost": "Quiet actions: Cancel, Minimise, Undo in a toast, row actions.",
      "variant.danger":
        "An action that deletes or can't be undone, usually inside a confirm dialog.",
      "size.default": "Standard height for forms, dialogs and page actions.",
      "size.sm": "Dense places: tables, toolbars, side panel rows, toasts.",
      "size.icon": "Icon-only, for well-known actions (close, more, expand) with a spoken name.",
    },
    invalidCombinations: [
      {
        axes: { variant: "danger", size: "icon" },
        reason: "A destructive action must say in words what it destroys.",
      },
      {
        axes: { variant: "primary", size: "icon" },
        reason: "The main action of a view needs a visible word, not just an icon.",
      },
    ],
  },
  relationships: {
    commonPartners: ["Dialog", "Toast", "Tooltip", "Form", "Decision bar", "Menu"],
    optionalSibling: ["Button"],
    triggers: ["Dialog (confirm before danger)", "Toast (result, with Undo)"],
    blocksWhen: [
      {
        when: "loading is true",
        effect: "Clicks are ignored; aria-busy is set; the label shows loadingLabel.",
      },
      {
        when: "disabledReason is set",
        effect: "Clicks are ignored; the reason is the tooltip and the accessible description.",
      },
    ],
    exposesState: ["data-variant", "aria-disabled", "aria-busy"],
    role: "button",
    keyboardSupport: "Tab to focus (visible 2 px ring); Enter or Space activates.",
    screenReader:
      "Announced by its label, or aria-label when icon-only. When blocked, the reason is read as its description; when loading, as busy.",
  },
  tokens: {
    color: {
      "primary.bg": "button.primary.bg",
      "primary.bg-hover": "button.primary.bg-hover",
      "primary.fg": "button.primary.fg",
      "secondary.bg": "button.secondary.bg",
      "secondary.bg-hover": "button.secondary.bg-hover",
      "secondary.fg": "button.secondary.fg",
      "secondary.border": "button.secondary.border",
      "ghost.bg-hover": "button.ghost.bg-hover",
      "ghost.fg": "button.ghost.fg",
      "danger.bg": "button.danger.bg",
      "danger.bg-hover": "button.danger.bg-hover",
      "danger.fg": "button.danger.fg",
      "focus-ring": "button.focus-ring",
    },
    opacity: { disabled: "button.disabled-opacity" },
    border: { radius: "button.radius" },
    spacing: {
      height: "button.height",
      "height-sm": "button.height-sm",
      "padding-x": "button.padding-x",
      "padding-x-sm": "button.padding-x-sm",
      gap: "button.gap",
    },
    typography: { "font-size": "button.font-size" },
    motion: {
      duration: "button.duration",
      ease: "button.ease",
      "spinner-duration": "button.spinner-duration",
      "spinner-ease": "button.spinner-ease",
    },
  },
  aiHints: {
    priority: "high",
    keywords: [
      "button",
      "action",
      "submit",
      "save",
      "confirm",
      "cancel",
      "delete",
      "start",
      "run",
      "CTA",
    ],
    selectionCriteria: {
      "variant.primary":
        "Use for the single action that progresses the task on this view; never more than one.",
      "variant.secondary":
        "Use for alternatives next to a primary, or when no single action dominates.",
      "variant.ghost":
        "Use for dismissing, cancelling, undoing, or low-emphasis actions in dense areas.",
      "variant.danger":
        "Use only for deleting or irreversible actions, ideally as the confirm button in a Dialog.",
      "size.default": "Default everywhere unless the area is dense.",
      "size.sm": "Use inside tables, toolbars, the side panel, toasts and decision bars.",
      "size.icon":
        "Use only for close, more (⋯), expand/collapse, zoom; always with aria-label and a Tooltip.",
    },
    usage: {
      useCases: [
        "Start research or a quick audit",
        "Approve objectives on the brief",
        "Confirm a delete in a dialog",
        "Undo inside a toast",
        "Close a panel or dialog (icon)",
      ],
      commonPatterns: [
        {
          name: "Confirm a destructive action",
          composition:
            'Dialog > footer: Button(ghost, "Cancel") + Button(danger, "Delete theme"), danger last',
        },
        {
          name: "Page actions",
          composition:
            'Page header: Button(secondary, "Edit brief") + Button(primary, "Start research"), primary last',
        },
        {
          name: "Undo after delete",
          composition: 'Toast: message + Button(ghost, sm, "Undo")',
        },
      ],
      antiPatterns: [
        {
          scenario: "Two primary buttons in the same view",
          reason: "People can't tell which action moves the work forward.",
          alternative: "Keep one primary; make the others secondary or ghost.",
        },
        {
          scenario: "Button used to go to another page",
          reason:
            "Screen readers and browsers treat navigation differently; it breaks open-in-new-tab.",
          alternative: "Use Link, or Button with asChild wrapping a Link.",
        },
        {
          scenario: "Disabled button with no explanation (the native disabled attribute)",
          reason: "It can't be focused, so keyboard and screen-reader users never learn why.",
          alternative: "Set disabledReason with words from the screens and wording file (03).",
        },
        {
          scenario: "Icon-only button without aria-label",
          reason: "It has no spoken name.",
          alternative: "Add aria-label and a Tooltip with the same words.",
        },
        {
          scenario: "Danger variant for something reversible, like Remove filter or Close",
          reason: "Red should mean loss; overusing it hides real risk.",
          alternative: "Use ghost or secondary.",
        },
        {
          scenario:
            'Colours or sizes set with raw values or purpose tokens on a Button (className="bg-black h-10")',
          reason: "It bypasses the theme; client brands and dark mode break.",
          alternative: "Pick a variant and size; if none fits, add a variant to the core (DS3).",
        },
      ],
    },
  },
} satisfies ComponentMeta;
