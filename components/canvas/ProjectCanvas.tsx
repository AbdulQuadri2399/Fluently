"use client";

import { QuestionsDialog, type QuestionsFns } from "@/components/research/QuestionsDialog";
import { ListIcon, TreeStructureIcon } from "@phosphor-icons/react/dist/ssr";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useRealtimeProject } from "@/hooks/useRealtimeProject";
import type { ActionResult } from "@/lib/actions/result";
import { formatGbp } from "@/lib/ai/cost";
import type { ProjectTree } from "@/lib/canvas/load";
import type { RunActivity } from "@/lib/canvas/service";
import { LANES, laneOf, PHASE1_SOON } from "@/lib/canvas/layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ADDABLE_BY_LANE, MERGEABLE } from "@/lib/canvas/connect";
import { type Lane } from "@/lib/canvas/layout";
import { AddEmailDialog, type AddEmailFns } from "@/components/email/AddEmailDialog";
import { emailCopy } from "@/components/email/copy";
import type { EmailAuditFns } from "@/components/email/EmailAuditSection";
import type { ReplaceEmailFns } from "@/components/email/EmailPanel";
import type { EmailRenderFns } from "@/components/email/EmailRenderSection";
import type { EmailDetail, EmailPreviewData } from "@/lib/email/service";
import { ActivityPanel } from "./ActivityPanel";
import { AddCardDialog, MergeDialog } from "./AddCardDialog";
import { useCardEditing, type EditingActions } from "./useCardEditing";
import { RaiseCapDialog } from "./RaiseCapDialog";
import { AddSourceDialog, type AddSourceFns } from "./AddSourceDialog";
import { barState, CheckpointBar } from "./CheckpointBar";
import { canvasCopy as c } from "./copy";
import { Inspector, type HistoryItem, type NodeEvidenceView } from "./Inspector";
import { ListView } from "./ListView";
import { TreeCanvas } from "./TreeCanvas";

export type CanvasActions = {
  startStage: (projectId: string) => Promise<ActionResult<{ stageRunId: string }>>;
  /** P1.8: review the research questions before research runs (AC32.1 to AC32.3). */
  questions?: QuestionsFns;
  cancelStage: (projectId: string, runId: string) => Promise<ActionResult>;
  reorderNodes: (projectId: string, ids: string[]) => Promise<ActionResult>;
  getNodeHistory: (nodeId: string) => Promise<HistoryItem[]>;
  addSource?: AddSourceFns;
  moveAssets?: (
    projectId: string,
    uploadIds: string[],
    toNodeId: string | null,
  ) => Promise<ActionResult<{ nodeId: string }>>;
  getNodeEvidence?: (nodeId: string) => Promise<NodeEvidenceView>;
  approveResearch?: (
    projectId: string,
    selection: string[],
  ) => Promise<ActionResult<{ checkpointId: string }>>;
  sendBackResearch?: (
    projectId: string,
    feedback: string,
    replaceHuman: boolean,
  ) => Promise<ActionResult<{ stageRunId: string }>>;
  /** P1.10: phase 1 redraws themes from the findings instead of redoing research. */
  redrawThemes?: (
    projectId: string,
  ) => Promise<ActionResult<{ themes: number; findings: number; linked: number }>>;
  retryResearch?: (
    projectId: string,
    runId: string,
    synthesisOnly: boolean,
  ) => Promise<ActionResult<{ stageRunId: string }>>;
  updateNode: (
    projectId: string,
    input: { nodeId: string; title: string; body: string | null; version: number },
  ) => Promise<ActionResult<{ version: number }>>;
  getRunActivity?: (runId: string) => Promise<RunActivity>;
  getTrace?: (nodeId: string) => Promise<ActionResult<string[]>>;
  addEmail?: AddEmailFns;
  replaceEmail?: ReplaceEmailFns;
  removeEmail?: (emailId: string) => Promise<ActionResult>;
  getEmail?: (nodeId: string) => Promise<EmailDetail | null>;
  getEmailPreview?: (by: { nodeId: string }) => Promise<EmailPreviewData | null>;
  emailRender?: EmailRenderFns;
  emailAudit?: EmailAuditFns;
  addNode?: EditingActions["addNode"];
  deleteNode?: EditingActions["deleteNode"];
  restoreNode?: EditingActions["restoreNode"];
  mergeNodes?: EditingActions["mergeNodes"];
  connectNodes?: EditingActions["connectNodes"];
  disconnectEdge?: EditingActions["disconnectEdge"];
  confirmOverCap?: (
    projectId: string,
    runId: string,
  ) => Promise<ActionResult<{ stageRunId: string }>>;
  raiseProjectCap?: (
    projectId: string,
    capGbp: number,
  ) => Promise<ActionResult<{ resumedRunId: string | null }>>;
};

