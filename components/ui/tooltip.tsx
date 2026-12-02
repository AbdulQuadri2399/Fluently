"use client";

import { Tooltip as T } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Shows after 300 ms on hover (02 micro-interaction 1), at once on keyboard focus; 12/16 text. */
export function TooltipProvider(props: ComponentProps<typeof T.Provider>) {
  return <T.Provider delayDuration={300} {...props} />;
}
/** Works anywhere: brings its own provider, so it needs no wrapper higher up. */
export function Tooltip(props: ComponentProps<typeof T.Root>) {
  return (
    <T.Provider delayDuration={300}>
      <T.Root {...props} />
    </T.Provider>
  );
}
export const TooltipTrigger = T.Trigger;

export function TooltipContent({
  className,
  sideOffset = 6,
  ...props
}: ComponentProps<typeof T.Content>) {
  return (
    <T.Portal>
      <T.Content
        sideOffset={sideOffset}
        className={cn(
          "z-50 max-w-xs rounded-sm bg-(--tooltip-ink) px-2 py-1 text-caption text-(color:--tooltip-page) shadow-(--tooltip-shadow-float)",
          "data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 duration-(--tooltip-duration-fast)",
          className,
        )}
        {...props}
      />
    </T.Portal>
  );
}
