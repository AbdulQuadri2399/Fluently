import { cn } from "@/lib/utils";

export type Reference = {
  id: string;
  n: number;
  title: string;
  url: string | null;
  /** What kind of source, in words ("Academic paper"). */
  kind: string;
  /** Authors, year, DOI or site, already joined with " · ". */
  detail?: string;
};

/**
 * The numbered sources at the end of the report (04 section 8): number, title (a link when there's
 * an address) and a muted line saying what kind of source it is. Each item has the id the citation
 * markers jump to (#ref-n); when jumped to, it glows pale blue and fades over 1.5 s (DS22).
 * Uses only its own tokens; see ReferenceList.meta.ts.
 */
export function ReferenceList({ items, className }: { items: Reference[]; className?: string }) {
  return (
    <ol className={cn("grid gap-2 text-small", className)}>
      {items.map((r) => (
        <li
          key={r.id}
          id={`ref-${r.n}`}
          className="grid scroll-mt-20 grid-cols-[2rem_1fr] rounded-xs target:animate-[citation-glow_1.5s_cubic-bezier(0.23,1,0.32,1)]"
        >
          <span className="font-mono text-(color:--reference-list-muted)">[{r.n}]</span>
          <span className="text-(color:--reference-list-ink)">
            {r.url ? (
              <a
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="underline-offset-2 hover:underline"
              >
                {r.title}
              </a>
            ) : (
              r.title
            )}
            <span className="text-(color:--reference-list-muted)">
              {" "}
              · {r.kind}
              {r.detail ? ` · ${r.detail}` : ""}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
