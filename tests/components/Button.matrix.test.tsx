import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button, type ButtonProps } from "@/components/ui/button";
import { buttonMeta } from "@/components/ui/button.meta";

// Button's visual test surface: every combination the metadata allows renders, uses only the
// Button's own tokens, and icon-only buttons carry a spoken name (button.meta.ts).
const variants = buttonMeta.variants.axes.variant as NonNullable<ButtonProps["variant"]>[];
const sizes = buttonMeta.variants.axes.size as NonNullable<ButtonProps["size"]>[];
const invalid = (v: string, s: string) =>
  (buttonMeta.variants.invalidCombinations ?? []).some(
    (c) => c.axes.variant === v && c.axes.size === s,
  );
const combos = variants
  .flatMap((v) => sizes.map((s) => [v, s] as const))
  .filter(([v, s]) => !invalid(v, s));

describe("Button matrix (button.meta.ts)", () => {
  it("allows 10 of the 12 combinations; danger and primary can't be icon-only", () => {
    expect(combos).toHaveLength(10);
    expect(invalid("danger", "icon")).toBe(true);
    expect(invalid("primary", "icon")).toBe(true);
  });

  it.each(combos)("%s × %s renders with only --button-* tokens", (variant, size) => {
    render(
      <Button
        variant={variant}
        size={size}
        aria-label={size === "icon" ? "More actions" : undefined}
      >
        {size === "icon" ? "⋯" : "Start research"}
      </Button>,
    );
    const btn = screen.getByRole("button", {
      name: size === "icon" ? "More actions" : "Start research",
    });
    expect(btn).toHaveAttribute("data-variant", variant);
    const vars = btn.className.match(/--[a-z][a-z0-9-]*/g) ?? [];
    expect(vars.length).toBeGreaterThan(5);
    expect(vars.every((v) => v.startsWith("--button-"))).toBe(true);
    expect(btn.className).toContain(`--button-${variant}-`);
  });
});
