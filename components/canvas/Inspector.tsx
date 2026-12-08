"use client";

import { DotsThreeIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useState } from "react";
import { stageNames } from "@/components/projects/copy";
import { cardView } from "@/lib/canvas/card";
import type { TreeEdge, TreeNode } from "@/lib/canvas/load";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/actions/result";
import { PropertyList } from "./PropertyList";
import { cardRefs } from "@/lib/canvas/refs";
import { canvasCopy as c, typeNames } from "./copy";
import type { EmailPreviewData } from "@/lib/email/service";
import { RemoveEmailSection } from "@/components/email/EmailPartsSection";
import type { EmailAuditFns } from "@/components/email/EmailAuditSection";
import type { EmailRenderFns } from "@/components/email/EmailRenderSection";
import { EmailPanel, type ReplaceEmailFns } from "@/components/email/EmailPanel";
import type { EmailDetail } from "@/lib/email/service";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { PanelFold, PanelTabs, type PanelTab } from "./Panel";
import { ConnectionsSection, DeleteCardSection } from "./CardActions";
import { StrengthTag, type Level } from "./StrengthTag";

type SaveFn = NonNullable<Parameters<typeof Inspector>[0]["onSave"]>;

/** SCR7 editing (AC24.1, AC24.7, MI6): title and notes; a stale copy is refused and the text kept. */
function EditForm({
  node,
  onSave,
  onSeeLatest,
  onDone,
}: {
  node: TreeNode;
  onSave: SaveFn;
  onSeeLatest?: () => void;
  onDone: () => void;
}) {
  const [title, setTitle] = useState(node.title);
  const [body, setBody] = useState(((node.data as { body?: string }).body ?? "") as string);
  const [state, setState] = useState<"idle" | "saving" | "conflict" | "failed">("idle");
  return (
    <form
      className="grid gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("saving");
        const res = await onSave({ nodeId: node.id, title, body, version: node.version }).catch(
          () => null,
        );
        if (res?.ok) onDone();
        else setState(res && !res.ok && res.code === "conflict" ? "conflict" : "failed");
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="edit-title">{c.edit.titleLabel}</Label>
        <Input
          id="edit-title"
          value={title}
          maxLength={200}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="edit-body">{c.edit.bodyLabel}</Label>
        <Textarea
          id="edit-body"
          value={body}
          maxLength={4000}
          rows={4}
          onChange={(e) => setBody(e.target.value)}
        />
      </div>
      {state === "conflict" ? (
        <div
          role="alert"
          className="grid justify-items-start gap-2 rounded-sm bg-(--side-panel-warn-bg) p-3 text-small text-(color:--side-panel-warn)"
        >
          {c.edit.conflict(node.updatedByName || "Someone")}
          <Button type="button" size="sm" variant="secondary" onClick={() => onSeeLatest?.()}>
            {c.edit.seeLatest}
          </Button>
        </div>
      ) : null}
      {state === "failed" ? (
        <p role="alert" className="text-small text-(color:--side-panel-bad)">
          {c.edit.saveFailed}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button
          type="submit"
          loading={state === "saving"}
          loadingLabel={c.edit.saving}
          disabledReason={title.trim() ? undefined : c.edit.titleLabel}
        >
          {c.edit.save}
        </Button>
        <Button type="button" variant="ghost" onClick={onDone}>
          {c.edit.cancel}
        </Button>
      </div>
    </form>
  );
}

export type HistoryItem = { change: string; at: string; by: string };
export type NodeEvidenceView = {
  sources: { id: string; title: string; url: string | null; type: string; handle: string }[];
  external: { name: string; mechanism: string | null; sourceTitle: string }[];
};

const RESEARCH_TYPES = new Set(["finding", "theme", "opportunity", "gap"]);
/** DS33: cards edited elsewhere (the brief, the ethics check) or not by hand. */
const NOT_EDITABLE = new Set(["email", "objective", "ethics", "override"]);
/** DS33: cards with nothing behind them to show, so "Show what this is built from" is hidden. */
const NO_TRACE = new Set(["objective", "email", "asset_set", "ethics", "override", "source"]);

/**
 * SCR7 details panel (AC22.5, AC11.8), laid out the same way for every card (DS33): a header with
 * the card's menu, the title, a summary (status, the traced path; an email's phone view), then
 * tabs: Overview, Sources or Email when the card has them, and About (properties, linked cards,
 * history, remove).
 */
export function Inspector({
  node,
  nodes,
  edges,
  running,
  runningStage,
  loadHistory,
  loadEvidence,
  onClose,
  onSelect,
  projectId,
  onSave,
  onSeeLatest,
  onTrace,
  tracePath = null,
  onDelete,
  onConnect,
  onDisconnect,
  loadEmail,
  onRemoveEmail,
  emailRender,
  loadEmailPreview,
  emailAudit,
  replaceEmail,
}: {
  node: TreeNode;
  nodes: TreeNode[];
  edges: TreeEdge[];
  running: boolean;
  runningStage: string | null;
  loadHistory: (nodeId: string) => Promise<HistoryItem[]>;
  loadEvidence?: (nodeId: string) => Promise<NodeEvidenceView>;
  onClose: () => void;
  onSelect: (id: string) => void;
  projectId?: string;
  onSave?: (input: {
    nodeId: string;
    title: string;
    body: string | null;
    version: number;
  }) => Promise<ActionResult<{ version: number }>>;
  onSeeLatest?: () => void;
  /** Starts (true) or clears (false) trace mode for this card (AC23.1, AC23.3). */
  onTrace?: (on: boolean) => void;
  /** Cards on the traced path, in order from this card back to the objectives. */
  tracePath?: TreeNode[] | null;
  onDelete?: (nodeId: string) => Promise<boolean>;
  onConnect?: (fromId: string, toId: string) => Promise<boolean>;
  onDisconnect?: (edgeId: string) => Promise<boolean>;
  /** Phase 1: the parts of the email behind an email card (AC31.3). */
  loadEmail?: (nodeId: string) => Promise<EmailDetail | null>;
  onRemoveEmail?: (emailId: string) => Promise<boolean>;
  /** Phase 1: render the email at phone width and show what was measured (AC31.4, AC31.5). */
  emailRender?: EmailRenderFns;
  loadEmailPreview?: (nodeId: string) => Promise<EmailPreviewData | null>;
  /** Phase 1: the quick audit of this email (AC31.6–AC31.8). */
  emailAudit?: EmailAuditFns;
  /** DS33: upload or paste a new version of this email (O44). */
  replaceEmail?: ReplaceEmailFns;
}) {
  const [email, setEmail] = useState<{ nodeId: string; detail: EmailDetail | null } | null>(null);
  // Goes up when the email is replaced, so its parts and phone view load again.
  const [emailRev, setEmailRev] = useState(0);
  useEffect(() => {
    if (!loadEmail || node.type !== "email") return;
    let live = true;
    loadEmail(node.id)
      .then((detail) => live && setEmail({ nodeId: node.id, detail }))
      .catch(() => live && setEmail({ nodeId: node.id, detail: null }));
    return () => {
      live = false;
    };
  }, [node.id, node.type, loadEmail, emailRev]);
  const emailDetail = email && email.nodeId === node.id ? email.detail : null;
  const [history, setHistory] = useState<HistoryItem[] | null>(null);
  const [editing, setEditing] = useState(false);
  // Kept with the card it belongs to, so the next card never shows the last one's sources.
  const [loadedEvidence, setEvidence] = useState<{ nodeId: string; view: NodeEvidenceView } | null>(
    null,
  );
  const evidence = loadedEvidence?.nodeId === node.id ? loadedEvidence.view : null;
  useEffect(() => {
    if (!loadEvidence || !RESEARCH_TYPES.has(node.type)) return;
    let live = true;
    loadEvidence(node.id)
      .then((view) => live && setEvidence({ nodeId: node.id, view }))
      .catch(() => live && setEvidence({ nodeId: node.id, view: { sources: [], external: [] } }));
    return () => {
      live = false;
    };
  }, [node.id, node.type, loadEvidence]);
  const [savedAt, setSavedAt] = useState(0);
  useEffect(() => {
    let live = true;
    loadHistory(node.id)
      .then((h) => live && setHistory(h))
      .catch(() => live && setHistory([]));
    return () => {
      live = false;
    };
  }, [node.id, loadHistory, savedAt]);

  const refs = cardRefs(nodes);
  const v = cardView(node, running);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const linked = edges
    .filter((e) => e.from === node.id || e.to === node.id)
    .map((e) => byId.get(e.from === node.id ? e.to : e.from))
    .filter((n): n is TreeNode => Boolean(n));
  const data = node.data as {
    body?: string;
    reasons?: { rule: string; reason: string }[];
    groups?: { key: string; title: string; count: number; status: string }[];
    confidenceReason?: string;
  };
  const locked =
    node.status === "running" || (runningStage !== null && node.stage === runningStage);
  const lockedText = c.lockedWhileRunning(stageNames[runningStage ?? node.stage] ?? node.stage);
  const props: [string, string][] = [
    [c.inspector.stage, stageNames[node.stage] ?? node.stage],
    [c.inspector.madeBy, c.inspector.madeByValues[node.provenance] ?? node.provenance],
    ...(node.model ? ([[c.inspector.model, node.model]] as [string, string][]) : []),
    [c.inspector.status, v.status],
    [
      c.inspector.created,
      new Date(node.createdAt).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
    ],
  ];
  const canEdit = Boolean(onSave) && !NOT_EDITABLE.has(node.type);
  const canTrace = Boolean(onTrace) && !NO_TRACE.has(node.type);

  // ---- About: the same for every card ----
  const about = (
    <>
      <PropertyList items={props} />
      {onConnect && onDisconnect ? (
        <PanelFold id="linked" title={c.inspector.linkedCards} count={linked.length}>
          <ConnectionsSection
            node={node}
            nodes={nodes}
            edges={edges}
            disabled={locked}
            onConnect={onConnect}
            onDisconnect={onDisconnect}
            onSelect={onSelect}
          />
        </PanelFold>
      ) : linked.length ? (
        <PanelFold id="linked" title={c.inspector.linkedCards} count={linked.length}>
          <ul className="grid gap-1">
            {linked.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => onSelect(n.id)}
                  className="w-full truncate rounded-sm px-2 py-1 text-left text-small hover:bg-(--side-panel-subtle)"
                >
                  <span className="text-(color:--side-panel-muted)">
                    {typeNames[n.type] ?? n.type} ·{" "}
                  </span>
                  {cardView(n, running).title}
                </button>
              </li>
            ))}
          </ul>
        </PanelFold>
      ) : null}
      <PanelFold id="history" title={c.inspector.history}>
        <ul className="grid gap-1.5 text-small text-(color:--side-panel-muted)">
          {(history ?? []).map((h, i) => (
            <li key={i}>
              {c.inspector.historyNames[h.change] ?? h.change} · {h.at}
              {h.by ? ` · ${h.by}` : ""}
            </li>
          ))}
        </ul>
      </PanelFold>
      {node.type === "email" && emailDetail && onRemoveEmail ? (
        <RemoveEmailSection disabled={locked} onRemove={() => onRemoveEmail(emailDetail.id)} />
      ) : null}
      {onDelete ? (
        <DeleteCardSection
          node={node}
          nodes={nodes}
          edges={edges}
          disabled={locked}
          onDelete={onDelete}
        />
      ) : null}
    </>
  );

  // ---- Overview of any other card: what it says and how sure it is ----
  const hint =
    node.type === "objective" ? (
      <p className="flex items-center justify-between gap-3 text-small text-(color:--side-panel-muted)">
        {c.edit.objectiveHint}
        {projectId ? (
          <Button asChild size="sm" variant="secondary">
            <Link href={`/projects/${projectId}/brief`}>{c.edit.goToBrief}</Link>
          </Button>
        ) : null}
      </p>
    ) : node.type === "ethics" ? (
      <p className="text-small text-(color:--side-panel-muted)">{c.edit.ethicsHint}</p>
    ) : node.type === "override" ? (
      <p className="text-small text-(color:--side-panel-muted)">{c.edit.overrideHint}</p>
    ) : null;
  const strength =
    (node.type === "opportunity" || node.type === "theme") && node.confidence ? (
      <p className="grid justify-items-start gap-1 rounded-sm bg-(--side-panel-subtle) px-3 py-2 text-small">
        <StrengthTag
          level={node.confidence as Level}
          of={node.type === "theme" ? "strength" : "confidence"}
        />
        <span className="text-(color:--side-panel-muted)">
          {c.labels.confidenceReason[data.confidenceReason ?? ""] ?? ""}
        </span>
      </p>
    ) : null;
  const hasOverview = Boolean(
    (data.body && !editing) ||
    (onSave && hint) ||
    data.reasons?.length ||
    data.groups?.length ||
    strength ||
    node.type === "finding" ||
    evidence?.external.length,
  );
  const overview = (
    <>
      {!editing && data.body ? <p className="text-body whitespace-pre-wrap">{data.body}</p> : null}
      {onSave ? hint : null}
      {data.reasons?.length ? (
        <ul className="grid gap-2 rounded-md bg-(--side-panel-warn-bg)/60 p-3 text-small">
          {data.reasons.map((r, i) => (
            <li key={i}>
              <span className="font-medium">{r.rule}.</span> {r.reason}
            </li>
          ))}
        </ul>
      ) : null}
      {data.groups?.length ? (
        <ul className="grid gap-1.5 rounded-md bg-(--side-panel-subtle) p-3 text-small">
          {data.groups.map((g) => (
            <li key={g.key} className="flex justify-between gap-3">
              <span>{g.title}</span>
              <span className="font-mono text-[12.5px] text-(color:--side-panel-muted)">
                {g.status === "done" ? g.count : (c.stepStatus[g.status] ?? g.status)}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {strength}
      {node.type === "finding" ? (
        <p className="text-small text-(color:--side-panel-muted)">{v.status}</p>
      ) : null}
      {evidence?.external.length ? (
        <ul className="grid gap-1.5 text-small">
          {evidence.external.map((e) => (
            <li
              key={e.name}
              className="grid gap-0.5 rounded-sm border border-(color:--side-panel-border) px-3 py-2"
            >
              <span className="text-caption font-medium text-(color:--side-panel-accent)">
                {c.labels.external}
              </span>
              <span>
                {e.name}
                {e.mechanism ? ` · ${e.mechanism}` : ""}
              </span>
              {e.sourceTitle ? (
                <span className="text-caption text-(color:--side-panel-muted)">
                  {e.sourceTitle}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
  const sources = evidence?.sources.length ? (
    <ul className="grid gap-1.5 text-small">
      {evidence.sources.map((s) => (
        <li key={s.id} className="flex gap-2">
          <span className="font-mono text-[11px] text-(color:--side-panel-muted)">{s.handle}</span>
          {s.url ? (
            <a href={s.url} target="_blank" rel="noreferrer noopener" className="hover:underline">
              {s.title}
            </a>
          ) : (
            <span>{s.title}</span>
          )}
        </li>
      ))}
    </ul>
  ) : null;
  const tabs: PanelTab[] = [
    ...(hasOverview ? [{ value: "overview", label: c.inspector.overview, content: overview }] : []),
    ...(sources ? [{ value: "sources", label: c.inspector.sources, content: sources }] : []),
    { value: "about", label: c.inspector.about, content: about },
  ];

  return (
    <aside
      aria-label={v.typeLabel}
      className="absolute top-0 right-0 bottom-0 z-20 flex w-[384px] flex-col gap-5 overflow-y-auto border-l border-(color:--side-panel-border) bg-(--side-panel-surface) p-6 shadow-(--side-panel-shadow-float)"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-xs bg-(--side-panel-canvas) px-1.5 py-px text-caption font-medium">
          {refs.get(node.id) ? <span className="font-semibold">{refs.get(node.id)} · </span> : null}
          {v.typeLabel}
        </span>
        <div className="flex items-center gap-1">
          {canEdit || canTrace ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton
                  label={c.inspector.moreActions}
                  icon={<DotsThreeIcon aria-hidden="true" weight="bold" />}
                  className="size-8"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {canEdit ? (
                  <DropdownMenuItem disabled={locked || editing} onSelect={() => setEditing(true)}>
                    {c.edit.edit}
                  </DropdownMenuItem>
                ) : null}
                {canTrace ? (
                  <DropdownMenuItem onSelect={() => onTrace?.(!tracePath)}>
                    {tracePath ? c.trace.clear : c.trace.button}
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
          <button
            type="button"
            aria-label={c.inspector.close}
            onClick={onClose}
            className="grid size-8 place-items-center rounded-sm text-(color:--side-panel-muted) hover:bg-(--side-panel-subtle) hover:text-(color:--side-panel-ink)"
          >
            <XIcon aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
      {editing && onSave ? (
        <EditForm
          key={`${node.id}-${node.version}`}
          node={node}
          onSave={onSave}
          onSeeLatest={onSeeLatest}
          onDone={() => {
            setEditing(false);
            setSavedAt(Date.now());
          }}
        />
      ) : (
        <h2 className="text-panel font-semibold tracking-tight">{v.title}</h2>
      )}

      {/* Summary: what's true of this card right now. */}
      {locked ? (
        <p
          role="status"
          className="rounded-sm bg-(--side-panel-subtle) p-3 text-small text-(color:--side-panel-muted)"
        >
          {lockedText}
        </p>
      ) : null}
      {v.markers.length ? (
        <p className="flex flex-wrap gap-1.5">
          {v.markers.map((m) => (
            <span
              key={m.kind}
              className="rounded-full bg-(--side-panel-canvas) px-2 text-caption font-medium"
            >
              {m.label}
            </span>
          ))}
        </p>
      ) : null}
      {tracePath ? (
        <section aria-label={c.trace.title} className="grid gap-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-small font-medium">{c.trace.title}</h3>
            <Button variant="ghost" size="sm" onClick={() => onTrace?.(false)}>
              {c.trace.clear}
            </Button>
          </div>
          <p className="text-caption text-(color:--side-panel-muted)">{c.trace.hint}</p>
          <ol className="grid gap-1">
            {tracePath.map((n, i) => (
              <li key={n.id} className="grid grid-cols-[1.25rem_1fr] items-baseline gap-1">
                <span className="font-mono text-caption text-(color:--side-panel-muted)">
                  {i + 1}
                </span>
                <button
                  type="button"
                  onClick={() => onSelect(n.id)}
                  className="min-w-0 truncate rounded-sm px-1 py-0.5 text-left text-small hover:bg-(--side-panel-subtle)"
                >
                  <span className="text-(color:--side-panel-muted)">
                    {refs.get(n.id) ? (
                      <span className="font-semibold">{refs.get(n.id)} </span>
                    ) : null}
                    {typeNames[n.type] ?? n.type} ·{" "}
                  </span>
                  {cardView(n, running).title}
                </button>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {node.type === "email" && emailDetail && emailRender && loadEmailPreview ? (
        <EmailPanel
          key={emailDetail.id}
          detail={emailDetail}
          rev={emailRev}
          render={emailRender}
          audit={emailAudit}
          loadPreview={() => loadEmailPreview(node.id)}
          replace={replaceEmail}
          onReplaced={() => setEmailRev((r) => r + 1)}
          locked={locked}
          tabsLabel={c.inspector.tabs}
          overviewLabel={c.inspector.overview}
          emailLabel={c.inspector.email}
          aboutLabel={c.inspector.about}
          about={about}
        />
      ) : (
        <PanelTabs label={c.inspector.tabs} tabs={tabs} />
      )}
    </aside>
  );
}
