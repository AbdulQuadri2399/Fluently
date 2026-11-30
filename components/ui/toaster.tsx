"use client";

import { Toaster as Sonner } from "sonner";

/** 03b: bottom-left, 5 s (10 s with Undo), pauses on hover/focus, announced politely. */
export function Toaster() {
  return (
    <Sonner
      position="bottom-left"
      duration={5000}
      // Clear of the 232 px sidebar (03b SCR3).
      offset={{ left: 256, bottom: 24 }}
      toastOptions={{
        // Only its own tokens (--toast-*, toaster.tokens.json); see toaster.meta.ts.
        className:
          "!bg-(--toast-bg) !text-(color:--toast-fg) !border !border-(color:--toast-border) !rounded-(--toast-radius) !text-(length:--toast-font-size) !shadow-(--toast-shadow)",
      }}
    />
  );
}
export { toast } from "sonner";
