import { describe, expect, it } from "vitest";
import { combineKinds, defaultKind } from "@/lib/research/evidenceKind";

// DS28, AC33.8: a finding's kind comes from its sources; the AI labels sources, with these defaults.
describe("evidence kind", () => {
  it("defaults: reviews, competitors and the toolkit are qualitative; the rest quantitative", () => {
    expect(defaultKind("social")).toBe("qualitative");
    expect(defaultKind("competitor")).toBe("qualitative");
    expect(defaultKind("paper")).toBe("quantitative");
    expect(defaultKind("upload")).toBe("quantitative");
  });
  it("all one kind gives that kind; both give mixed; none gives nothing", () => {
    expect(combineKinds(["qualitative", "qualitative"])).toBe("qualitative");
    expect(combineKinds(["quantitative"])).toBe("quantitative");
    expect(combineKinds(["qualitative", "quantitative"])).toBe("mixed");
    expect(combineKinds(["mixed", "qualitative"])).toBe("mixed");
    expect(combineKinds([undefined])).toBeUndefined();
    expect(combineKinds([])).toBeUndefined();
  });
});
