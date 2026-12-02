/**
 * Gives one component its own tokens (specs/design-system/05-agent-readiness.md, plan step 5).
 *
 *   pnpm tsx scripts/ds-componentize.ts <path/to/Component.tsx> <ComponentName> [--dry]
 *
 * 1. Rewrites purpose colour classes ("bg-surface", "hover:text-muted", "border-t-line/60") and
 *    purpose CSS variables ("var(--ink)", "shadow-(--shadow-1)", "shadow-elev-1") in the file to the
 *    component's own variables ("bg-(--side-panel-surface)").
 * 2. Writes <Component>.tokens.json next to it: one token per purpose name used, pointing at it.
 * 3. Writes (or replaces) the component's block of CSS variables in app/globals.css.
 * Rendering is unchanged: each new variable is set to the purpose variable it replaced.
 * Anything it can't map (raw colours, other components' variables) is listed for a person to fix.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";

type Purpose = { path: string; role: string; type: string };

/** Purpose CSS variable → purpose token and the short name the component token gets. */
const PURPOSE: Record<string, Purpose> = {
  paper: { path: "bg.page", role: "page", type: "color" },
  canvas: { path: "bg.canvas", role: "canvas", type: "color" },
  surface: { path: "bg.surface", role: "surface", type: "color" },
  soft: { path: "bg.subtle", role: "subtle", type: "color" },
  line: { path: "border.hairline", role: "border", type: "color" },
  "line-strong": { path: "border.strong", role: "border-strong", type: "color" },
  field: { path: "border.field", role: "field", type: "color" },
  wire: { path: "line.connector", role: "connector", type: "color" },
  ink: { path: "text.default", role: "ink", type: "color" },
  muted: { path: "text.muted", role: "muted", type: "color" },
  action: { path: "action.bg", role: "action", type: "color" },
  "action-hover": { path: "action.bg-hover", role: "action-hover", type: "color" },
  "on-action": { path: "text.on-action", role: "on-action", type: "color" },
  ok: { path: "status.ok", role: "ok", type: "color" },
  "ok-bg": { path: "status.ok-bg", role: "ok-bg", type: "color" },
  warn: { path: "status.warn", role: "warn", type: "color" },
  "warn-bg": { path: "status.warn-bg", role: "warn-bg", type: "color" },
  bad: { path: "status.bad", role: "bad", type: "color" },
  "bad-bg": { path: "status.bad-bg", role: "bad-bg", type: "color" },
  "bad-hover": { path: "status.bad-hover", role: "bad-hover", type: "color" },
  info: { path: "accent.default", role: "accent", type: "color" },
  "info-bg": { path: "accent.subtle", role: "accent-bg", type: "color" },
  "shadow-1": { path: "elevation.float", role: "shadow-float", type: "shadow" },
  "shadow-2": { path: "elevation.overlay", role: "shadow-overlay", type: "shadow" },
  "duration-fast": { path: "duration.fast", role: "duration-fast", type: "duration" },
  "duration-base": { path: "duration.base", role: "duration-base", type: "duration" },
  "duration-slow": { path: "duration.slow", role: "duration-slow", type: "duration" },
};

const NAMES = Object.keys(PURPOSE)
  .filter((k) => !k.startsWith("shadow") && !k.startsWith("duration"))
  .sort((a, b) => b.length - a.length)
  .join("|");
// Utilities whose bare arbitrary value would be ambiguous need a "color:" hint.
const HINTED = new Set(["text", "border", "outline", "ring", "divide", "decoration", "stroke"]);
const CLASS = new RegExp(
  String.raw`(?<![\w-])(bg|text|border(?:-[trblxyse])?|outline|ring|ring-offset|fill|stroke|divide|decoration|caret|accent|from|via|to|placeholder)-(${NAMES})(?=[\s"'\`/)\]}:]|$)`,
  "g",
);

