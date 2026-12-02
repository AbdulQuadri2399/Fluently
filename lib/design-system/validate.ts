import type { ComponentMeta } from "./schema";

// The metadata validator (05-agent-readiness.md, plan step 4): fails the build when a component's
// description would leave an AI agent guessing, or when it drifts from the token files and the code.

type TokenTree = Record<string, unknown>;
export type ValidationContext = {
  /** The component's own token file (e.g. components/ui/button.tokens.json). */
  componentTokens: TokenTree;
  /** The theme's purpose-named tokens (design-system/tokens/fluently.purpose.tokens.json). */
  purposeTokens: TokenTree;
  /** app/globals.css, where component tokens become CSS variables. */
  css: string;
  /** The component's source code. */
  source: string;
};

const isToken = (n: unknown): n is { $value: unknown } =>
  typeof n === "object" && n !== null && "$value" in n;

/** Every token path in a DTCG tree, e.g. "button.primary.bg". */
export function tokenPaths(tree: TokenTree, prefix = ""): Map<string, unknown> {
  const out = new Map<string, unknown>();
  for (const [k, v] of Object.entries(tree)) {
    if (k.startsWith("$")) continue;
    const path = prefix ? `${prefix}.${k}` : k;
    if (isToken(v)) out.set(path, v.$value);
    else if (typeof v === "object" && v !== null)
      for (const [p, val] of tokenPaths(v as TokenTree, path)) out.set(p, val);
  }
  return out;
}

/** Purpose-token utility classes and CSS variables that a component must not use directly. */
const PURPOSE_CLASS =
  /(?<![\w-])(?:(?:bg|text|border(?:-[trblxyse])?|outline|ring|ring-offset|fill|stroke|divide|decoration|caret|accent|from|via|to|placeholder)-(?:paper|canvas|surface|soft|line-strong|line|field|wire|ink|muted|action-hover|action|on-action|ok-bg|ok|warn-bg|warn|bad-bg|bad-hover|bad|info-bg|info)|shadow-elev-[12])(?![\w-])/g;
const RAW_COLOUR = /#[0-9a-f]{3,8}\b|rgba?\(/gi;

export function validateMeta(meta: ComponentMeta, ctx: ValidationContext): string[] {
  const issues: string[] = [];
  const say = (p: string) => issues.push(`${meta.component.name}: ${p}`);
  const prefix = meta.component.name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();

  // Variants: every value has a purpose and a selection criterion.
  for (const [axis, values] of Object.entries(meta.variants.axes)) {
    if (!values.length) say(`axis "${axis}" has no values`);
    for (const v of values) {
      if (!meta.variants.purpose[`${axis}.${v}`]?.trim()) say(`no purpose for ${axis}.${v}`);
      if (!meta.aiHints.selectionCriteria[`${axis}.${v}`]?.trim())
        say(`no selection criterion for ${axis}.${v}`);
    }
    const prop = meta.props[axis];
    if (prop?.values && prop.values.join("|") !== values.join("|"))
      say(`prop "${axis}" values differ from its variant axis`);
  }
  for (const key of Object.keys(meta.variants.purpose)) {
    const [axis, value] = key.split(".");
    if (!meta.variants.axes[axis!]?.includes(value!))
      say(`purpose "${key}" names no real axis value`);
  }
  for (const combo of meta.variants.invalidCombinations ?? []) {
    if (!combo.reason.trim()) say("an invalid combination has no reason");
    for (const [axis, value] of Object.entries(combo.axes))
      if (!meta.variants.axes[axis]?.includes(value))
        say(`invalid combination names ${axis}.${value}, which isn't a real value`);
  }

  // Accessibility lives in relationships.
  for (const f of ["role", "keyboardSupport", "screenReader"] as const)
    if (!meta.relationships[f]?.trim()) say(`relationships.${f} is empty`);

  // AI hints.
  if (!meta.aiHints.keywords.length) say("no keywords");
  if (!meta.aiHints.usage.useCases.length) say("no use cases");
  const anti = meta.aiHints.usage.antiPatterns;
  if (meta.aiHints.priority === "high" && anti.length < 3)
    say("high-priority components need at least 3 anti-patterns");
  for (const a of anti)
    if (!a.scenario.trim() || !a.reason.trim() || !a.alternative.trim())
      say(`anti-pattern "${a.scenario}" is missing a reason or alternative`);

  // Tokens: component-scoped, real, pointing at real purpose tokens, present as CSS variables.
  const own = tokenPaths(ctx.componentTokens);
  const purpose = tokenPaths(ctx.purposeTokens);
  const used = new Set<string>();
  for (const group of Object.values(meta.tokens))
    for (const name of Object.values(group ?? {})) {
      used.add(name);
      if (!name.startsWith(`${prefix}.`)) say(`token "${name}" isn't scoped to ${prefix}`);
      if (!own.has(name)) {
        say(`token "${name}" isn't in the component's token file`);
        continue;
      }
      const ref = own.get(name);
      const m = typeof ref === "string" ? /^\{(.+)\}$/.exec(ref) : null;
      if (!m) say(`token "${name}" must point at a purpose token, not a raw value`);
      else if (!purpose.has(m[1]!))
        say(`token "${name}" points at "${m[1]}", which isn't a purpose token`);
      const cssVar = `--${name.replace(/\./g, "-")}`;
      if (!ctx.css.includes(`${cssVar}:`))
        say(`CSS variable ${cssVar} is missing from globals.css`);
    }
  for (const name of own.keys())
    if (!used.has(name)) say(`token "${name}" is defined but not described`);

  // The code uses only its own tokens.
  for (const hit of ctx.source.match(PURPOSE_CLASS) ?? [])
    say(`code uses purpose class "${hit}" directly`);
  for (const hit of ctx.source.match(RAW_COLOUR) ?? []) say(`code uses a raw colour "${hit}"`);
  for (const v of ctx.source.match(/--[a-z][a-z0-9-]*/g) ?? [])
    if (!v.startsWith(`--${prefix}-`))
      say(`code uses CSS variable ${v}, which isn't ${prefix}'s own`);

  return issues;
}
