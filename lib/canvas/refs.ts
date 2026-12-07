// Card reference numbers (owner, 2026-12-07; DS30): a short, stable label like "F3" so a card can
// be pointed at from the canvas, the list view, the side panel and the reports. The letter says the
// type (F research finding, X friction finding, T theme, O opportunity, G gap); the number counts
// in the order the cards sit in their lane. Gaps spell the word out ("Gap 1", owner 2026-12-07):
// a lone "G" read as unclear next to the other letters.

export type RefInput = {
  id: string;
  type: string;
  sortOrder: number;
  createdAt: string;
  data?: unknown;
};

export function refLetter(n: Pick<RefInput, "type" | "data">): string | null {
  if (n.type === "finding")
    return (n.data as { origin?: string } | undefined)?.origin === "friction" ? "X" : "F";
  if (n.type === "theme") return "T";
  if (n.type === "opportunity") return "O";
  if (n.type === "gap") return "G";
  return null;
}

/** id → "F1", "T2"… for every numbered card. */
export function cardRefs(nodes: RefInput[]): Map<string, string> {
  const sorted = [...nodes].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt),
  );
  const next = new Map<string, number>();
  const out = new Map<string, string>();
  for (const n of sorted) {
    const letter = refLetter(n);
    if (!letter) continue;
    const i = (next.get(letter) ?? 0) + 1;
    next.set(letter, i);
    out.set(n.id, letter === "G" ? `Gap ${i}` : `${letter}${i}`);
  }
  return out;
}
