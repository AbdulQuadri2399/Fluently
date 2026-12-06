"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { InlineAlert } from "@/components/ui/inline-alert";
import type { ActionResult } from "@/lib/actions/result";
import type { ResearchQuestions } from "@/lib/research/questions";
import { questionsCopy as c } from "./copy";
import { QuestionsEditor, questionsProblem } from "./QuestionsEditor";

export type QuestionsFns = {
  list: (projectId: string) => Promise<ActionResult<ResearchQuestions>>;
  save: (input: {
    projectId: string;
    questions: string[];
    origin: "ai" | "human";
  }) => Promise<ActionResult>;
  write: (projectId: string) => Promise<ActionResult<string[]>>;
  setReview: (on: boolean) => Promise<ActionResult>;
};

/** Loads the saved questions, or has the AI write them when there are none (AC32.1). */
export function useQuestions(projectId: string, fns: QuestionsFns, active: boolean) {
  const [info, setInfo] = useState<ResearchQuestions | null>(null);
  const [list, setList] = useState<string[]>([]);
  const [written, setWritten] = useState<string[] | null>(null);
  const [writing, setWriting] = useState(false);
  const [writeFailed, setWriteFailed] = useState(false);

  const write = async () => {
    setWriting(true);
    setWriteFailed(false);
    const res = await fns.write(projectId);
    setWriting(false);
    if (res.ok) {
      setList(res.data);
      setWritten(res.data);
    } else setWriteFailed(true);
  };

  useEffect(() => {
    if (!active) return;
    let gone = false;
    void fns.list(projectId).then((res) => {
      if (gone || !res.ok) return;
      setInfo(res.data);
      setList(res.data.questions);
      if (!res.data.questions.length) void write();
    });
    return () => {
      gone = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once each time it opens
  }, [active, projectId]);

  // Untouched AI questions stay marked as the AI's; any edit makes them the member's.
  const origin: "ai" | "human" =
    written && JSON.stringify(written) === JSON.stringify(list) ? "ai" : "human";
  return { info, list, setList, writing, writeFailed, write, origin };
}

/**
 * P1.8 (AC32.1 to AC32.3): before research runs, the member sees the questions written from the
 * objectives (or their own), edits them, sees a rough cost, and starts. The tick-box is remembered.
 */
export function QuestionsDialog({
  projectId,
  fns,
  open,
  onOpenChange,
  onStart,
}: {
  projectId: string;
  fns: QuestionsFns;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStart: () => Promise<void>;
}) {
  const q = useQuestions(projectId, fns, open);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const problem = questionsProblem(q.list);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="grid max-w-[640px] gap-4">
        <DialogTitle className="text-panel font-semibold tracking-tight">{c.title}</DialogTitle>
        <DialogDescription className="text-small text-muted">{c.help}</DialogDescription>
        {q.info?.researchRan ? <InlineAlert tone="warning">{c.staleNote}</InlineAlert> : null}
        {q.writing ? (
          <p role="status" className="text-small text-muted">
            {c.writing}
          </p>
        ) : (
          <QuestionsEditor value={q.list} onChange={q.setList} disabled={busy} />
        )}
        {q.writeFailed ? (
          <InlineAlert tone="warning">
            {c.writeFailed}{" "}
            <button type="button" className="underline" onClick={() => void q.write()}>
              {c.writeAgain}
            </button>
          </InlineAlert>
        ) : null}
        <label className="flex min-h-6 items-center gap-2 text-small">
          <Checkbox
            checked={q.info?.review ?? true}
            onCheckedChange={(v) => void fns.setReview(v === true)}
          />
          {c.review}
        </label>
        {q.info?.roughCost ? (
          <p className="text-small text-muted">{c.cost(q.info.roughCost)}</p>
        ) : null}
        {failed ? <InlineAlert>{c.failed}</InlineAlert> : null}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            {c.cancel}
          </Button>
          <Button
            type="button"
            loading={busy}
            loadingLabel={c.starting}
            disabledReason={q.writing ? c.writing : (problem ?? undefined)}
            onClick={async () => {
              setBusy(true);
              setFailed(false);
              const res = await fns.save({
                projectId,
                questions: q.list.map((x) => x.trim()).filter(Boolean),
                origin: q.origin,
              });
              if (!res.ok) {
                setBusy(false);
                setFailed(true);
                return;
              }
              await onStart();
              setBusy(false);
              onOpenChange(false);
            }}
          >
            {c.start}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
