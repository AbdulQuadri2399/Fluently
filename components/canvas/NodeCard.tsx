"use client";

import {
  BookOpenIcon,
  CaretDownIcon,
  DeviceMobileIcon,
  EnvelopeSimpleIcon,
  FlaskIcon,
  HandPalmIcon,
  ImagesIcon,
  LayoutIcon,
  LightbulbIcon,
  LinkIcon,
  MagnifyingGlassIcon,
  PushPinIcon,
  PuzzlePieceIcon,
  QuestionIcon,
  ShieldCheckIcon,
  StackIcon,
  TargetIcon,
  WarningCircleIcon,
  WarningIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import type { ComponentType, ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cardView, type Marker } from "@/lib/canvas/card";
import { CARD_W } from "@/lib/canvas/layout";
import type { TreeNode } from "@/lib/canvas/load";
import { mi } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { StatusCircle } from "@/components/ui/status-circle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { runState } from "@/lib/canvas/runState";
import { AttachmentStrip } from "./AttachmentStrip";
import { EvidenceKind, type EvidenceKindValue } from "./EvidenceKind";
import { StrengthTag } from "./StrengthTag";
import { canvasCopy as c } from "./copy";
import { ASSET_MIME, AssetsExpanded, type AssetThumb } from "./AssetsExpanded";
import { EvidenceExpanded, type EvidenceGroup } from "./EvidenceExpanded";
import { EmailExpanded } from "@/components/email/EmailPreview";
import { emailCopy as ec } from "@/components/email/copy";
import type { EmailPreviewData } from "@/lib/email/service";

const ICONS: Record<string, ComponentType<{ className?: string; "aria-hidden"?: boolean }>> = {
  objective: TargetIcon,
  asset_set: ImagesIcon,
  email: EnvelopeSimpleIcon,
  ethics: ShieldCheckIcon,
  override: HandPalmIcon,
  source: BookOpenIcon,
  finding: MagnifyingGlassIcon,
  theme: StackIcon,
  opportunity: LightbulbIcon,
  gap: QuestionIcon,
  recommendation: PuzzlePieceIcon,
  lofi_variant: LayoutIcon,
  annotation: PushPinIcon,
  test_plan: FlaskIcon,
  reference: LinkIcon,
};

/** Card-type colours (DS28): the icon tile and the type label. The icon and the words say the same. */
type Tone =
  "source" | "finding" | "friction" | "theme" | "objective" | "email" | "opportunity" | "neutral";
const TILE: Record<Tone, string> = {
  source: "bg-(--tree-card-type-source-bg) text-(color:--tree-card-type-source)",
  finding: "bg-(--tree-card-type-finding-bg) text-(color:--tree-card-type-finding)",
  friction: "bg-(--tree-card-type-friction-bg) text-(color:--tree-card-type-friction)",
  theme: "bg-(--tree-card-type-theme-bg) text-(color:--tree-card-type-theme)",
  objective: "bg-(--tree-card-type-objective-bg) text-(color:--tree-card-type-objective)",
  email: "bg-(--tree-card-type-email-bg) text-(color:--tree-card-type-email)",
  opportunity: "bg-(--tree-card-type-opportunity-bg) text-(color:--tree-card-type-opportunity)",
  neutral: "bg-(--tree-card-type-neutral-bg) text-(color:--tree-card-type-neutral)",
};
const LABEL: Record<Tone, string> = {
  source: "text-(color:--tree-card-type-source)",
  finding: "text-(color:--tree-card-type-finding)",
  friction: "text-(color:--tree-card-type-friction)",
  theme: "text-(color:--tree-card-type-theme)",
  objective: "text-(color:--tree-card-type-objective)",
  email: "text-(color:--tree-card-type-email)",
  opportunity: "text-(color:--tree-card-type-opportunity)",
  neutral: "text-(color:--tree-card-type-neutral)",
};
export function toneOf(node: TreeNode): Tone {
  const t = node.type;
  if (t === "finding")
    return (node.data as { origin?: string }).origin === "friction" ? "friction" : "finding";
  if (t === "source" || t === "reference") return "source";
  if (t === "objective") return "objective";
  if (t === "email" || t === "asset_set") return "email";
  if (t === "theme") return "theme";
  if (t === "opportunity") return "opportunity";
  return "neutral";
}

const MARKER_TONE: Record<Marker["kind"], string> = {
  stale: "bg-(--tree-card-attention-bg) text-(color:--tree-card-attention)",
  lowSpecificity: "bg-(--tree-card-attention-bg) text-(color:--tree-card-attention)",
  lowConfidence: "bg-(--tree-card-attention-bg) text-(color:--tree-card-attention)",
  failed: "bg-(--tree-card-error-bg) text-(color:--tree-card-error)",
  flagged: "bg-(--tree-card-error-bg) text-(color:--tree-card-error)",
  overridden: "bg-(--tree-card-info-bg) text-(color:--tree-card-info)",
  running: "bg-(--tree-card-neutral-bg) text-(color:--tree-card-fg)",
};

export type CardData = {
  node: TreeNode;
  /** The card's reference number, e.g. "F3" (DS30). */
  cardRef?: string;
  /** Reference numbers of the cards this one is built from: findings for a theme (DS31). */
  links?: string[];
  running: boolean;
  isNew: boolean;
  delayMs: number;
  dimmed: boolean;
  /** Lines can be dragged from and to this card (AC30.1). */
  canConnect?: boolean;
  /** Email cards load their preview when expanded (phase 1). */
  loadEmail?: (nodeId: string) => Promise<EmailPreviewData | null>;
  expanded?: boolean;
  onToggle?: (id: string) => void;
  onAddSource?: () => void;
  onMoveAssets?: (uploadIds: string[], toNodeId: string | null) => void;
};

/** What an expanded card shows (AC22.9, 03 SCR5 "Card expanded", MI13). */
function Expanded({
  node,
  onAddSource,
  onMoveAssets,
  loadEmail,
}: {
  node: TreeNode;
  onAddSource?: () => void;
  onMoveAssets?: (uploadIds: string[], toNodeId: string | null) => void;
  loadEmail?: (nodeId: string) => Promise<EmailPreviewData | null>;
}) {
  if (node.type === "email" && loadEmail) return <EmailExpanded load={() => loadEmail(node.id)} />;
  if (node.type === "asset_set") {
    const thumbs = (node.data as { assets?: AssetThumb[] }).assets ?? [];
    return (
      <AssetsExpanded
        assets={thumbs}
        onSplit={onMoveAssets ? (ids) => onMoveAssets(ids, null) : undefined}
      />
    );
  }
  const evidence = (node.data as { groups?: EvidenceGroup[] }).groups;
  if (node.type === "source" && evidence?.some((g) => Array.isArray(g.items))) {
    return <EvidenceExpanded groups={evidence} onAddSource={onAddSource} />;
  }
  if (node.type === "finding") {
    const f = node.data as {
      origin?: string;
      sourceNotes?: { handle: string; title: string; says: string }[];
      proofKind?: string;
      proofText?: string;
      principleName?: string | null;
    };
    // AC33.8: what each source says about this finding.
    if (f.sourceNotes?.length)
      return (
        <ul className="grid gap-2 border-t border-(color:--tree-card-border) pt-2.5 text-caption">
          {f.sourceNotes.map((sn) => (
            <li key={sn.handle} className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5">
              <span className="row-span-2 h-fit rounded-xs bg-(--tree-card-info-bg) px-1 font-mono text-[10.5px] text-(color:--tree-card-info)">
                {sn.handle}
              </span>
              <span className="font-medium text-(color:--tree-card-fg)">{sn.title}</span>
              {sn.says ? <span className="text-(color:--tree-card-muted)">{sn.says}</span> : null}
            </li>
          ))}
        </ul>
      );
    // A friction finding: its proof (a quote, a part read from the picture, or a measured fact).
    if (f.origin === "friction" && f.proofText)
      return (
        <div className="grid gap-1 border-t border-(color:--tree-card-border) pt-2.5 text-caption">
          {f.principleName ? (
            <span className="font-medium text-(color:--tree-card-fg)">{f.principleName}</span>
          ) : null}
          <span className="text-(color:--tree-card-muted)">“{f.proofText}”</span>
        </div>
      );
  }
  const d = node.data as {
    reasons?: { rule: string; reason: string }[];
    reason?: string;
    body?: string;
    groups?: { key: string; title: string; count: number; status: string }[];
  };
  const rows: ReactNode[] = [];
  if (node.type === "ethics") {
    rows.push(
      d.reasons?.length ? (
        <ul key="r" className="grid gap-1.5">
          {d.reasons.map((r, i) => (
            <li key={i}>
              <span className="font-medium">{r.rule}.</span> {r.reason}
            </li>
          ))}
        </ul>
      ) : (
        <p key="r">{c.noRulesBroken}</p>
      ),
    );
  }
  if (node.type === "override" && d.reason) rows.push(<p key="o">{d.reason}</p>);
  if (d.groups?.length) {
    rows.push(
      <ul key="g" className="grid gap-1">
        {d.groups.map((g) => (
          <li key={g.key} className="flex justify-between gap-3">
            <span>{g.title}</span>
            <span className="font-mono text-[12px] text-(color:--tree-card-muted)">
              {g.status === "done" ? g.count : (c.stepStatus[g.status] ?? g.status)}
            </span>
          </li>
        ))}
      </ul>,
    );
  }
  if (d.body)
    rows.push(
      <p key="b" className="whitespace-pre-wrap">
        {d.body}
      </p>,
    );
  if (!rows.length) return null;
  return (
    <div className="grid gap-2 border-t border-(color:--tree-card-border) pt-2.5 text-caption text-(color:--tree-card-fg)">
      {rows}
    </div>
  );
}

/** Cards whose closed state shows only the number and title (DS31, owner 2026-12-07). */
const COMPACT = new Set(["finding", "theme", "opportunity", "gap"]);

/**
 * What the footer line of a card says, or null when nothing is hidden, so there is nothing to
 * open (DS31). Only cards that can show more get an opener.
 */
export function openerLabel(node: TreeNode, links: string[] = [], canLoadEmail = true) {
  const d = node.data as {
    origin?: string;
    sourceNotes?: unknown[];
    count?: number;
    groups?: { items?: unknown }[];
    reasons?: unknown[];
    body?: string;
  };
  const o = c.opener;
  switch (node.type) {
    case "theme":
      return links.length ? o.theme(links.length) : o.details;
    case "opportunity":
      return o.opportunity;
    case "finding":
      if (d.origin === "friction") return o.friction;
      return d.sourceNotes?.length ? o.finding(d.sourceNotes.length) : o.details;
    case "gap":
      return o.details;
    case "email":
      return canLoadEmail ? o.email : null;
    case "asset_set":
      return (d.count ?? 0) > 0 ? o.assets(d.count ?? 0) : null;
    case "source":
      return d.groups?.length ? o.sources : null;
    case "ethics":
      return node.status === "flagged" || node.status === "overridden" ? o.ethics : null;
    case "objective":
    case "override":
      return null;
    default:
      return d.body || d.groups?.length ? o.details : null;
  }
}

/** The reasons an opened theme, opportunity or gap shows (DS31): what it's built from and why. */
function Reasons({ node, links }: { node: TreeNode; links: string[] }) {
  const d = node.data as { confidenceReason?: string; principles?: string[] };
  const rows: ReactNode[] = [];
  if (links.length && node.type !== "finding")
    rows.push(
      <div key="l">
        <span className="mb-1 block text-[11.5px] font-medium text-(color:--tree-card-muted)">
          {node.type === "gap" ? c.opened.tests : c.opened.builtFrom}
        </span>
        <span className="flex flex-wrap gap-1.5">
          {links.map((r) => (
            <span
              key={r}
              data-testid="card-link"
              className="rounded-xs bg-(--tree-card-subtle) px-1.5 text-[11.5px] font-semibold tabular-nums text-(color:--tree-card-fg)"
            >
              {r}
            </span>
          ))}
        </span>
      </div>,
    );
  if (node.type === "opportunity" && d.principles?.length)
    rows.push(
      <div key="p">
        <span className="mb-1 block text-[11.5px] font-medium text-(color:--tree-card-muted)">
          {c.opened.principles}
        </span>
        <span>{d.principles.join(", ")}</span>
      </div>,
    );
  if (d.confidenceReason && (node.type === "theme" || node.type === "opportunity"))
    rows.push(
      <div key="w">
        <span className="mb-1 block text-[11.5px] font-medium text-(color:--tree-card-muted)">
          {node.type === "theme" ? c.opened.whyStrength : c.opened.whyConfidence}
        </span>
        <span>{c.labels.confidenceReason[d.confidenceReason] ?? d.confidenceReason}</span>
      </div>,
    );
  if (!rows.length) return null;
  return (
    <div className="grid gap-2.5 border-t border-(color:--tree-card-border) pt-2.5 text-caption text-(color:--tree-card-fg)">
      {rows}
    </div>
  );
}

/** What is behind a card, when something is: an email, uploaded screens, or gathered sources. */
function attachment(node: TreeNode) {
  const d = node.data as { count?: number; groups?: { count?: number }[] };
  if (node.type === "email")
    return {
      Icon: DeviceMobileIcon,
      phone: true,
      title: ec.card.attached,
      hint: ec.card.attachedHint,
    };
  if (node.type === "asset_set" && (d.count ?? 0) > 0)
    return { Icon: ImagesIcon, phone: false, ...c.attachment.assets };
  if (node.type === "source" && (d.groups ?? []).some((g) => (g.count ?? 0) > 0))
    return { Icon: BookOpenIcon, phone: false, ...c.attachment.sources };
  return null;
}

/** The card body, shared by the canvas and the list view (03b Tree card, T6–T8). */
export function CardBody({
  node,
  running,
  selected,
  expanded = false,
  onToggle,
  onAddSource,
  onMoveAssets,
  loadEmail,
  cardRef,
  links = [],
}: {
  node: TreeNode;
  running: boolean;
  links?: string[];
  /** "F3", "T1"… (DS30): replaces the icon tile and the repeated type label. */
  cardRef?: string;
  selected?: boolean;
  expanded?: boolean;
  onToggle?: (id: string) => void;
  onAddSource?: () => void;
  onMoveAssets?: (uploadIds: string[], toNodeId: string | null) => void;
  loadEmail?: (nodeId: string) => Promise<EmailPreviewData | null>;
}) {
  const v = cardView(node, running);
  const Icon =
    (node.data as { origin?: string }).origin === "friction"
      ? WarningIcon
      : (ICONS[node.type] ?? BookOpenIcon);
  const attached = attachment(node);
  const rs = runState(node, running);
  const stale = v.markers.find((m) => m.kind === "stale");
  const tone = toneOf(node);
  const running_ = v.markers.some((m) => m.kind === "running");
  // An objective's label names which one it is ("Business objective"), so the card doesn't
  // repeat it underneath (owner, 2026-12-07; DS32).
  const objective = node.type === "objective";
  const typeLabel =
    tone === "friction" ? c.frictionLabel : objective ? v.status || v.typeLabel : v.typeLabel;
  const kind = (node.data as { evidenceKind?: EvidenceKindValue }).evidenceKind;
  const others = v.markers.filter((m) => m.kind !== "stale");
  const opener = onToggle ? openerLabel(node, links, Boolean(loadEmail)) : null;
  const open = expanded && Boolean(opener);
  // DS31: a closed finding, theme, opportunity or gap shows only its number and title; the
  // summary and tags come with opening it. Warnings (failed, flagged) always show.
  const closedCompact = COMPACT.has(node.type) && Boolean(opener) && !open;
  const showKind = kind && !closedCompact;
  const showTag = v.tag && !closedCompact;
  return (
    <div
      className={cn(
        "relative grid gap-2.5 rounded-md border border-(color:--tree-card-border) bg-(--tree-card-bg) p-3 text-left",
        selected && "border-(color:--tree-card-selected) shadow-[0_0_0_3px_var(--tree-card-halo)]",
        node.status === "failed" && "border-(color:--tree-card-error)",
      )}
      style={{ width: CARD_W }}
    >
      {stale ? (
        <span className="absolute -top-2.5 right-10 rounded-full border border-(color:--tree-card-bg) bg-(--tree-card-attention-bg) px-2 text-caption font-medium text-(color:--tree-card-attention)">
          {stale.label}
        </span>
      ) : null}
      <div className="flex gap-3">
        {cardRef ? null : (
          <span
            aria-hidden="true"
            data-tone={tone}
            className={cn("grid size-[30px] shrink-0 place-items-center rounded-md", TILE[tone])}
          >
            {running_ ? (
              <span className="size-3.5 animate-spin rounded-full border-2 border-(color:--tree-card-spinner-track) border-t-(color:--tree-card-spinner-arc)" />
            ) : (
              <Icon aria-hidden className="size-4" />
            )}
          </span>
        )}
        <span className="grid min-w-0 flex-1 gap-0.5">
          {cardRef ? (
            // DS30: the lane or divider already says what these cards are; the card carries only
            // its reference number, with a small icon in the type's colour. Hovering it spells the
            // type out (DS31).
            <RefTip cardRef={cardRef}>
              <span
                data-testid="card-ref"
                data-tone={tone}
                className={cn(
                  "inline-flex items-center gap-1 text-[11.5px] font-semibold tracking-[0.02em] tabular-nums",
                  LABEL[tone],
                )}
              >
                {running_ ? (
                  <span
                    aria-hidden="true"
                    className="size-3 animate-spin rounded-full border-2 border-(color:--tree-card-spinner-track) border-t-(color:--tree-card-spinner-arc)"
                  />
                ) : (
                  <Icon aria-hidden className="size-3" />
                )}
                <span className="sr-only">{typeLabel} </span>
                {cardRef}
              </span>
            </RefTip>
          ) : typeLabel !== v.title ? (
            <span
              data-testid="card-type"
              className={cn("text-[10.5px] font-semibold tracking-[0.06em] uppercase", LABEL[tone])}
            >
              {typeLabel}
            </span>
          ) : null}
          <span className={cn("text-small font-semibold", !open && "line-clamp-2")}>{v.title}</span>
          {closedCompact || objective ? null : (
            <span
              data-testid="card-status"
              className={cn("text-caption text-(color:--tree-card-muted)", !open && "line-clamp-2")}
            >
              {v.status}
            </span>
          )}
          {others.length || showTag || showKind ? (
            <span className="mt-1 flex flex-wrap items-center gap-1.5">
              {showKind ? <EvidenceKind kind={kind} label={c.evidenceKind[kind]} /> : null}
              {showTag && v.tag ? <StrengthTag level={v.tag.level} of={v.tag.of} /> : null}
              {others.map((m) => (
                <span
                  key={m.kind}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 text-caption font-medium",
                    MARKER_TONE[m.kind],
                  )}
                >
                  {m.kind === "failed" || m.kind === "flagged" ? (
                    <WarningCircleIcon aria-hidden className="size-3" />
                  ) : null}
                  {m.label}
                </span>
              ))}
            </span>
          ) : null}
        </span>
        <span className="flex shrink-0 flex-col items-center gap-1.5">
          {/* The status circle sits top-right (DS17); the opener is the card's footer (DS31). */}
          {rs ? (
            <StatusCircle
              state={rs.state}
              label={c.runState[rs.state]}
              reason={rs.reason ? c.runState[rs.reason] : undefined}
            />
          ) : null}
        </span>
      </div>
      {attached ? (
        <AttachmentStrip
          Icon={attached.Icon}
          phone={attached.phone}
          title={attached.title}
          hint={attached.hint}
          selected={selected}
        />
      ) : null}
      {open ? (
        <div
          id={`card-more-${node.id}`}
          className="grid gap-2.5 animate-in fade-in-0 duration-base"
        >
          <Reasons node={node} links={links} />
          <Expanded
            node={node}
            onAddSource={onAddSource}
            onMoveAssets={onMoveAssets}
            loadEmail={loadEmail}
          />
        </div>
      ) : null}
      {opener && onToggle ? (
        // DS31: the opener says what is hidden, spans the card's width (a target of at least
        // 36px, above the 24px minimum) and sits at the foot, where the hidden part will appear.
        <button
          type="button"
          data-testid="card-opener"
          aria-expanded={open}
          aria-controls={open ? `card-more-${node.id}` : undefined}
          onClick={(e) => {
            e.stopPropagation();
            onToggle(node.id);
          }}
          className="nodrag -mx-3 -mb-3 flex min-h-9 items-center gap-1.5 rounded-b-md border-t border-dashed border-(color:--tree-card-border) px-3 text-left text-caption font-medium text-(color:--tree-card-fg) hover:bg-(--tree-card-subtle) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(color:--tree-card-selected)"
        >
          <CaretDownIcon
            aria-hidden="true"
            className={cn(
              "size-3.5 shrink-0 text-(color:--tree-card-muted) transition-transform duration-fast motion-reduce:transition-none",
              open && "rotate-180",
            )}
          />
          {open ? c.opener.hide : opener}
        </button>
      ) : null}
    </div>
  );
}

