"use client";

import { Label as LabelPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Label({ className, ...props }: ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      className={cn("text-small font-medium text-(color:--label-ink)", className)}
      {...props}
    />
  );
}

/**
 * The line under a field: help (muted) or an error (red, with the words saying what to fix, so
 * colour is never the only signal). Give it an id and point the field's aria-describedby at it.
 */
export function FieldHelp({
  className,
  tone = "help",
  ...props
}: ComponentProps<"p"> & { tone?: "help" | "error" }) {
  return (
    <p
      role={tone === "error" ? "alert" : undefined}
      className={cn(
        "text-caption",
        tone === "error" ? "text-(color:--label-bad)" : "text-(color:--label-muted)",
        className,
      )}
      {...props}
    />
  );
}