export function kebab(name: string) {
  return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

export function componentize(source: string, prefix: string) {
  const used = new Map<string, Purpose>();
  const use = (key: string) => {
    const p = PURPOSE[key]!;
    used.set(key, p);
    return `--${prefix}-${p.role}`;
  };
  let out = source.replace(CLASS, (_m, util: string, name: string) => {
    const v = use(name);
    const base = util.split("-")[0]!;
    return `${util}-(${HINTED.has(base) || util.startsWith("border-") ? "color:" : ""}${v})`;
  });
  out = out
    .replace(/\bshadow-elev-1\b/g, () => `shadow-(${use("shadow-1")})`)
    .replace(/\bshadow-elev-2\b/g, () => `shadow-(${use("shadow-2")})`)
    .replace(
      /\bduration-(fast|base|slow)\b(?!-)/g,
      (_m, d: string) => `duration-(${use(`duration-${d}`)})`,
    )
    .replace(/--([a-z][a-z0-9-]*)/g, (m, name: string) =>
      name.startsWith(`${prefix}-`) || !PURPOSE[name] ? m : use(name),
    );
  const unknown = [
    ...new Set([
      ...(out.match(/--[a-z][a-z0-9-]*/g) ?? []).filter((v) => !v.startsWith(`--${prefix}-`)),
      ...(out.match(/#[0-9a-f]{3,8}\b|rgba?\(/gi) ?? []),
    ]),
  ];
  return { out, used, unknown };
}

function tokenFile(prefix: string, used: Map<string, Purpose>, existing: Record<string, unknown>) {
  const tree: Record<string, unknown> = { ...existing };
  for (const p of [...used.values()].sort((a, b) => a.role.localeCompare(b.role)))
    tree[p.role] ??= { $type: p.type, $value: `{${p.path}}` };
  return { [prefix]: tree };
}

function cssBlock(name: string, file: string, prefix: string, tree: Record<string, unknown>) {
  const purposeVar = Object.fromEntries(Object.entries(PURPOSE).map(([k, p]) => [p.path, k]));
  const lines = Object.entries(tree)
    .filter(([k]) => !k.startsWith("$"))
    .map(([role, t]) => {
      const ref = /^\{(.+)\}$/.exec(String((t as { $value: unknown }).$value))?.[1];
      const v = ref && purposeVar[ref] ? `var(--${purposeVar[ref]})` : null;
      if (!v) throw new Error(`${prefix}.${role}: no CSS variable for ${ref}; add it by hand`);
      return `  --${prefix}-${role}: ${v};`;
    });
  return `/* ${name} (${file}) */\n:root {\n${lines.join("\n")}\n}\n`;
}

if (process.argv[1]?.endsWith("ds-componentize.ts")) {
  const [file, name, flag] = process.argv.slice(2);
  if (!file || !name)
    throw new Error("usage: ds-componentize.ts <file.tsx> <ComponentName> [--dry]");
  const prefix = kebab(name);
  const { out, used, unknown } = componentize(readFileSync(file, "utf8"), prefix);
  const tokensPath = file.replace(/\.tsx$/, ".tokens.json");
  const existing = existsSync(tokensPath)
    ? (JSON.parse(readFileSync(tokensPath, "utf8"))[prefix] as Record<string, unknown>)
    : {};
  const tokens = tokenFile(prefix, used, existing);
  const block = cssBlock(name, tokensPath, prefix, tokens[prefix] as Record<string, unknown>);
  console.log(
    `${name} (--${prefix}-*): ${used.size} purpose tokens → ${[...used.values()].map((p) => p.role).join(", ")}`,
  );
  if (unknown.length) console.log(`  fix by hand: ${unknown.join(", ")}`);
  if (flag === "--dry") process.exit(0);
  writeFileSync(file, out);
  writeFileSync(tokensPath, `${JSON.stringify(tokens, null, 2)}\n`);
  let css = readFileSync("app/globals.css", "utf8");
  const marker = `/* ${name} (${tokensPath}) */`;
  const at = css.indexOf(marker);
  if (at >= 0) {
    const end = css.indexOf("}\n", at) + 2;
    css = css.slice(0, at) + block + css.slice(end);
  } else {
    const theme = css.indexOf("@theme inline {");
    css = `${css.slice(0, theme)}${block}\n${css.slice(theme)}`;
  }
  writeFileSync("app/globals.css", css);
}
