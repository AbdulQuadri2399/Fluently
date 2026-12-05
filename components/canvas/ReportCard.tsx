import { FileTextIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

export type ReportCardData = { href: string; title: string; summary: string; open: string };

/**
 * The Audit Report on the canvas (AC33.9): one solid ink card at the bottom of the Themes lane,
 * under a dotted divider, below the themes it is built from (no lines: they would loop back
 * within the lane). Opening it goes to the
 * Report tab. It isn't a stored card, so it can't be edited, moved or deleted.
 * Uses only its own tokens; see ReportCard.meta.ts.
 */
export function ReportCard({ data }: { data: ReportCardData }) {
  return (
    <div
      data-testid="report-card"
      className="relative grid w-[280px] grid-cols-[30px_1fr] gap-3 rounded-md bg-(--report-card-action) p-3 text-(color:--report-card-on-action)"
    >
      <span
        aria-hidden="true"
        className="grid size-[30px] place-items-center rounded-md bg-(--report-card-on-action)/15 text-(color:--report-card-on-action)"
      >
        <FileTextIcon className="size-4" />
      </span>
      <span className="grid gap-0.5">
        <span className="text-small font-semibold">{data.title}</span>
        <span className="text-caption opacity-75">{data.summary}</span>
        <Link
          href={data.href}
          className="mt-1 justify-self-start rounded-xs text-caption font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--report-card-on-action)"
        >
          {data.open}
        </Link>
      </span>
    </div>
  );
}
