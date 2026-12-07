import { describe, expect, it } from "vitest";
import { competitorNames, searchQueries } from "@/lib/research/queries";

// AC32.6: the client's brand, named competitors and the sector, each steered by the questions.
describe("research search queries (AC32.6)", () => {
  const questions = ["Why do people stop at the ID step?"];

  it("searches the client's brand, the named competitors and the sector", () => {
    const q = searchQueries({
      questions,
      brief: "",
      competitors: "Monzo\nStarling, Revolut",
      client: "Examplebank",
      sector: "Banking",
    });
    expect(q.reviews).toContain("Examplebank");
    expect(q.reviews).toContain("reviews and forums");
    expect(q.competitors).toContain("Monzo | Starling | Revolut");
    expect(q.web).toContain("Banking");
    for (const s of Object.values(q)) expect(s).toContain(questions[0]);
  });

  it("falls back to the sector when no competitors or client are named", () => {
    const q = searchQueries({ questions: [], brief: "Upload ID", sector: "Banking" });
    expect(q.competitors).toBe("Banking competitors · Upload ID");
    expect(q.reviews).toBe("Banking · reviews and forums · Upload ID");
  });

  it("keeps at most five competitor names", () => {
    expect(competitorNames("a\nb\nc\nd\ne\nf")).toEqual(["a", "b", "c", "d", "e"]);
  });
});
