import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { planned } from "@/lib/design-system/planned";
import { buildIndex, registry } from "@/lib/design-system/registry";
import type { ComponentMeta } from "@/lib/design-system/schema";
import { validateMeta } from "@/lib/design-system/validate";

// The design system's metadata check (specs/design-system/05-agent-readiness.md): every component's
// description is complete, matches its token files and CSS, and its code uses only its own tokens.
const css = readFileSync("app/globals.css", "utf8");
const purposeTokens = JSON.parse(
  readFileSync("design-system/tokens/fluently.purpose.tokens.json", "utf8"),
);
const ctxFor = (m: ComponentMeta) => ({
  componentTokens: JSON.parse(
    readFileSync(m.component.path.replace(/\.tsx$/, ".tokens.json"), "utf8"),
  ),
  purposeTokens,
  css,
  source: readFileSync(m.component.path, "utf8"),
});

function metaFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? metaFiles(p) : p.endsWith(".meta.ts") ? [p] : [];
  });
}

describe("design system metadata", () => {
  it.each(registry.map((m) => [m.component.name, m] as const))(
    "%s passes the validator",
    (_, m) => {
      expect(validateMeta(m, ctxFor(m))).toEqual([]);
    },
  );

  it("every *.meta.ts file is in the registry (one canonical list)", () => {
    const listed = registry.map((m) => m.component.path.replace(/\.tsx$/, ".meta.ts")).sort();
    expect(metaFiles("components").sort()).toEqual(listed);
  });

  it("the agent index is up to date (run: pnpm tsx scripts/build-ds-index.ts)", () => {
    const file = JSON.parse(readFileSync("design-system/metadata/index.json", "utf8"));
    expect(file.components).toEqual(buildIndex());
    expect(file.planned.map((p: { name: string }) => p.name)).toEqual(planned.map((p) => p.name));
  });

  it("planned components are complete, unbuilt and don't clash with built ones", () => {
    const built = new Set(registry.map((m) => m.component.name));
    expect(planned).toHaveLength(14);
    for (const p of planned) {
      expect(built.has(p.name), p.name).toBe(false);
      expect(
        p.description && p.meanwhile && p.keywords.length && p.variants.length,
        p.name,
      ).toBeTruthy();
      expect(statSync(p.plannedPath, { throwIfNoEntry: false }), p.plannedPath).toBeUndefined();
    }
  });
});

describe("the validator catches what would make an agent guess", () => {
  const button = registry.find((m) => m.component.name === "Button")!;
  const ctx = ctxFor(button);
  const clone = () => structuredClone(button) as ComponentMeta;

  it("a variant value with no purpose or selection criterion", () => {
    const m = clone();
    delete (m.variants.purpose as Record<string, string>)["variant.ghost"];
    delete (m.aiHints.selectionCriteria as Record<string, string>)["size.sm"];
    expect(validateMeta(m, ctx)).toEqual(
      expect.arrayContaining([
        "Button: no purpose for variant.ghost",
        "Button: no selection criterion for size.sm",
      ]),
    );
  });

  it("an invalid combination naming a value that doesn't exist", () => {
    const m = clone();
    m.variants.invalidCombinations = [{ axes: { variant: "huge" }, reason: "x" }];
    expect(validateMeta(m, ctx)).toContain(
      "Button: invalid combination names variant.huge, which isn't a real value",
    );
  });

  it("empty accessibility fields and too few anti-patterns", () => {
    const m = clone();
    m.relationships.keyboardSupport = "";
    m.aiHints.usage.antiPatterns = m.aiHints.usage.antiPatterns.slice(0, 1);
    expect(validateMeta(m, ctx)).toEqual(
      expect.arrayContaining([
        "Button: relationships.keyboardSupport is empty",
        "Button: high-priority components need at least 3 anti-patterns",
      ]),
    );
  });

  it("tokens that aren't the component's own, don't exist, or skip the purpose layer", () => {
    const m = clone();
    m.tokens.color = { ...m.tokens.color, rogue: "action.bg", missing: "button.nope" };
    const own = structuredClone(ctx.componentTokens);
    own.button.primary.bg = { $type: "color", $value: "#000000" };
    const out = validateMeta(m, { ...ctx, componentTokens: own });
    expect(out).toEqual(
      expect.arrayContaining([
        'Button: token "action.bg" isn\'t scoped to button',
        "Button: token \"button.nope\" isn't in the component's token file",
        'Button: token "button.primary.bg" must point at a purpose token, not a raw value',
      ]),
    );
  });

  it("a token the CSS doesn't define, and code that bypasses the component's tokens", () => {
    const out = validateMeta(button, {
      ...ctx,
      css: ctx.css.replace("--button-gap:", "--button-gap-renamed:"),
      source: `${ctx.source}\nconst x = "bg-action text-ink"; const y = "var(--ink)"; const z = "#ff0000";`,
    });
    expect(out).toEqual(
      expect.arrayContaining([
        "Button: CSS variable --button-gap is missing from globals.css",
        'Button: code uses purpose class "bg-action" directly',
        'Button: code uses purpose class "text-ink" directly',
        "Button: code uses CSS variable --ink, which isn't button's own",
        'Button: code uses a raw colour "#ff0000"',
      ]),
    );
  });
});
