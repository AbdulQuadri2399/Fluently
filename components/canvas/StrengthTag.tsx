import { cn } from "@/lib/utils";
import { canvasCopy as c } from "./copy";

export type Level = "High" | "Med" | "Low";

const DOTS: Record<Level, string> = { High: "●●●", Med: "●●○", Low: "●○○" };
const KEY = { High: "high", Med: "med", Low: "low" } as const;

export function strengthLabel(level: Level, of: "confidence" | "strength") {
  return of === "confidence" ? c.checkpoint.confidenceLabel(level) : c.strengthLabel(level);
}

/**
 * AC12.12, DS10: one pastel tag everywhere (High green, Med amber, Low red) with the word and a dot
 * shape, so colour is never the only signal. Uses only its own tokens (StrengthTag.tokens.json);
 * see StrengthTag.meta.ts.
 */
export function StrengthTag({
  level,
  of,
  className,
}: {
  level: Level;
  /** Opportunities carry confidence; themes carry strength (AC12.6, AC12.11). */
  of: "confidence" | "strength";
  className?: string;
}) {
  const k = KEY[level];
  return (
    <span
      data-level={level}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-(--strength-tag-radius) py-px pr-2 pl-1.5 text-(length:--strength-tag-font-size) font-medium",
        k === "high" && "bg-(--strength-tag-high-bg) text-(color:--strength-tag-high-fg)",
        k === "med" && "bg-(--strength-tag-med-bg) text-(color:--strength-tag-med-fg)",
        k === "low" && "bg-(--strength-tag-low-bg) text-(color:--strength-tag-low-fg)",
        className,
      )}
    >
      <span aria-hidden="true" className="text-[0.7em] tracking-[0.08em]">
        {DOTS[level]}
      </span>
      <span>{strengthLabel(level, of)}</span>
    </span>
  );
}
