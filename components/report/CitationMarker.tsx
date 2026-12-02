import { HoverCard, HoverCardDetail } from "@/components/ui/hover-card";

/**
 * A source number in running text (AC15.2, DS19): a small ink-blue superscript that links to its
 * reference, with a HoverCard preview of the source. Uses only its own tokens
 * (CitationMarker.tokens.json); see CitationMarker.meta.ts.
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
    <HoverCard
      trigger={
        <a
          href={`#ref-${n}`}
          aria-label={label}
          className="ml-0.5 rounded-xs align-super text-[0.72em] font-medium leading-none text-(color:--citation-marker-fg) underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--citation-marker-fg)"
        >
          {n}
        </a>
      }
    >
      <span className="font-medium">{title}</span>
      {detail ? <HoverCardDetail>{detail}</HoverCardDetail> : null}
    </HoverCard>
  );
}
