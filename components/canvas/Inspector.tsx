"use client";

import { XIcon } from "@phosphor-icons/react/dist/ssr";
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
import { EmailPartsSection, RemoveEmailSection } from "@/components/email/EmailPartsSection";
import { EmailAuditSection, type EmailAuditFns } from "@/components/email/EmailAuditSection";
import { EmailRenderSection, type EmailRenderFns } from "@/components/email/EmailRenderSection";
import type { EmailDetail } from "@/lib/email/service";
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

/** SCR7 details panel (AC22.5, AC11.8): type, title, properties, connections, history. Read-only until Slice 8. */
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
}) {
  const [email, setEmail] = useState<{ nodeId: string; detail: EmailDetail | null } | null>(null);
  useEffect(() => {
    if (!loadEmail || node.type !== "email") return;
    let live = true;
    loadEmail(node.id)
      .then((detail) => live && setEmail({ nodeId: node.id, detail }))
      .catch(() => live && setEmail({ nodeId: node.id, detail: null }));
    return () => {
      live = false;
    };
  }, [node.id, node.type, loadEmail]);
  const emailDetail = email && email.nodeId === node.id ? email.detail : null;
  const [history, setHistory] = useState<HistoryItem[] | null>(null);
  const [editing, setEditing] = useState(false);
  const [evidence, setEvidence] = useState<NodeEvidenceView | null>(null);
  useEffect(() => {
    if (!loadEvidence || !RESEARCH_TYPES.has(node.type)) return;
    let live = true;
    loadEvidence(node.id)
      .then((e) => live && setEvidence(e))
      .catch(() => live && setEvidence({ sources: [], external: [] }));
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
    reasons?: { rule: string; reason: string }[];
    groups?: { key: string; title: string; count: number; status: string }[];
  };
  const locked =
    node.status === "running" || (runningStage !== null && node.stage === runningStage);
  const props: [string, string][] = [
    [c.inspector.type, typeNames[node.type] ?? node.type],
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

  return (
    <aside
      aria-label={v.typeLabel}
      className="absolute top-0 right-0 bottom-0 z-20 flex w-[384px] flex-col gap-5 overflow-y-auto border-l border-(color:--side-panel-border) bg-(--side-panel-surface) p-6 shadow-(--side-panel-shadow-float)"
    >
      <div className="flex items-center justify-between">
        <span className="rounded-xs bg-(--side-panel-canvas) px-1.5 py-px text-caption font-medium">
          {refs.get(node.id) ? <span className="font-semibold">{refs.get(node.id)} · </span> : null}
          {v.typeLabel}
        </span>
        <button
          type="button"
          aria-label={c.inspector.close}
          onClick={onClose}
          className="grid size-8 place-items-center rounded-sm text-(color:--side-panel-muted) hover:bg-(--side-panel-subtle) hover:text-(color:--side-panel-ink)"
        >
          <XIcon aria-hidden="true" className="size-4" />
        </button>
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
      {!editing && (node.data as { body?: string }).body ? (
        <p className="text-body whitespace-pre-wrap">{(node.data as { body?: string }).body}</p>
      ) : null}
      {!editing && onSave ? (
        node.type === "email" ? null : node.type === "objective" ? (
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
        ) : (
          <div>
            <Button
              size="sm"
              variant="secondary"
              disabledReason={
                locked
                  ? c.lockedWhileRunning(stageNames[runningStage ?? node.stage] ?? node.stage)
                  : undefined
              }
              onClick={() => setEditing(true)}
            >
              {c.edit.edit}
            </Button>
          </div>
        )
      ) : null}
      {locked ? (
        <p
          role="status"
          className="rounded-sm bg-(--side-panel-subtle) p-3 text-small text-(color:--side-panel-muted)"
        >
          {c.lockedWhileRunning(stageNames[runningStage ?? node.stage] ?? node.stage)}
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
      {(node.type === "opportunity" || node.type === "theme") && node.confidence ? (
        <p className="grid justify-items-start gap-1 rounded-sm bg-(--side-panel-subtle) px-3 py-2 text-small">
          <StrengthTag
            level={node.confidence as Level}
            of={node.type === "theme" ? "strength" : "confidence"}
          />
          <span className="text-(color:--side-panel-muted)">
            {c.labels.confidenceReason[
              (node.data as { confidenceReason?: string }).confidenceReason ?? ""
            ] ?? ""}
          </span>
        </p>
      ) : null}
      {node.type === "finding" ? (
        <p className="text-small text-(color:--side-panel-muted)">{v.status}</p>
      ) : null}
      {evidence?.sources.length ? (
        <details open className="grid gap-2">
          <summary className="cursor-pointer text-small font-medium">{c.inspector.sources}</summary>
          <ul className="mt-2 grid gap-1.5 text-small">
            {evidence.sources.map((s) => (
              <li key={s.id} className="flex gap-2">
                <span className="font-mono text-[11px] text-(color:--side-panel-muted)">
                  {s.handle}
                </span>
                {s.url ? (
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="hover:underline"
                  >
                    {s.title}
                  </a>
                ) : (
                  <span>{s.title}</span>
                )}
              </li>
            ))}
          </ul>
        </details>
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
      <PropertyList items={props} />
      {node.type === "email" && emailDetail ? <EmailPartsSection detail={emailDetail} /> : null}
      {node.type === "email" && emailDetail && emailRender && loadEmailPreview ? (
        <EmailRenderSection
          emailId={emailDetail.id}
          parts={emailDetail.parts}
          imagesInitial={emailDetail.imagesLoaded}
          fns={emailRender}
          loadPreview={() => loadEmailPreview(node.id)}
        />
      ) : null}
      {node.type === "email" && emailDetail && emailAudit ? (
        <EmailAuditSection emailId={emailDetail.id} fns={emailAudit} />
      ) : null}
      {onTrace ? (
        <div className="grid gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="justify-self-start"
            onClick={() => onTrace(!tracePath)}
          >
            {tracePath ? c.trace.clear : c.trace.button}
          </Button>
          {tracePath ? (
            <section aria-label={c.trace.title} className="grid gap-2">
              <h3 className="text-small font-medium">{c.trace.title}</h3>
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
        </div>
      ) : null}
      {onConnect && onDisconnect ? (
        <ConnectionsSection
          node={node}
          nodes={nodes}
          edges={edges}
          disabled={locked}
          onConnect={onConnect}
          onDisconnect={onDisconnect}
          onSelect={onSelect}
        />
      ) : linked.length ? (
        <details open className="grid gap-2">
          <summary className="cursor-pointer text-small font-medium">
            {c.inspector.connected}
          </summary>
          <ul className="mt-2 grid gap-1">
            {linked.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => onSelect(n.id)}
                  className="w-full truncate rounded-sm px-2 py-1 text-left text-small hover:bg-(--side-panel-subtle)"
                >
                  {cardView(n, running).title}
                </button>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <details className="grid gap-2">
        <summary className="cursor-pointer text-small font-medium">{c.inspector.history}</summary>
        <ul className="mt-2 grid gap-1.5 text-small text-(color:--side-panel-muted)">
          {(history ?? []).map((h, i) => (
            <li key={i}>
              {c.inspector.historyNames[h.change] ?? h.change} · {h.at}
              {h.by ? ` · ${h.by}` : ""}
            </li>
          ))}
        </ul>
      </details>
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
    </aside>
  );
}
