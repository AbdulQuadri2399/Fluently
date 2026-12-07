"use client";

import {
  FileTextIcon,
  LightbulbIcon,
  MagnifyingGlassIcon,
  StackIcon,
  TargetIcon,
  WarningIcon,
} from "@phosphor-icons/react/dist/ssr";
import "@xyflow/react/dist/style.css";
import {
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
  type NodeChangeset,
  type Viewport,
} from "@xyflow/react";
import { useCallback, useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  CARD_H,
  CARD_W,
  DIVIDER_H,
  REPORT_CARD_ID,
  RESEARCH_REPORT_CARD_ID,
  LANE_PAD,
  LANE_W,
  LANES,
  laneX,
  layoutTree,
  nextFocus,
  TOP,
  type Lane,
} from "@/lib/canvas/layout";
import type { TreeEdge, TreeNode } from "@/lib/canvas/load";
import { CanvasControls } from "./CanvasControls";
import { canvasCopy as c, laneNames } from "./copy";
import { LaneBody, LaneDivider, LaneHeader, type LaneTone } from "./Lane";
import { ReportCard, type ReportCardData } from "./ReportCard";
import { canConnect } from "@/lib/canvas/connect";
import { cardRefs } from "@/lib/canvas/refs";
import type { EmailPreviewData } from "@/lib/email/service";
import { DashedEdge } from "./DashedEdge";
import { NodeCard, openerLabel, type CardData } from "./NodeCard";

type DividerData = { label: string; group: string; count?: number };
const DIVIDER_LOOK: Record<string, { icon: ReactNode; tone: LaneTone }> = {
  research: { icon: <MagnifyingGlassIcon />, tone: "finding" },
  friction: { icon: <WarningIcon />, tone: "friction" },
  researchReport: { icon: <FileTextIcon />, tone: "neutral" },
  report: { icon: <FileTextIcon />, tone: "neutral" },
};
function DividerNode({ data }: { data: DividerData }) {
  const look = DIVIDER_LOOK[data.group];
  return (
    <LaneDivider
      label={data.label}
      width={CARD_W}
      icon={look?.icon}
      tone={look?.tone}
      count={data.count}
    />
  );
}
/** DS30: each lane's type icon and colour, shown once in its header. */
const LANE_LOOK: Partial<Record<Lane, { icon: ReactNode; tone: LaneTone }>> = {
  objectives: { icon: <TargetIcon />, tone: "objective" },
  evidence: { icon: <MagnifyingGlassIcon />, tone: "finding" },
  themes: { icon: <StackIcon />, tone: "theme" },
  opportunities: { icon: <LightbulbIcon />, tone: "opportunity" },
};
const nodeTypes = {
  card: NodeCard,
  lane: LaneBackground,
  divider: DividerNode,
  report: ReportCard,
};
const edgeTypes = { dashed: DashedEdge };

function LaneBackground({ data }: { data: { height: number } }) {
  return <LaneBody width={LANE_W} height={data.height} />;
}

type Props = {
  nodes: TreeNode[];
  edges: TreeEdge[];
  running: boolean;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onReorder?: (id: string, laneOrder: string[]) => void;
  onAddCard?: (lane: Lane) => void;
  onAddSource?: () => void;
  onMoveAssets?: (uploadIds: string[], toNodeId: string | null) => void;
  /** The active stage run: lines into the cards it is producing animate (MI15). */
  runningRunId?: string | null;
  /** Trace mode (MI5, AC23.1): cards on the path stay, the rest fade; path lines turn ink. */
  tracePath?: Set<string> | null;
  /** Cards chosen with Shift/Cmd-click for merging (AC24.6). */
  multiIds?: Set<string>;
  onToggleMulti?: (id: string) => void;
  /** Drag a line from a right handle to a card in the next lane (AC30.2). */
  onConnectNodes?: (fromId: string, toId: string) => Promise<boolean>;
  onConnectRefused?: () => void;
  /** Email cards load their preview when expanded (phase 1). */
  loadEmailPreview?: (nodeId: string) => Promise<EmailPreviewData | null>;
  /** Where the Audit report card goes (AC33.9); no card without it, or before there are themes. */
  reportHref?: string;
  /** Where the Research report card goes (AC34.4); shown once there are research findings. */
  researchHref?: string;
  /** The built Audit report's size, shown on its card (P1.9). */
  auditSummary?: { emails: number; issues: number; themes: number } | null;
  /** Lanes not built yet in this phase (AC33.4); their header says "Coming soon". */
  comingSoon?: readonly Lane[];
};

