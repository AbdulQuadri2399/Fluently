"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { CircleNotch } from "@phosphor-icons/react/dist/ssr";
import { Slot } from "radix-ui";
import { useId, type ComponentProps, type MouseEvent } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { mi } from "@/lib/motion";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  // Only component-scoped tokens (--button-*, components/ui/button.tokens.json); see button.meta.ts.
  "inline-flex min-h-(--button-height) items-center justify-center gap-(--button-gap) whitespace-nowrap rounded-(--button-radius) px-(--button-padding-x) text-(length:--button-font-size) font-medium transition-colors duration-(--button-duration) ease-(--button-ease) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--button-focus-ring) disabled:opacity-(--button-disabled-opacity) aria-disabled:cursor-not-allowed aria-disabled:opacity-(--button-disabled-opacity) [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-(--button-primary-bg) text-(color:--button-primary-fg) hover:bg-(--button-primary-bg-hover)",
        secondary:
          "border border-(color:--button-secondary-border) bg-(--button-secondary-bg) text-(color:--button-secondary-fg) hover:bg-(--button-secondary-bg-hover)",
        ghost: "text-(color:--button-ghost-fg) hover:bg-(--button-ghost-bg-hover)",
        danger:
          "bg-(--button-danger-bg) text-(color:--button-danger-fg) hover:bg-(--button-danger-bg-hover)",
      },
      size: {
        default: "h-(--button-height)",
        sm: "h-(--button-height-sm) px-(--button-padding-x-sm)",
        icon: "size-(--button-height) px-0",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Shows a spinner and swaps the label (03b: label changes to "…ing"). Copy comes from 03. */
    loading?: boolean;
    loadingLabel?: string;
    /** Disables the button while keeping it focusable, and tells people why (03b §6). */
    disabledReason?: string;
  };

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  loadingLabel,
  disabledReason,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const reduced = useReducedMotion();
  const reasonId = useId();
  const Comp = asChild ? Slot.Root : "button";
  const blocked = Boolean(disabledReason) || loading;

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    if (blocked) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  }

  return (
    <>
      <Comp
        data-variant={variant ?? "primary"}
        className={cn(buttonVariants({ variant, size }), !reduced && mi.press, className)}
        aria-disabled={blocked || undefined}
        aria-busy={loading || undefined}
        aria-describedby={disabledReason ? reasonId : undefined}
        title={disabledReason}
        onClick={handleClick}
        {...props}
      >
        {loading ? (
          <>
            {reduced ? (
              <span aria-hidden="true">…</span>
            ) : (
              <CircleNotch
                className="animate-[spin_var(--button-spinner-duration)_var(--button-spinner-ease)_infinite]"
                aria-hidden="true"
              />
            )}
            {loadingLabel ?? children}
          </>
        ) : (
          children
        )}
      </Comp>
      {disabledReason ? (
        <span id={reasonId} className="sr-only">
          {disabledReason}
        </span>
      ) : null}
    </>
  );
}

export { buttonVariants };
