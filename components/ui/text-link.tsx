import NextLink from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * A link to another page or place (04 section 1). "inline" sits in a sentence (underlined ink);
 * "standalone" stands on its own line (ink, underline on hover); "quiet" is muted, for secondary
 * links like "Back to the canvas". Opens outside sites in a new tab only when `external` is set,
 * and says so to screen readers. Uses only its own tokens; see text-link.meta.ts.
 */
export function TextLink({
  variant = "inline",
  external = false,
  newTabLabel = "(opens in a new tab)",
  className,
  children,
  ...props
}: ComponentProps<typeof NextLink> & {
  variant?: "inline" | "standalone" | "quiet";
  external?: boolean;
  /** Spoken after the link's words when external (03: link.newTab). */
  newTabLabel?: string;
}) {
  return (
    <NextLink
      data-variant={variant}
      className={cn(
        "rounded-xs underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--text-link-ink)",
        variant === "inline" &&
          "text-(color:--text-link-ink) underline decoration-(color:--text-link-border-strong) hover:decoration-(color:--text-link-ink)",
        variant === "standalone" && "text-(color:--text-link-ink) hover:underline",
        variant === "quiet" &&
          "text-(color:--text-link-muted) hover:text-(color:--text-link-ink) hover:underline",
        className,
      )}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      {...props}
    >
      {children}
      {external ? <span className="sr-only"> {newTabLabel}</span> : null}
    </NextLink>
  );
}