/** Lane names stay pinned at the top while the canvas pans (AC22.12), with card counts (DS27). */
function LaneStrip({
  viewport,
  counts,
  onAddCard,
  openable,
  expanded,
  onSetOpen,
  comingSoon,
}: {
  viewport: Viewport;
  counts: Map<string, number>;
  onAddCard?: (lane: Lane) => void;
  /** Per lane, the cards that can open (DS31). */
  openable: Map<string, string[]>;
  expanded: Set<string>;
  onSetOpen: (ids: string[], open: boolean) => void;
  comingSoon?: readonly Lane[];
}) {
  return (
    <div
      data-testid="lane-strip"
      className="pointer-events-none absolute inset-x-0 top-0 z-10 h-11 overflow-hidden border-b border-line bg-paper"
    >
      {LANES.map((lane) => (
        <LaneHeader
          key={lane}
          icon={LANE_LOOK[lane]?.icon}
          tone={LANE_LOOK[lane]?.tone}
          name={laneNames[lane]!}
          count={counts.get(lane) ?? 0}
          countLabel={c.laneCount(counts.get(lane) ?? 0)}
          addLabel={c.addCard(laneNames[lane]!)}
          onAdd={() => onAddCard?.(lane)}
          toggleAll={(() => {
            const ids = openable.get(lane) ?? [];
            if (!ids.length) return undefined;
            const allOpen = ids.every((id) => expanded.has(id));
            return {
              allOpen,
              label: allOpen ? c.collapseAll(laneNames[lane]!) : c.expandAll(laneNames[lane]!),
              onToggle: () => onSetOpen(ids, !allOpen),
            };
          })()}
          soon={comingSoon?.includes(lane) ? c.comingSoon : undefined}
          style={{ left: laneX(lane) * viewport.zoom + viewport.x, width: LANE_W * viewport.zoom }}
        />
      ))}
    </div>
  );
}

