import { describe, expect, it } from "vitest";
import { emailCopy as c } from "@/components/email/copy";
import type { Measured } from "@/lib/email/measure";
import { phoneChecks } from "@/lib/email/phoneChecks";

// DS33: the phone render's measured facts as a plain-words checklist.
const link = (over: Partial<Measured["links"][number]> = {}): Measured["links"][number] => ({
  text: "Verify",
  href: "https://example.test/verify",
  kind: "button",
  primary: true,
  top: 300,
  aboveFold: true,
  width: 200,
  height: 48,
  tapTargetOk: true,
  contrast: { ratio: 6.3, passes: true },
  ...over,
});
const measured = (over: Partial<Measured> = {}): Measured => ({
  imagesOn: false,
  layoutWidth: 375,
  responsive: true,
  zoom: 1,
  fullHeight: 1160,
  foldPx: 580,
  links: [link()],
  textContrast: { samples: 10, failing: 0, lowest: null },
  colours: { text: [], background: [] },
  images: { count: 2, withoutAlt: 0 },
  preheader: { present: true, length: 52 },
  words: 120,
  ...over,
});
const byKey = (m: Measured) => Object.fromEntries(phoneChecks(m, c.checks).map((k) => [k.key, k]));

describe("phoneChecks", () => {
  it("all pass on a well-made email, in a fixed order", () => {
    const list = phoneChecks(measured(), c.checks);
    expect(list.map((k) => k.key)).toEqual([
      "width",
      "contrast",
      "tap",
      "fold",
      "preheader",
      "alt",
      "length",
    ]);
    expect(list.every((k) => k.ok)).toBe(true);
    expect(list.find((k) => k.key === "length")!.text).toBe(c.checks.length(120, 2));
  });

  it("flags each problem in plain words", () => {
    const k = byKey(
      measured({
        responsive: false,
        layoutWidth: 600,
        textContrast: { samples: 8, failing: 2, lowest: { snippet: "Fine print", ratio: 2.1 } },
        links: [link({ aboveFold: false, tapTargetOk: false }), link({ primary: false })],
        preheader: { present: false, length: 0 },
        images: { count: 3, withoutAlt: 1 },
      }),
    );
    expect(k.width).toEqual({ key: "width", ok: false, text: c.checks.shrunk(600) });
    expect(k.contrast!.text).toBe(c.checks.contrastBad(2, 8, "Fine print", 2.1));
    expect(k.tap).toEqual({ key: "tap", ok: false, text: c.checks.tapBad(1) });
    expect(k.fold).toEqual({ key: "fold", ok: false, text: c.checks.foldBad });
    expect(k.preheader!.ok).toBe(false);
    expect(k.alt!.text).toBe(c.checks.altBad(1, 3));
  });

  it("skips button and image checks when there are none; length is never a problem", () => {
    const k = byKey(measured({ links: [], images: { count: 0, withoutAlt: 0 }, words: 2000 }));
    expect(k.tap).toBeUndefined();
    expect(k.fold).toBeUndefined();
    expect(k.alt).toBeUndefined();
    expect(k.length!.ok).toBe(true);
  });

  it("uses the first button for the fold when none is marked main", () => {
    const k = byKey(measured({ links: [link({ primary: false, aboveFold: false })] }));
    expect(k.fold!.ok).toBe(false);
  });
});
