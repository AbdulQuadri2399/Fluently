"use client";

import { ArrowsOutIcon, MinusIcon, PlusIcon } from "@phosphor-icons/react/dist/ssr";
import { useReactFlow } from "@xyflow/react";
import type { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

function Control({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className="grid size-8 place-items-center rounded-sm text-(color:--canvas-controls-muted) hover:bg-(--canvas-controls-subtle) hover:text-(color:--canvas-controls-ink) focus-visible:outline-2 focus-visible:outline-(color:--canvas-controls-ink) [&_svg]:size-4"
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * Zoom out, zoom in and fit, floating bottom-right of the canvas (04 section 7). Fit animates over
 * 300 ms (DS20); zoom steps don't. Each button has its name as a tooltip. Must sit inside the
 * React Flow provider. Uses only its own tokens; see CanvasControls.meta.ts.
 */
export function CanvasControls({
  labels,
}: {
  labels: { zoomOut: string; zoomIn: string; fit: string };
}) {
  const rf = useReactFlow();
  return (
    <div className="absolute right-4 bottom-4 z-10 flex gap-0.5 rounded-lg border border-(color:--canvas-controls-border) bg-(--canvas-controls-surface) p-1 shadow-(--canvas-controls-shadow-float)">
      <Control label={labels.zoomOut} onClick={() => void rf.zoomOut()}>
        <MinusIcon aria-hidden="true" />
      </Control>
      <Control label={labels.zoomIn} onClick={() => void rf.zoomIn()}>
        <PlusIcon aria-hidden="true" />
      </Control>
      <Control label={labels.fit} onClick={() => void rf.fitView({ padding: 0.15, duration: 300 })}>
        <ArrowsOutIcon aria-hidden="true" />
      </Control>
    </div>
  );
}
