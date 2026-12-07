// Which emails' full audits are out of date (P1.9 D53, P1.10 AC31.9). Pure, so the Audit report
// page and the rebuild share one rule: a rebuild audits only these emails, so an email added late
// is analysed alone while the others keep their audits.

type Audit = {
  email_id: string;
  depth: string;
  status: string;
  finished_at: string | null;
  updated_at: string;
  research_run_id?: string | null;
};

const after = (t: string | null | undefined, than: string | null | undefined) =>
  Boolean(t && than && Date.parse(t) > Date.parse(than));

/**
 * An email needs (re)auditing when it has no finished full audit, the email or its quick audit
 * changed after the full audit finished, the research run it used is no longer the latest, or a
 * research finding or theme was changed after it (`updated_at`; the stale flag is ignored, as
 * adding an email marks the themes stale, AC31.9).
 */
export function emailsNeedingAudit(input: {
  emails: { id: string; updated_at: string }[];
  audits: Audit[];
  latestRunId: string | null;
  /** Research findings and themes (not friction findings), with when they last changed. */
  researchNodes: { updated_at: string }[];
}): Set<string> {
  const full = new Map(input.audits.filter((a) => a.depth === "full").map((a) => [a.email_id, a]));
  const quick = new Map(
    input.audits.filter((a) => a.depth === "quick").map((a) => [a.email_id, a]),
  );
  const need = new Set<string>();
  for (const e of input.emails) {
    const a = full.get(e.id);
    if (!a || a.status !== "done") {
      need.add(e.id);
      continue;
    }
    const at = a.finished_at ?? a.updated_at;
    if (
      (a.research_run_id ?? null) !== input.latestRunId ||
      after(e.updated_at, at) ||
      after(quick.get(e.id)?.finished_at, at) ||
      input.researchNodes.some((n) => after(n.updated_at, at))
    )
      need.add(e.id);
  }
  return need;
}
