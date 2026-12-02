"use client";

import type { ComponentProps, ReactNode } from "react";
import { Button } from "./button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

/**
 * An icon-only action (close, more, expand, zoom) with the two things it must have: a spoken name
 * and a tooltip saying the same words (04 section 1). Built on Button (size="icon"), so it has no
 * tokens of its own. Never primary or danger: those need words.
 */
export function IconButton({
  label,
  icon,
  variant = "ghost",
  tooltip = true,
  ...props
}: Omit<ComponentProps<typeof Button>, "variant" | "size" | "children" | "aria-label"> & {
  label: string;
  icon: ReactNode;
  variant?: "ghost" | "secondary";
  tooltip?: boolean;
}) {
  const button = (
    <Button variant={variant} size="icon" aria-label={label} {...props}>
      {icon}
    </Button>
  );
  if (!tooltip) return button;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
