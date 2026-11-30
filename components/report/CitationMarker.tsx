/**
 * A source number in running text (AC15.2, DS19): a small ink-blue superscript that links to its
 * reference. Hovering shows a preview card after a short wait; keyboard focus shows it at once.
 * Uses only its own tokens (CitationMarker.tokens.json); see CitationMarker.meta.ts.
 */
export function CitationMarker({
  n,
  title,
  detail,
  label,
}: {
  n: number;
  /** The source's title, shown in the preview card. */
  title: string;
  /** One line about the source: kind, authors, year. */
  detail?: string;
  /** Spoken name, e.g. "Source 3: The goal-gradient hypothesis resurrected". */
  label: string;
}) {
  return (
    <span className="group relative">
      <a
        href={`#ref-${n}`}
        aria-label={label}
        className="ml-0.5 rounded-xs align-super text-[0.72em] font-medium leading-none text-(color:--citation-marker-fg) underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--citation-marker-fg)"
      >
        {n}
      </a>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-20 grid w-64 -translate-x-1/2 translate-y-1 gap-0.5 rounded-(--citation-marker-card-radius) border border-(color:--citation-marker-card-border) bg-(--citation-marker-card-bg) px-3 py-2 text-left font-sans text-caption font-normal text-(color:--citation-marker-card-fg) opacity-0 shadow-(--citation-marker-card-shadow) transition-[opacity,translate] duration-(--citation-marker-enter) ease-(--citation-marker-ease) group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-(--citation-marker-hover-delay) group-focus-within:delay-0 motion-reduce:translate-y-0"
      >
        <span className="font-medium">{title}</span>
        {detail ? (
          <span className="text-(color:--citation-marker-card-muted)">{detail}</span>
        ) : null}
      </span>
    </span>
  );
}
