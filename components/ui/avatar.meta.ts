import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./avatar.tokens.json";

/** Avatar's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const avatarMeta = {
  component: {
    name: "Avatar",
    category: "atoms",
    type: "display",
    description:
      "A person's initials in a small circle, or their picture. Decorative: their name or email always sits next to it or in the control's name.",
    path: "components/ui/avatar.tsx",
    status: "built",
  },
  props: {
    name: {
      type: "string",
      description: "Name or email the initials come from.",
      required: true,
    },
    src: {
      type: "string | null",
      description: "A picture, when there is one.",
    },
    size: {
      type: "enum",
      description: "24 or 32 px.",
      values: ["sm", "md"],
      default: "sm",
    },
  },
  variants: {
    axes: {
      size: ["sm", "md"],
    },
    purpose: {
      "size.sm": "In menus and rows.",
      "size.md": "In headers and comments.",
    },
  },
  relationships: {
    commonPartners: ["Menu (account menu)", "Table"],
    role: "none (aria-hidden)",
    keyboardSupport: "Not focusable.",
    screenReader: "Hidden; the name next to it is read.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "low",
    keywords: ["avatar", "initials", "profile", "user"],
    selectionCriteria: {
      "size.sm": "Default.",
      "size.md": "Where the person is the subject.",
    },
    usage: {
      useCases: ["Account menu"],
      commonPatterns: [
        {
          name: "Account",
          composition: "Menu trigger: Avatar + email",
        },
      ],
      antiPatterns: [
        {
          scenario: "An avatar alone as the only way to identify someone",
          reason: "Initials are ambiguous.",
          alternative: "Show the name or email too.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
