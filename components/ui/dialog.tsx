"use client";

import { X } from "@phosphor-icons/react/dist/ssr";
import { Dialog as D } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

/** 03b: fade + scale from 0.98, duration-base; focus trapped, Esc closes. */
export function DialogContent({
  className,
  children,
  closeLabel = "Close",
  ...props
}: ComponentProps<typeof D.Content> & { closeLabel?: string }) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-40 bg-(--dialog-overlay) duration-(--dialog-open) data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-(--dialog-close)" />
      <D.Content
        className={cn(
          // Only its own tokens (--dialog-*, dialog.tokens.json); motion per 06-motion.md (open 200 ms, close 150 ms, from 98%).
          "fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-(--dialog-max-width) -translate-x-1/2 -translate-y-1/2 rounded-(--dialog-radius) bg-(--dialog-bg) p-(--dialog-padding) text-(color:--dialog-fg) shadow-(--dialog-shadow)",
          "duration-(--dialog-open) ease-(--dialog-ease) data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-safe:data-[state=open]:zoom-in-98",
          "data-[state=closed]:duration-(--dialog-close) data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
          className,
        )}
        {...props}
      >
        {children}
        <D.Close className="absolute right-4 top-4 rounded-sm p-1 text-(color:--dialog-muted) hover:text-(color:--dialog-fg)">
          <X className="size-4" aria-hidden="true" />
          <span className="sr-only">{closeLabel}</span>
        </D.Close>
      </D.Content>
    </D.Portal>
  );
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof D.Title>) {
  return <D.Title className={cn("text-section font-semibold", className)} {...props} />;
}

export function DialogDescription({ className, ...props }: ComponentProps<typeof D.Description>) {
  return (
    <D.Description className={cn("text-small text-(color:--dialog-muted)", className)} {...props} />
  );
}
