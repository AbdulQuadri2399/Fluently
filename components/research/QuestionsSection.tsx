"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { InlineAlert } from "@/components/ui/inline-alert";
import { questionsCopy as c } from "./copy";
import { useQuestions, type QuestionsFns } from "./QuestionsDialog";
import { QuestionsEditor, questionsProblem } from "./QuestionsEditor";

/**
 * P1.8 (AC32.1, AC32.4): the research questions on the Brief, once the objectives are approved, so
 * they can be changed between runs. Saving after research has run marks it out of date.
 */
export function QuestionsSection({ projectId, fns }: { projectId: string; fns: QuestionsFns }) {
  const q = useQuestions(projectId, fns, true);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<"saved" | "stale" | "failed" | null>(null);
  const problem = questionsProblem(q.list);
  return (
    <section aria-labelledby="research-questions" className="grid gap-3">
      <h2 id="research-questions" className="text-panel font-semibold tracking-tight">
        {c.title}
      </h2>
      <p className="text-small text-muted">{c.help}</p>
      {q.info?.researchRan ? <InlineAlert tone="warning">{c.staleNote}</InlineAlert> : null}
      {q.writing ? (
        <p role="status" className="text-small text-muted">
          {c.writing}
        </p>
      ) : (
        <QuestionsEditor value={q.list} onChange={q.setList} disabled={busy} idPrefix="brief-rq" />
      )}
      {q.writeFailed ? <InlineAlert tone="warning">{c.writeFailed}</InlineAlert> : null}
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          loading={busy}
          loadingLabel={c.saving}
          disabledReason={problem ?? undefined}
          onClick={async () => {
            setBusy(true);
            setNote(null);
            const res = await fns.save({
              projectId,
              questions: q.list.map((x) => x.trim()).filter(Boolean),
              origin: q.origin,
            });
            setBusy(false);
            setNote(!res.ok ? "failed" : q.info?.researchRan ? "stale" : "saved");
          }}
        >
          {c.save}
        </Button>
        {note === "saved" ? (
          <p role="status" className="text-small text-muted">
            {c.saved}
          </p>
        ) : null}
        {note === "stale" ? (
          <p role="status" className="text-small text-muted">
            {c.savedStale}
          </p>
        ) : null}
      </div>
      {note === "failed" ? <InlineAlert>{c.failed}</InlineAlert> : null}
    </section>
  );
}