export type Budget = { spentGbp: number; capGbp: number };

/** SCR5 project canvas: tree or list, details panel (?node=), decision bar, live updates. */
export function ProjectCanvas({
  tree,
  actions,
  budget = { spentGbp: 0, capGbp: 10 },
}: {
  tree: ProjectTree;
  actions: CanvasActions;
  budget?: Budget;
}) {
  const [questionsOpen, setQuestionsOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [addLane, setAddLane] = useState<Lane | null>(null);
  const [addingEmail, setAddingEmail] = useState(false);
  const [multi, setMulti] = useState<Set<string>>(() => new Set());
  const [merging, setMerging] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [raising, setRaising] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const selectedId = params.get("node");
  const view = params.get("view") === "list" ? "list" : "canvas";
  const run = tree.latestRun;
  const active = Boolean(run && (run.status === "queued" || run.status === "running"));
  useRealtimeProject(tree.project.id, active);

  const setParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      const qs = next.toString();
      // Only the address changes; Next keeps useSearchParams in step without a server round trip.
      window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
    },
    [params, pathname],
  );
  const setParam = useCallback(
    (key: string, value: string | null) => setParams({ [key]: value }),
    [setParams],
  );
  // Choosing another card, or none, ends trace mode (AC23.3).
  const selectCard = useCallback(
    (id: string | null) => setParams({ node: id, trace: null }),
    [setParams],
  );

  // Trace mode (AC23.1, AC23.3, MI5): the card ids on the path back to the objectives.
  const traceId = params.get("trace");
  const [trace, setTrace] = useState<{ id: string; ids: string[] } | null>(null);
  const getTrace = actions.getTrace;
  useEffect(() => {
    if (!traceId || !getTrace) return;
    let live = true;
    void getTrace(traceId).then((res) => {
      if (!live) return;
      if (res.ok) setTrace({ id: traceId, ids: res.data });
      else {
        toast.error(c.trace.failed);
        setParams({ trace: null });
      }
    });
    return () => {
      live = false;
    };
    // The tree changing under a trace (new lines, deleted cards) re-reads the path.
  }, [traceId, getTrace, tree.edges.length, tree.nodes.length, setParams]);
  // Esc ends trace mode wherever focus is (AC23.3).
  useEffect(() => {
    if (!traceId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setParams({ trace: null });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [traceId, setParams]);
  const tracing = Boolean(traceId && trace?.id === traceId);
  const tracePath = useMemo(() => (tracing && trace ? new Set(trace.ids) : null), [tracing, trace]);
  // Listed from the traced card back to the objectives (AC23.1): later lanes first.
  const traceNodes = useMemo(() => {
    if (!tracePath) return null;
    return tree.nodes
      .filter((n) => tracePath.has(n.id))
      .sort(
        (a, b) =>
          LANES.indexOf(laneOf(b.type)) - LANES.indexOf(laneOf(a.type)) ||
          a.sortOrder - b.sortOrder,
      );
  }, [tracePath, tree.nodes]);

  const editing = useCardEditing(tree, actions);
  const toggleMulti = useCallback(
    (id: string) =>
      setMulti((cur) => {
        const next = new Set(cur);
        // The card already open counts as the first one chosen. Read from the address, which
        // changes the instant a card is clicked, so a quick Shift-click can't see an older card.
        const open = new URLSearchParams(window.location.search).get("node");
        if (cur.size === 0 && open && open !== id) next.add(open);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    [],
  );
  const multiNodes = tree.nodes.filter((n) => multi.has(n.id));
  const multiType =
    multiNodes.length > 0 && multiNodes.every((n) => n.type === multiNodes[0]!.type);
  const canMerge = multiNodes.length >= 2 && multiType && MERGEABLE.has(multiNodes[0]!.type);
  // AC33.4: phase 1 (email projects) stops at the reports and themes; opportunity and gap cards
  // stay stored (the Research report uses the gaps) but the later lanes say "Coming soon".
  const phase1 = tree.project.channel === "email";
  const shown = useMemo(() => {
    if (!phase1) return { nodes: tree.nodes, edges: tree.edges };
    const nodes = tree.nodes.filter((n) => !PHASE1_SOON.includes(laneOf(n.type)));
    const ids = new Set(nodes.map((n) => n.id));
    return { nodes, edges: tree.edges.filter((e) => ids.has(e.from) && ids.has(e.to)) };
  }, [phase1, tree.nodes, tree.edges]);
  const staleNodes = shown.nodes.filter((n) => n.stale);
  const staleCount = staleNodes.length;
  // P1.10: in phase 1, out-of-date themes alone are redrawn from the findings (no new search).
  const redrawOnly =
    phase1 && Boolean(actions.redrawThemes) && staleNodes.every((n) => n.type === "theme");
  const [redrawing, setRedrawing] = useState(false);

  const selected = tree.nodes.find((n) => n.id === selectedId) ?? null;
  const [adding, setAdding] = useState(false);
  const opportunities = tree.nodes
    .filter((n) => n.type === "opportunity")
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((o) => ({
      id: o.id,
      title: o.title,
      confidence: (o.confidence as "High" | "Med" | "Low" | null) ?? null,
      themes: tree.edges.filter(
        (e) => e.to === o.id && tree.nodes.find((n) => n.id === e.from)?.type === "theme",
      ).length,
      principles: ((o.data as { principles?: string[] }).principles ?? []).slice(0, 3),
    }));
  const ethicsRunning = Boolean(run && run.stage === "ethics" && active);
  const state = barState({
    intakeApproved: tree.intakeApproved,
    currentStage: tree.project.currentStage,
    nodes: tree.nodes,
    latestRun: run,
    hasToolkit: tree.hasToolkit,
    isAdmin: tree.isAdmin,
    phase1,
  });

  return (
    <div className="relative h-full min-h-[560px]">
      {/* Top-right controls: the update button sits beside the view switch, so it never covers the
          first lane's cards (it used to float top-left over them). */}
      <div
        className={`absolute top-[52px] z-20 flex items-center gap-2 ${selected ? "right-[400px]" : "right-4"}`}
      >
        {staleCount > 0 && actions.sendBackResearch && !active && state.kind !== "intakeFirst" ? (
          <Button
            size="sm"
            variant="secondary"
            className="shadow-elev-1"
            onClick={() => setRegenerating(true)}
          >
            {c.editing.staleRegenerate(staleCount)}
          </Button>
        ) : null}
        <SegmentedControl
          className="shadow-elev-1"
          label={c.viewLabel}
          value={view === "list" ? "list" : "canvas"}
          onChange={(v) => setParam("view", v === "list" ? "list" : null)}
          options={[
            {
              value: "canvas",
              label: c.canvasView,
              icon: <TreeStructureIcon aria-hidden="true" />,
            },
            { value: "list", label: c.listView, icon: <ListIcon aria-hidden="true" /> },
          ]}
        />
      </div>
      {view === "list" ? (
        <div className="h-full overflow-y-auto pt-12 pb-32">
          <ListView
            nodes={shown.nodes}
            running={ethicsRunning}
            selectedId={selectedId}
            onSelect={(id) => selectCard(id)}
          />
        </div>
      ) : (
        <TreeCanvas
          nodes={shown.nodes}
          edges={shown.edges}
          comingSoon={phase1 ? PHASE1_SOON : undefined}
          running={ethicsRunning}
          selectedId={selectedId}
          onSelect={(id) => selectCard(id)}
          onAddCard={(lane) => {
            if (lane === "objectives" && tree.project.channel === "email" && actions.addEmail)
              setAddingEmail(true);
            else if (!editing.onAdd || !ADDABLE_BY_LANE[lane]) toast(c.editing.addLater);
            else setAddLane(lane);
          }}
          multiIds={multi}
          onToggleMulti={toggleMulti}
          onConnectNodes={editing.onConnect}
          onConnectRefused={() => editing.fail("cant_connect")}
          loadEmailPreview={
            actions.getEmailPreview ? (nodeId) => actions.getEmailPreview!({ nodeId }) : undefined
          }
          onAddSource={actions.addSource ? () => setAdding(true) : undefined}
          reportHref={`/projects/${tree.project.id}/report`}
          researchHref={`/projects/${tree.project.id}/research`}
          auditSummary={tree.audit}
          onMoveAssets={
            actions.moveAssets
              ? (ids, to) =>
                  void actions.moveAssets!(tree.project.id, ids, to).then((res) => {
                    if (!res.ok) toast.error(c.edit.saveFailed);
                    router.refresh();
                  })
              : undefined
          }
          runningRunId={active ? (run?.id ?? null) : null}
          tracePath={tracePath}
          onReorder={(_, ids) =>
            void actions.reorderNodes(tree.project.id, ids).then(() => router.refresh())
          }
        />
      )}
      {selected ? (
        <Inspector
          node={selected}
          nodes={tree.nodes}
          edges={tree.edges}
          running={ethicsRunning}
          runningStage={active ? (run?.stage ?? null) : null}
          loadHistory={actions.getNodeHistory}
          loadEvidence={actions.getNodeEvidence}
          onClose={() => selectCard(null)}
          onSelect={(id) => selectCard(id)}
          projectId={tree.project.id}
          onSave={async (input) => {
            const res = await actions.updateNode(tree.project.id, input);
            if (res.ok) router.refresh();
            return res;
          }}
          onSeeLatest={() => router.refresh()}
          onTrace={
            actions.getTrace ? (on) => setParams({ trace: on ? selected.id : null }) : undefined
          }
          tracePath={tracing && selected.id === traceId ? traceNodes : null}
          onDelete={editing.onDelete}
          onConnect={editing.onConnect}
          onDisconnect={editing.onDisconnect}
          loadEmail={actions.getEmail}
          emailRender={actions.emailRender}
          emailAudit={actions.emailAudit}
          replaceEmail={actions.replaceEmail}
          loadEmailPreview={
            actions.getEmailPreview ? (nodeId) => actions.getEmailPreview!({ nodeId }) : undefined
          }
          onRemoveEmail={
            actions.removeEmail
              ? async (emailId) => {
                  const res = await actions.removeEmail!(emailId);
                  if (!res.ok) {
                    toast.error(emailCopy.failed);
                    return false;
                  }
                  toast(emailCopy.removed);
                  selectCard(null);
                  router.refresh();
                  return true;
                }
              : undefined
          }
        />
      ) : null}
      {actions.addEmail ? (
        <AddEmailDialog
          open={addingEmail}
          onOpenChange={setAddingEmail}
          fns={actions.addEmail}
          onAdded={() => {
            const researched = tree.nodes.some((n) =>
              ["finding", "theme", "opportunity"].includes(n.type),
            );
            toast(researched ? emailCopy.addedLate : emailCopy.added);
            router.refresh();
          }}
        />
      ) : null}
      {multi.size > 0 ? (
        <div
          role="status"
          className="absolute top-[52px] left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-md border border-line bg-surface px-3 py-1.5 text-small shadow-elev-1"
        >
          <span>{c.editing.selectedCount(multi.size)}</span>
          {!canMerge && multi.size >= 2 && !multiType ? (
            <span className="text-muted">{c.editing.mergeSameType}</span>
          ) : null}
          <Button
            size="sm"
            variant="secondary"
            disabledReason={canMerge || !editing.onMerge ? undefined : c.editing.mergeSameType}
            onClick={() => setMerging(true)}
          >
            {c.editing.merge}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setMulti(new Set())}>
            {c.editing.clearSelection}
          </Button>
        </div>
      ) : null}

      {addLane && editing.onAdd ? (
        <AddCardDialog
          types={ADDABLE_BY_LANE[addLane]!}
          nodes={tree.nodes}
          onClose={() => setAddLane(null)}
          onAdd={editing.onAdd}
        />
      ) : null}
      {merging && editing.onMerge ? (
        <MergeDialog
          nodes={multiNodes}
          onClose={() => setMerging(false)}
          onMerge={async (title) => {
            const res = await editing.onMerge!([...multi], title);
            if (res.ok) setMulti(new Set());
            return res;
          }}
        />
      ) : null}
      <Dialog open={regenerating} onOpenChange={setRegenerating}>
        <DialogContent className="grid gap-4">
          <DialogTitle className="text-panel font-semibold tracking-tight">
            {redrawOnly ? c.editing.redrawTitle : c.editing.staleTitle}
          </DialogTitle>
          <DialogDescription className="text-body text-muted">
            {redrawOnly ? c.editing.redrawBody : c.editing.staleBody}
          </DialogDescription>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRegenerating(false)}>
              {c.edit.cancel}
            </Button>
            <Button
              loading={redrawing}
              onClick={async () => {
                if (redrawOnly) {
                  setRedrawing(true);
                  const res = await actions.redrawThemes!(tree.project.id);
                  setRedrawing(false);
                  setRegenerating(false);
                  if (res.ok) toast(c.editing.redrawDone);
                  else toast.error(c.editing.redrawFailed);
                  router.refresh();
                  return;
                }
                const res = await actions.sendBackResearch!(
                  tree.project.id,
                  c.editing.staleFeedback,
                  false,
                );
                setRegenerating(false);
                if (!res.ok) toast.error(c.editing.saveFailed);
                router.refresh();
              }}
            >
              {redrawOnly ? c.editing.redrawConfirm : c.editing.staleConfirm}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      {actions.addSource ? (
        <AddSourceDialog
          open={adding}
          onOpenChange={setAdding}
          fns={actions.addSource}
          onAdded={() => {
            toast(c.addSource.added);
            router.refresh();
          }}
        />
      ) : null}
      {actions.questions ? (
        <QuestionsDialog
          projectId={tree.project.id}
          fns={actions.questions}
          open={questionsOpen}
          onOpenChange={setQuestionsOpen}
          onStart={async () => {
            await actions.startStage(tree.project.id);
            router.refresh();
          }}
        />
      ) : null}
      <CheckpointBar
        projectId={tree.project.id}
        state={state}
        onStart={async () => {
          // AC32.2: members who review questions first see them before research starts.
          if (actions.questions) {
            const q = await actions.questions.list(tree.project.id);
            if (q.ok && q.data.review) {
              setQuestionsOpen(true);
              return;
            }
          }
          await actions.startStage(tree.project.id);
          router.refresh();
        }}
        onCancel={async (runId) => {
          await actions.cancelStage(tree.project.id, runId);
          router.refresh();
        }}
        opportunities={opportunities}
        hasFindings={tree.nodes.some((n) => n.type === "finding")}
        onApprove={
          actions.approveResearch
            ? async (selection) => {
                const res = await actions.approveResearch!(tree.project.id, selection);
                router.refresh();
                return res.ok;
              }
            : undefined
        }
        onSendBack={
          actions.sendBackResearch
            ? async (feedback, replace) => {
                const res = await actions.sendBackResearch!(tree.project.id, feedback, replace);
                router.refresh();
                return res.ok;
              }
            : undefined
        }
        onRetry={
          actions.retryResearch
            ? async (runId, synthesisOnly) => {
                await actions.retryResearch!(tree.project.id, runId, synthesisOnly);
                router.refresh();
              }
            : undefined
        }
        onOpenActivity={actions.getRunActivity ? () => setActivityOpen(true) : undefined}
        capLabel={formatGbp(budget.capGbp)}
        onContinueOverCap={
          actions.confirmOverCap
            ? async (runId) => {
                const res = await actions.confirmOverCap!(tree.project.id, runId);
                if (!res.ok) toast.error(c.edit.saveFailed);
                router.refresh();
              }
            : undefined
        }
        onRaiseCap={actions.raiseProjectCap ? () => setRaising(true) : undefined}
      />
      {actions.getRunActivity && run && run.stage === "research" ? (
        <ActivityPanel
          open={activityOpen}
          onOpenChange={setActivityOpen}
          runId={run.id}
          active={active}
          load={actions.getRunActivity}
        />
      ) : null}
      {actions.raiseProjectCap ? (
        <RaiseCapDialog
          open={raising}
          onOpenChange={setRaising}
          spentGbp={budget.spentGbp}
          capGbp={budget.capGbp}
          onSave={async (cap) => {
            const res = await actions.raiseProjectCap!(tree.project.id, cap);
            router.refresh();
            return res.ok;
          }}
        />
      ) : null}
    </div>
  );
}
