"use client";

import { useEffect, useState } from "react";
import { PanelFold } from "@/components/canvas/Panel";
import { StrengthTag } from "@/components/canvas/StrengthTag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/actions/result";
import type { AuditFinding, EmailAuditView } from "@/lib/audit/service";
import type { PhoneCheck } from "@/lib/email/phoneChecks";
import { emailCopy as c } from "./copy";

export type EmailAuditFns = {
  load: (emailId: string) => Promise<EmailAuditView | null>;
  start: (emailId: string) => Promise<ActionResult<{ started: true }>>;
};

const PART_ORDER = ["subject", "preheader", "hero", "body", "ctas", "footer"] as const;
const POLL_MS = 2000;

/** The quick audit's state for one email: load, keep checking while it runs, start it. */
export function useEmailAudit(emailId: string, fns: EmailAuditFns) {
  const [loaded, setLoaded] = useState<{ emailId: string; view: EmailAuditView | null } | null>(
    null,
  );
  const [starting, setStarting] = useState(false);
  const [failedToStart, setFailedToStart] = useState(false);
  const view = loaded?.emailId === emailId ? loaded.view : undefined;
  const running = view?.status === "running";

  useEffect(() => {
    let live = true;
    const load = () =>
      fns
        .load(emailId)
        .then((v) => live && setLoaded({ emailId, view: v }))
        .catch(() => live && setLoaded({ emailId, view: null }));
    void load();
    // Keep checking while the audit runs in the background.
    const timer = running ? setInterval(() => void load(), POLL_MS) : undefined;
    return () => {
      live = false;
      if (timer) clearInterval(timer);
    };
    // `fns` is the same set of actions on every render; only the email and the running state matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emailId, running]);

  async function start() {
    setStarting(true);
    setFailedToStart(false);
    const res = await fns.start(emailId).catch(() => null);
    if (!res?.ok) {
      setStarting(false);
      setFailedToStart(true);
      return;
    }
    const v = await fns.load(emailId).catch(() => null);
    setLoaded({ emailId, view: v });
    setStarting(false);
  }

  return { view, running, busy: starting || running, failedToStart, start };
}

export type EmailAudit = ReturnType<typeof useEmailAudit>;

/** DS33: what kind of finding this is, so toolkit judgements and measurements aren't confused. */
function KindTag({
  kind,
  principle,
}: {
  kind: "toolkit" | "technical" | "outside";
  principle?: string;
}) {
  return (
    <span
      data-testid="finding-kind"
      className="rounded-full bg-(--findings-list-chip-bg) px-2 text-caption font-medium text-(color:--findings-list-muted)"
    >
      {kind === "toolkit"
        ? c.overview.toolkit(principle ?? "")
        : kind === "technical"
          ? c.overview.technical
          : c.overview.outside}
    </span>
  );
}

function Finding({ f }: { f: AuditFinding }) {
  const proofLabel =
    f.proofKind === "quote"
      ? c.audit.proofQuote
      : f.proofKind === "image"
        ? c.audit.proofImage
        : c.audit.proofMeasured;
  return (
    <li
      className="grid gap-1.5 rounded-(--findings-list-radius) border border-(color:--findings-list-border) p-2.5"
      data-testid="audit-finding"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {f.outsideToolkit || !f.principleName ? (
          <KindTag kind="outside" />
        ) : (
          <KindTag kind="toolkit" principle={f.principleName} />
        )}
        <Badge>{c.audit.parts[f.part]}</Badge>
        {f.strength ? <StrengthTag level={f.strength} of="strength" /> : null}
      </div>
      {f.extra ? (
        <p className="text-caption text-(color:--findings-list-muted)">{c.audit.extraMarker}</p>
      ) : null}
      <p className="text-caption text-(color:--findings-list-muted)">
        {proofLabel}:{" "}
        <span className="text-(color:--findings-list-fg)">
          {f.proofKind === "quote" ? `“${f.proofText}”` : f.proofText}
        </span>
      </p>
      <p className="text-caption">{f.explanation}</p>
    </li>
  );
}

function Check({ check }: { check: PhoneCheck }) {
  return (
    <li
      className="grid gap-1.5 rounded-(--findings-list-radius) border border-(color:--findings-list-border) p-2.5"
      data-testid="technical-check"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <KindTag kind="technical" />
      </div>
      <p className="text-caption">{check.text}</p>
    </li>
  );
}

const byPart = (a: AuditFinding, b: AuditFinding) =>
  PART_ORDER.indexOf(a.part) - PART_ORDER.indexOf(b.part);

/**
 * The Overview of an email's panel (AC31.6–AC31.8, DS33): run the quick audit, then one list of
 * what needs attention and folds for what works. Toolkit findings, technical checks (measured
 * from the phone view) and problems outside the toolkit each carry a tag. A measured problem the
 * audit restates without a toolkit principle is left out: the technical check already says it.
 */
export function EmailAuditSection({
  audit,
  checks,
}: {
  audit: EmailAudit;
  /** The phone view's technical checks; `null` until it's prepared. */
  checks: PhoneCheck[] | null;
}) {
  const { view, running, busy } = audit;
  const done = view?.status === "done" ? view : null;
  const findings = (done?.findings ?? []).filter(
    (f) => !(f.outsideToolkit && f.proofKind === "measured"),
  );
  const friction = findings.filter((f) => f.verdict === "friction").sort(byPart);
  const working = findings.filter((f) => f.verdict === "working").sort(byPart);
  const failing = (checks ?? []).filter((k) => !k.ok);
  const passing = (checks ?? []).filter((k) => k.ok);
  const attention = friction.length + failing.length;

  return (
    <div className="grid gap-5">
      <section aria-label={c.audit.title} className="grid gap-2">
        <p
          data-testid="audit-preview"
          className="text-caption font-medium text-(color:--findings-list-muted)"
        >
          {c.audit.preview}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            loading={busy}
            loadingLabel={c.audit.running}
            onClick={() => void audit.start()}
          >
            {view && view.status !== "running" ? c.audit.again : c.audit.run}
          </Button>
          {done ? (
            <span className="text-caption text-(color:--findings-list-muted)">
              {c.audit.summary(friction.length, working.length)}
            </span>
          ) : null}
        </div>
        {running ? (
          <p role="status" className="text-caption text-(color:--findings-list-muted)">
            {c.audit.running}
          </p>
        ) : null}
        {audit.failedToStart || view?.status === "failed" ? (
          <p role="alert" className="text-caption text-(color:--findings-list-error)">
            {view?.errorCode === "no_toolkit" ? c.audit.noToolkit : c.audit.failed}
          </p>
        ) : null}
        {view === null ? (
          <p className="text-caption text-(color:--findings-list-muted)">{c.audit.notRun}</p>
        ) : null}
        <p className="text-caption text-(color:--findings-list-muted)">{c.overview.kindsHelp}</p>
      </section>

      <PanelFold id="attention" title={c.overview.needsAttention} count={attention} defaultOpen>
        {attention ? (
          <ul className="grid gap-1.5">
            {friction.map((f) => (
              <Finding key={f.id} f={f} />
            ))}
            {failing.map((k) => (
              <Check key={k.key} check={k} />
            ))}
          </ul>
        ) : (
          <p className="text-caption text-(color:--findings-list-muted)">{c.overview.nothing}</p>
        )}
      </PanelFold>

      {working.length ? (
        <PanelFold id="working" title={c.overview.workingWell} count={working.length}>
          <ul className="grid gap-1.5">
            {working.map((f) => (
              <Finding key={f.id} f={f} />
            ))}
          </ul>
        </PanelFold>
      ) : null}

      {passing.length ? (
        <PanelFold id="checks-passed" title={c.overview.checksPassed} count={passing.length}>
          <ul className="grid gap-1 text-caption">
            {passing.map((k) => (
              <li key={k.key} data-testid="technical-check-passed">
                {k.text}
              </li>
            ))}
          </ul>
        </PanelFold>
      ) : null}

      {done ? (
        <PanelFold id="principles" title={c.audit.usedPrinciples(done.shortlist.length)}>
          <ul className="grid gap-0.5 text-caption text-(color:--findings-list-muted)">
            {done.shortlist.map((p) => (
              <li key={p.key}>
                {p.name}
                {p.extra ? ` · ${c.audit.extraMarker}` : ""}
              </li>
            ))}
          </ul>
        </PanelFold>
      ) : null}

      {done?.droppedCount ? (
        <p className="text-caption text-(color:--findings-list-muted)">
          {c.audit.dropped(done.droppedCount)}
        </p>
      ) : null}
      {done && !done.usedImage ? (
        <p className="text-caption text-(color:--findings-list-muted)">{c.audit.noImage}</p>
      ) : null}
    </div>
  );
}
