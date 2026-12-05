// Evidence kind (DS28, AC33.8): whether a source, finding or theme rests on what people say
// (qualitative), on what was measured (quantitative), or on both (mixed).

export type SourceKind = "qualitative" | "quantitative";
export type EvidenceKind = SourceKind | "mixed";

/**
 * The starting label for a source when the AI doesn't give one. The AI reads each source and may
 * say otherwise (a paper can be an interview study).
 */
export function defaultKind(sourceType: string): SourceKind {
  return sourceType === "social" || sourceType === "competitor" || sourceType === "toolkit"
    ? "qualitative"
    : "quantitative";
}

/** One kind for many sources: all the same gives that kind; any mix gives "mixed"; none gives nothing. */
export function combineKinds(kinds: (EvidenceKind | undefined)[]): EvidenceKind | undefined {
  const set = new Set(kinds.filter((k): k is EvidenceKind => Boolean(k)));
  if (!set.size) return undefined;
  if (set.size === 1) return [...set][0];
  return "mixed";
}