function Canvas({
  nodes,
  edges,
  running,
  selectedId,
  onSelect,
  onReorder,
  onAddCard,
  runningRunId = null,
  onAddSource,
  onMoveAssets,
  tracePath = null,
  multiIds,
  onToggleMulti,
  onConnectNodes,
  onConnectRefused,
  loadEmailPreview,
  reportHref,
  researchHref,
  auditSummary,
  comingSoon,
}: Props) {
  const rf = useReactFlow();
  // While a line is being dragged, cards that can't accept it fade (AC30.2).
  const [connecting, setConnecting] = useState<string | null>(null);
  const typeOfNode = useMemo(() => new Map(nodes.map((n) => [n.id, n.type])), [nodes]);
  const [viewport, setViewport] = useState<Viewport>({ x: 24, y: 0, zoom: 1 });
  const [dragged, setDragged] = useState<Record<string, number>>({});
  // The canvas measures each card and reports its size; cards passed back without it are hidden.
  const [sizes, setSizes] = useState<Record<string, { width: number; height: number }>>({});

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const toggle = useCallback(
    (id: string) =>
      setExpanded((cur) => {
        const next = new Set(cur);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    [],
  );
  const setOpen = useCallback(
    (ids: string[], open: boolean) =>
      setExpanded((cur) => {
        const next = new Set(cur);
        for (const id of ids) {
          if (open) next.add(id);
          else next.delete(id);
        }
        return next;
      }),
    [],
  );

  // Cards below an expanded card move down: the layout uses each card's measured height.
  const researchFindings = useMemo(
    () =>
      nodes.filter(
        (n) => n.type === "finding" && (n.data as { origin?: string }).origin !== "friction",
      ),
    [nodes],
  );
  const refs = useMemo(() => cardRefs(nodes), [nodes]);
  const themeIds = useMemo(() => nodes.filter((n) => n.type === "theme").map((n) => n.id), [nodes]);
  const placed = useMemo(
    () =>
      layoutTree([
        ...nodes.map((n) => ({
          id: n.id,
          type: n.type,
          sortOrder: n.sortOrder,
          createdAt: n.createdAt,
          height: sizes[n.id]?.height,
          // AC33.7: findings split into research and friction parts of the Findings lane.
          ...(n.type === "finding"
            ? {
                group:
                  (n.data as { origin?: string }).origin === "friction"
                    ? ("friction" as const)
                    : ("research" as const),
              }
            : {}),
        })),
        ...(researchHref && researchFindings.length
          ? [
              {
                id: RESEARCH_REPORT_CARD_ID,
                type: "research_report",
                sortOrder: 0,
                createdAt: "",
                height: sizes[RESEARCH_REPORT_CARD_ID]?.height,
                group: "researchReport" as const,
              },
            ]
          : []),
        ...(reportHref && themeIds.length
          ? [
              {
                id: REPORT_CARD_ID,
                type: "report",
                sortOrder: 0,
                createdAt: "",
                height: sizes[REPORT_CARD_ID]?.height,
                group: "report" as const,
              },
            ]
          : []),
      ]),
    [nodes, sizes, reportHref, themeIds, researchHref, researchFindings],
  );
  // DS31: what each card is built from, by reference number (a theme's findings, an
  // opportunity's themes, the opportunity a gap tests).
  const links = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const e of edges) {
      const r = refs.get(e.from);
      if (!r || !refs.has(e.to)) continue;
      m.set(e.to, [...(m.get(e.to) ?? []), r]);
    }
    for (const [k, v] of m)
      m.set(
        k,
        v.sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
      );
    return m;
  }, [edges, refs]);
  const openable = useMemo(() => {
    const m = new Map<string, string[]>();
    const byId = new Map(nodes.map((n) => [n.id, n]));
    for (const p of placed) {
      const n = byId.get(p.id);
      if (!n) continue;
      if (!openerLabel(n, links.get(n.id), n.type !== "email" || Boolean(loadEmailPreview)))
        continue;
      m.set(p.lane, [...(m.get(p.lane) ?? []), p.id]);
    }
    return m;
  }, [placed, nodes, links, loadEmailPreview]);
  const laneCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of placed)
      if (p.id !== REPORT_CARD_ID && p.id !== RESEARCH_REPORT_CARD_ID)
        m.set(p.lane, (m.get(p.lane) ?? 0) + 1);
    return m;
  }, [placed]);

  // MI3: cards that weren't there when the canvas opened arrive with a short stagger (max 5).
  const [initialIds] = useState(() => new Set(nodes.map((n) => n.id)));
  const fresh = useMemo(
    () => ({ added: nodes.filter((n) => !initialIds.has(n.id)).map((n) => n.id) }),
    [nodes, initialIds],
  );

  const laneHeight = Math.max(
    560,
    ...placed.map((p) => p.y + (sizes[p.id]?.height ?? CARD_H) + 80),
  );

  const flowNodes: Node[] = useMemo(() => {
    const lanes: Node[] = LANES.map((lane) => ({
      id: `lane-${lane}`,
      type: "lane",
      position: { x: laneX(lane), y: 0 },
      data: { height: laneHeight },
      draggable: false,
      selectable: false,
      focusable: false,
      zIndex: -1,
      ...(sizes[`lane-${lane}`] ? { measured: sizes[`lane-${lane}`] } : {}),
    }));
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const dividers: Node[] = placed
      .filter((p) => p.divider)
      .map((p) => ({
        id: `divider-${p.id}`,
        type: "divider",
        position: { x: p.x, y: p.y - DIVIDER_H + 4 },
        data: {
          label: c.dividers[p.divider!],
          group: p.divider!,
          count:
            p.divider === "research"
              ? researchFindings.length
              : p.divider === "friction"
                ? nodes.filter(
                    (n) =>
                      n.type === "finding" && (n.data as { origin?: string }).origin === "friction",
                  ).length
                : undefined,
        } satisfies DividerData,
        draggable: false,
        selectable: false,
        focusable: false,
        // React Flow shows a node once its measured size is passed back in.
        ...(sizes[`divider-${p.id}`] ? { measured: sizes[`divider-${p.id}`] } : {}),
      }));
    const findingCount = nodes.filter((n) => n.type === "finding").length;
    const researchSources = new Set(
      researchFindings.flatMap((n) => (n.data as { sources?: string[] }).sources ?? []),
    ).size;
    const report: Node<ReportCardData>[] = placed
      .filter((p) => p.id === REPORT_CARD_ID || p.id === RESEARCH_REPORT_CARD_ID)
      .map((p) => ({
        id: p.id,
        type: "report",
        position: { x: p.x, y: p.y },
        data:
          p.id === RESEARCH_REPORT_CARD_ID
            ? {
                href: researchHref ?? "",
                title: c.researchReportCard.title,
                summary: c.researchReportCard.summary(researchFindings.length, researchSources),
                open: c.researchReportCard.open,
              }
            : {
                href: reportHref ?? "",
                title: c.reportCard.title,
                summary: auditSummary
                  ? c.reportCard.built(auditSummary)
                  : c.reportCard.summary(themeIds.length, findingCount),
                open: c.reportCard.open,
              },
        draggable: false,
        selectable: false,
        ...(sizes[p.id] ? { measured: sizes[p.id] } : {}),
      }));
    const cards: Node<CardData>[] = placed
      .filter((p) => p.id !== REPORT_CARD_ID && p.id !== RESEARCH_REPORT_CARD_ID)
      .map((p) => {
        const added = fresh.added.indexOf(p.id);
        return {
          id: p.id,
          type: "card",
          position: { x: p.x, y: dragged[p.id] ?? p.y },
          data: {
            node: byId.get(p.id)!,
            cardRef: refs.get(p.id),
            links: links.get(p.id),
            running,
            isNew: added >= 0,
            delayMs: Math.min(Math.max(added, 0), 4) * 40,
            dimmed:
              (tracePath ? !tracePath.has(p.id) : false) ||
              (connecting !== null &&
                p.id !== connecting &&
                !canConnect(typeOfNode.get(connecting) ?? "", typeOfNode.get(p.id) ?? "")),
            canConnect: Boolean(onConnectNodes),
            loadEmail: byId.get(p.id)!.type === "email" ? loadEmailPreview : undefined,
            expanded: expanded.has(p.id),
            onToggle: toggle,
            onAddSource: byId.get(p.id)!.type === "source" ? onAddSource : undefined,
            onMoveAssets: byId.get(p.id)!.type === "asset_set" ? onMoveAssets : undefined,
          },
          selected: p.id === selectedId || Boolean(multiIds?.has(p.id)),
          ariaLabel: byId.get(p.id)!.title,
          ...(sizes[p.id] ? { measured: sizes[p.id] } : {}),
        };
      });
    return [...lanes, ...dividers, ...cards, ...report];
  }, [
    refs,
    links,
    researchHref,
    auditSummary,
    researchFindings,
    reportHref,
    themeIds,
    placed,
    nodes,
    running,
    selectedId,
    dragged,
    fresh,
    laneHeight,
    sizes,
    expanded,
    toggle,
    onAddSource,
    onMoveAssets,
    tracePath,
    multiIds,
    connecting,
    typeOfNode,
    onConnectNodes,
    loadEmailPreview,
  ]);

  const runOf = useMemo(() => new Map(nodes.map((n) => [n.id, n.stageRunId])), [nodes]);
  // Lines run between lanes; cards in the same lane (objectives → ethics) sit one under the other.
  const flowEdges: Edge[] = useMemo(() => {
    const lane = new Map(placed.map((p) => [p.id, p.lane]));
    return edges
      .filter((e) => lane.has(e.from) && lane.has(e.to) && lane.get(e.from) !== lane.get(e.to))
      .map((e) => ({
        id: e.id,
        source: e.from,
        target: e.to,
        type: "dashed",
        selectable: false,
        focusable: false,
        data: {
          running: runningRunId !== null && runOf.get(e.to) === runningRunId,
          traced: Boolean(tracePath?.has(e.from) && tracePath.has(e.to)),
        },
      }));
  }, [edges, placed, runningRunId, runOf, tracePath]);

  // D24: cards move only up and down inside their lane.
  const onNodesChange = useCallback((changes: NodeChangeset) => {
    const next: Record<string, number> = {};
    const measured: Record<string, { width: number; height: number }> = {};
    for (const ch of changes.toArray()) {
      if (
        ch.type === "position" &&
        ch.position &&
        !ch.id.startsWith("lane-") &&
        !ch.id.startsWith("divider-") &&
        ch.id !== REPORT_CARD_ID &&
        ch.id !== RESEARCH_REPORT_CARD_ID
      )
        next[ch.id] = Math.max(TOP, ch.position.y);
      if (ch.type === "dimensions" && ch.dimensions) measured[ch.id] = ch.dimensions;
    }
    if (Object.keys(next).length) setDragged((d) => ({ ...d, ...next }));
    if (Object.keys(measured).length) setSizes((d) => ({ ...d, ...measured }));
  }, []);

  const onDragStop = useCallback(
    (_: unknown, node: Node) => {
      const p = placed.find((x) => x.id === node.id);
      if (!p || !onReorder) return;
      const lane: Lane = p.lane;
      const order = placed
        .filter((x) => x.lane === lane)
        .map((x) => ({ id: x.id, y: x.id === node.id ? node.position.y : x.y }))
        .sort((a, b) => a.y - b.y)
        .map((x) => x.id);
      setDragged({});
      onReorder(node.id, order);
    },
    [placed, onReorder],
  );

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".react-flow__node");
    const id = el?.dataset.id;
    if (
      !id ||
      id.startsWith("lane-") ||
      id.startsWith("divider-") ||
      id === REPORT_CARD_ID ||
      id === RESEARCH_REPORT_CARD_ID
    )
      return;
    if (e.key === "Enter") {
      e.preventDefault();
      onSelect(id);
    } else if (e.key === "Escape") {
      onSelect(null);
    } else if (
      e.key === "ArrowUp" ||
      e.key === "ArrowDown" ||
      e.key === "ArrowLeft" ||
      e.key === "ArrowRight"
    ) {
      e.preventDefault();
      e.stopPropagation();
      const target = nextFocus(placed, id, e.key);
      const p = placed.find((x) => x.id === target);
      document.querySelector<HTMLElement>(`.react-flow__node[data-id="${target}"]`)?.focus();
      if (p)
        void rf.setCenter(p.x + LANE_PAD + 140, p.y + CARD_H / 2, {
          zoom: rf.getZoom(),
          duration: 0,
        });
    }
  }

  return (
    <div className="relative h-full w-full" onKeyDownCapture={onKeyDown}>
      <LaneStrip
        viewport={viewport}
        counts={laneCounts}
        onAddCard={onAddCard}
        openable={openable}
        expanded={expanded}
        onSetOpen={setOpen}
        comingSoon={comingSoon}
      />
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onNodeDragStop={onDragStop}
        onNodeClick={(e, n) => {
          if (
            n.id.startsWith("lane-") ||
            n.id.startsWith("divider-") ||
            n.id === REPORT_CARD_ID ||
            n.id === RESEARCH_REPORT_CARD_ID
          )
            return;
          if ((e.shiftKey || e.metaKey || e.ctrlKey) && onToggleMulti) onToggleMulti(n.id);
          else onSelect(n.id);
        }}
        nodesConnectable={Boolean(onConnectNodes)}
        isValidConnection={(conn) =>
          canConnect(typeOfNode.get(conn.source) ?? "", typeOfNode.get(conn.target) ?? "")
        }
        onConnectStart={(_, params) => setConnecting(params.nodeId ?? null)}
        onConnect={(conn) => void onConnectNodes?.(conn.source, conn.target)}
        onConnectEnd={(_, state) => {
          setConnecting(null);
          // Dropped on a card that can't take the line: say why (AC30.3). Empty canvas: nothing.
          if (state.toNode && !state.isValid) onConnectRefused?.();
        }}
        onPaneClick={() => onSelect(null)}
        onViewportChange={setViewport}
        defaultViewport={{ x: 24, y: 44, zoom: 1 }}
        // The canvas can't be moved further than the tree's edges, so cards never leave the view.
        translateExtent={[
          [-160, -80],
          [laneX("tests") + LANE_W + 160, laneHeight + 160],
        ]}
        minZoom={0.25}
        maxZoom={2}
        elementsSelectable
        disableKeyboardA11y
        proOptions={{ hideAttribution: true }}
        className="bg-paper"
      >
        <MiniMap
          pannable
          zoomable
          className="!bottom-16 !right-4 !rounded-md !border !border-line"
          nodeColor="var(--line-strong)"
          maskColor="rgba(31,33,35,0.06)"
        />
        <CanvasControls labels={{ zoomOut: c.zoomOut, zoomIn: c.zoomIn, fit: c.fit }} />
      </ReactFlow>
    </div>
  );
}

/** SCR5 tree canvas (AC22.1, AC22.2, AC22.4, D24). */
export function TreeCanvas(props: Props) {
  return (
    <ReactFlowProvider>
      <Canvas {...props} />
    </ReactFlowProvider>
  );
}
