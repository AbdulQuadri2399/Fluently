import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Contrast checks for every Paper & Ink colour pair, light and dark (DS10, NFR3).
const css = readFileSync("app/globals.css", "utf8");

function block(selector: RegExp): Record<string, string> {
  const m = css.match(selector);
  if (!m?.[1]) throw new Error(`block not found: ${selector}`);
  const vars: Record<string, string> = {};
  for (const [, name, value] of m[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    if (name && value) vars[name] = value;
  }
  return vars;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const f = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r ?? 0) + 0.7152 * f(g ?? 0) + 0.0722 * f(b ?? 0);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const light = block(/:root\s*\{([^}]*)\}/);
const dark = block(/@media \(prefers-color-scheme: dark\)\s*\{\s*:root\s*\{([^}]*)\}/);

const backgrounds = ["paper", "canvas", "surface", "soft"];
const texts = ["ink", "muted", "ok", "warn", "bad", "info"];
const pastelPairs: [string, string][] = [
  ["ok", "ok-bg"],
  ["warn", "warn-bg"],
  ["bad", "bad-bg"],
  ["info", "info-bg"],
  ["on-action", "action"],
];

describe.each([
  ["light", light],
  ["dark", dark],
])("%s theme tokens", (_name, vars) => {
  it.each(texts)("%s has ≥ 4.5:1 contrast on bg, surface and surface-2", (t) => {
    for (const b of backgrounds) {
      const fg = vars[t];
      const bg = vars[b];
      expect(fg, `--${t}`).toBeDefined();
      expect(bg, `--${b}`).toBeDefined();
      expect(contrast(fg ?? "", bg ?? "")).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(pastelPairs)("%s on %s has >= 4.5:1", (fg, bg) => {
    expect(contrast(vars[fg] ?? "", vars[bg] ?? "")).toBeGreaterThanOrEqual(4.5);
  });

  // DS28: livelier colours. Type labels and evidence-kind labels are text on cards (4.5:1); the
  // type icon sits on its tile (3:1, a graphic); solid status pills carry white or dark text.
  const types = [
    "source",
    "finding",
    "friction",
    "theme",
    "objective",
    "email",
    "opportunity",
    "neutral",
  ];
  it.each(types)("type %s: label on a card >= 4.5:1, icon on its tile >= 3:1", (t) => {
    expect(contrast(vars[`type-${t}`] ?? "", vars["surface"] ?? "")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(vars[`type-${t}`] ?? "", vars[`type-${t}-bg`] ?? "")).toBeGreaterThanOrEqual(3);
  });
  it.each(["qualitative", "quantitative", "mixed"])("kind %s on a card >= 4.5:1", (k) => {
    expect(contrast(vars[`kind-${k}`] ?? "", vars["surface"] ?? "")).toBeGreaterThanOrEqual(4.5);
  });
  it.each(["ok", "warn", "bad", "info"])("text on a solid %s pill >= 4.5:1", (s) => {
    expect(contrast(vars["on-status"] ?? "", vars[s] ?? "")).toBeGreaterThanOrEqual(4.5);
  });

  it("connecting lines (wire) have >= 3:1 on the canvas", () => {
    expect(contrast(vars["wire"] ?? "", vars["canvas"] ?? "")).toBeGreaterThanOrEqual(3);
  });
});

describe("motion tokens (06-motion.md, DS18 to DS21)", () => {
  it.each([
    ["duration-fast", "120ms"],
    ["duration-base", "200ms"],
    ["duration-slow", "300ms"],
    ["ease-standard", "cubic-bezier(0.23, 1, 0.32, 1)"],
    ["ease-exit", "cubic-bezier(0.3, 0, 1, 1)"],
    ["ease-emphasis", "cubic-bezier(0.16, 1, 0.3, 1)"],
  ])("--%s is %s", (name, value) => {
    expect(css).toContain(`--${name}: ${value};`);
  });
});
