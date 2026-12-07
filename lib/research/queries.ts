// AC32.6 (P1.9): what each web step searches for. The client's own brand (with its reviews and
// forums), the named competitors, and the sector in general, each steered by the research
// questions (AC32.1).

export type QueryInput = {
  questions: string[];
  brief: string;
  /** One name per line, up to five (the brief's Competitors field). */
  competitors?: string | null;
  /** The client's name, from the project. */
  client?: string | null;
  sector?: string | null;
};

export type StepQueries = { web: string; competitors: string; reviews: string };

const MAX_COMPETITORS = 5;

export function competitorNames(raw: string | null | undefined): string[] {
  return (raw ?? "")
    .split(/\n|,/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, MAX_COMPETITORS);
}

export function searchQueries(i: QueryInput): StepQueries {
  const topic = i.questions.length ? i.questions.join(" | ") : i.brief;
  const sector = i.sector?.trim() ?? "";
  const client = i.client?.trim() ?? "";
  const names = competitorNames(i.competitors);
  return {
    // The sector in general.
    web: [sector, topic].filter(Boolean).join(" · "),
    // Named competitors; with none named, the sector's main players.
    competitors: names.length
      ? `${names.join(" | ")} · ${topic}`
      : [sector ? `${sector} competitors` : "", topic].filter(Boolean).join(" · "),
    // The client's own brand in reviews and forums; without a name, the sector's.
    reviews: [client || sector, "reviews and forums", topic].filter(Boolean).join(" · "),
  };
}
