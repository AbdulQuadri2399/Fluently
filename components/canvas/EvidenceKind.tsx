import { ChartBarIcon, ChartPieSliceIcon, ChatCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/utils";

export type EvidenceKindValue = "qualitative" | "quantitative" | "mixed";

const ICON = { qualitative: ChatCircleIcon, quantitative: ChartBarIcon, mixed: ChartPieSliceIcon };

/**
 * What kind of evidence a finding or theme rests on (DS28): an outline-only label with an icon on
 * the left. Qualitative (speech bubble: what people say), quantitative (bar chart: what was
 * measured) or mixed (pie: both). The word carries the meaning; icon and colour repeat it.
 * Uses only its own tokens; see EvidenceKind.meta.ts.
 */
export function EvidenceKind({
  kind,
  label,
  className,
}: {
  kind: EvidenceKindValue;
  /** The word, from the screens and wording file (03): canvasCopy.evidenceKind[kind]. */
  label: string;
  className?: string;
}) {
  const Icon = ICON[kind];
  return (
    <span
      data-kind={kind}
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full border py-px pr-2 pl-1.5 text-caption font-medium",
        kind === "qualitative" &&
          "border-(color:--evidence-kind-qualitative-line) text-(color:--evidence-kind-qualitative)",
        kind === "quantitative" &&
          "border-(color:--evidence-kind-quantitative-line) text-(color:--evidence-kind-quantitative)",
        kind === "mixed" &&
          "border-(color:--evidence-kind-mixed-line) text-(color:--evidence-kind-mixed)",
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3 shrink-0" />
      {label}
    </span>
  );
}