/** Hover text on a card number (DS31): "F3: research finding 3". */
function RefTip({ cardRef, children }: { cardRef: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="top">{c.refTip(cardRef)}</TooltipContent>
    </Tooltip>
  );
}

/** React Flow node: card plus hidden connection points, arrival animation (MI3) and dimming. */
export function NodeCard({ data, selected }: NodeProps<Node<CardData>>) {
  const reduced = useReducedMotion();
  return (
    <div
      data-testid={`card-${data.node.id}`}
      data-dimmed={data.dimmed || undefined}
      className={cn(
        "group",
        data.isNew && (reduced ? mi.cardInReduced : mi.cardIn),
        data.dimmed && "pointer-events-none opacity-(--tree-card-dimmed-opacity)",
      )}
      style={data.isNew ? { animationDelay: `${data.delayMs}ms` } : undefined}
      // AC22.11: an assets card accepts screens dragged from another assets card.
      onDragOver={
        data.node.type === "asset_set" && data.onMoveAssets
          ? (e) => {
              if (e.dataTransfer.types.includes(ASSET_MIME)) e.preventDefault();
            }
          : undefined
      }
      onDrop={
        data.node.type === "asset_set" && data.onMoveAssets
          ? (e) => {
              const raw = e.dataTransfer.getData(ASSET_MIME);
              if (!raw) return;
              e.preventDefault();
              const ids = JSON.parse(raw) as string[];
              const own = ((data.node.data as { uploadIds?: string[] }).uploadIds ??
                []) as string[];
              if (ids.some((id) => !own.includes(id))) data.onMoveAssets?.(ids, data.node.id);
            }
          : undefined
      }
    >
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={Boolean(data.canConnect)}
        className="!size-2 !border-(color:--tree-card-handle) !bg-(--tree-card-bg) opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
      />
      <CardBody
        node={data.node}
        running={data.running}
        selected={selected}
        expanded={data.expanded}
        onToggle={data.onToggle}
        onAddSource={data.onAddSource}
        onMoveAssets={data.onMoveAssets}
        loadEmail={data.loadEmail}
        cardRef={data.cardRef}
        links={data.links}
      />
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={Boolean(data.canConnect)}
        className="!size-2 !border-(color:--tree-card-handle) !bg-(--tree-card-bg) opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
      />
    </div>
  );
}
