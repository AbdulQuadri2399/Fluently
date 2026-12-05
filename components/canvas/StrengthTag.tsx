import { cn } from "@/lib/utils";
import { canvasCopy as c } from "./copy";

export type Level = "High" | "Med" | "Low";

const BARS: Record<Level, number> = { High: 3, Med: 2, Low: 1 };
const KEY = { High: "high", Med: "med", Low: "low" } as const;

export function strengthLabel(level: Level, of: "confidence" | "strength") {
  return of === "confidence" ? c.checkpoint.confidenceLabel(level) : c.strengthLabel(level);
}

/**
 * AC12.12, DS28: strength and confidence as signal bars (three rising bars, as many filled as the
 * level: High 3, Med 2, Low 1) beside the word, in a solid green, amber or red. The bars are a
 * second signal besides colour; the word is what screen readers hear. No pastel fill.
 * Uses only its own tokens (StrengthTag.tokens.json); see StrengthTag.meta.ts.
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
  const on = BARS[level];
  return (
    <span
      data-level={level}
      data-bars={on}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-(length:--strength-tag-font-size) font-semibold",
        k === "high" && "text-(color:--strength-tag-high-fg)",
        k === "med" && "text-(color:--strength-tag-med-fg)",
        k === "low" && "text-(color:--strength-tag-low-fg)",
        className,
      )}
    >
      <span aria-hidden="true" className="inline-flex h-3 items-end gap-0.5">
        {[5, 8, 12].map((h, i) => (
          <i
            key={h}
            data-on={i < on || undefined}
            className="w-[3px] rounded-[1px] bg-(--strength-tag-track) data-on:bg-current"
            style={{ height: h }}
          />
        ))}
      </span>
      <span>{strengthLabel(level, of)}</span>
    </span>
  );
}
