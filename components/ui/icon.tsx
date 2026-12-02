import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const SIZE = { sm: "size-3.5", md: "size-4", lg: "size-5" } as const;

/**
 * The icon set (04 section 10): Phosphor, regular weight, drawn in the text colour around it.
 * Three sizes: sm 14 px (inside small controls and tags), md 16 px (default), lg 20 px (empty
 * states, headers). Decorative unless `label` is given; an icon never carries meaning alone.
 * No tokens of its own: it takes the colour of its parent.
 */
export function Icon({
  icon: Glyph,
  size = "md",
  label,
  className,
}: {
  icon: PhosphorIcon;
  size?: keyof typeof SIZE;
  label?: string;
  className?: string;
}) {
  return label ? (
    <Glyph role="img" aria-label={label} className={cn(SIZE[size], "shrink-0", className)} />
  ) : (
    <Glyph aria-hidden="true" className={cn(SIZE[size], "shrink-0", className)} />
  );
}
