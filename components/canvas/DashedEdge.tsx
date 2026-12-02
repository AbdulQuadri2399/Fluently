"use client";

import { BaseEdge, getBezierPath, type EdgeProps } from "@xyflow/react";

/**
 * Connector: the line between two tree cards, with a small circle at the receiving end. Solid for
 * links people have (DS10); dashed only when the link is AI-suggested, or while a stage is running
 * along it, when the dashes flow toward the card being built (MI15). Ink and slightly thicker on a
 * traced path. Uses only its own tokens (DashedEdge.tokens.json); see DashedEdge.meta.ts.
 */
export function DashedEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps) {
  const [path] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });
  const d = (data ?? {}) as { traced?: boolean; running?: boolean; suggested?: boolean };
  const dashed = Boolean(d.running || d.suggested);
  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        className={d.running ? "dash-flow" : undefined}
        data-style={dashed ? "dashed" : "solid"}
        style={{
          stroke: d.traced || d.running ? "var(--connector-traced)" : "var(--connector-line)",
          strokeWidth: d.traced ? 1.75 : 1.5,
          strokeDasharray: dashed ? "5 4" : undefined,
        }}
      />
      <circle
        cx={targetX}
        cy={targetY}
        r={3.5}
        fill="var(--connector-end-fill)"
        stroke="var(--connector-line)"
        strokeWidth={1.5}
      />
    </>
  );
}
