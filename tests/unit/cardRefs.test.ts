import { describe, expect, it } from "vitest";
import { cardRefs } from "@/lib/canvas/refs";

const n = (id: string, type: string, sortOrder: number, data?: unknown) => ({
  id,
  type,
  sortOrder,
  createdAt: "2026-12-07T00:00:00Z",
  data,
});

describe("card reference numbers (DS30)", () => {
  it("numbers each type in lane order, and spells out gaps", () => {
    const refs = cardRefs([
      n("f2", "finding", 2),
      n("f1", "finding", 1),
      n("x1", "finding", 3, { origin: "friction" }),
      n("t1", "theme", 0),
      n("o1", "opportunity", 0),
      n("g1", "gap", 100),
      n("g2", "gap", 101),
      n("e1", "email", 0),
    ]);
    expect(Object.fromEntries(refs)).toEqual({
      f1: "F1",
      f2: "F2",
      x1: "X1",
      t1: "T1",
      o1: "O1",
      g1: "Gap 1",
      g2: "Gap 2",
    });
  });
});
