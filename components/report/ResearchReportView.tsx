import Link from "next/link";
import type { ReactNode } from "react";
import { EvidenceKind } from "@/components/canvas/EvidenceKind";
import { StrengthTag } from "@/components/canvas/StrengthTag";
import { canvasCopy } from "@/components/canvas/copy";
import { Badge } from "@/components/ui/badge";
import type { ResearchFinding, ResearchReport } from "@/lib/report/research";
import { reportCopy, researchCopy as c } from "./copy";
import { ReferenceList } from "./ReferenceList";
import { Cites, GapList, Section, Stale, details } from "./ReportView";

const STATUS_TONE = { answered: "ok", partly: "warn", none: "bad" } as const;

function Finding({ f, citations }: { f: ResearchFinding; citations: ResearchReport["citations"] }) {
  return (
    <li className="grid gap-1">
      <p className="font-reading text-reading">
        {f.ref ? (
          <span className="mr-1.5 align-[1px] text-caption font-semibold text-(color:--type-finding)">
            {f.ref}
          </span>
        ) : null}
        {f.text}
        <Cites nums={f.citations} citations={citations} />
      </p>
      <p className="flex flex-wrap items-center gap-1.5">
        {f.kind ? <EvidenceKind kind={f.kind} label={canvasCopy.evidenceKind[f.kind]} /> : null}
        {f.stance === "contradicts" ? (
          <Badge kind="status" tone="warn">
            {c.disagrees}
          </Badge>
        ) : null}
      </p>
    </li>
  );
}

/**
 * P1.7 Research report (AC34.1): the objectives, then one section per research question with its
 * answer, status (set by code, AC32.5), findings and what's still unknown; then themes as patterns
 * in the evidence, evidence gaps and references. A 680 px reading column, like the Audit report.
 */
export function ResearchReportView({
  report,
  canvasHref,
  actions,
}: {
  report: ResearchReport;
  canvasHref: string;
  actions?: ReactNode;
}) {
  return (
    <article className="grid gap-8">
      <header className="grid gap-3">
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-reading text-page font-medium tracking-[-0.02em]">{c.title}</h1>
          {actions}
        </div>
        <p className="text-small text-muted">{report.project.name}</p>
        <p className="font-reading text-reading">{c.intro}</p>
        <p className="font-reading text-reading">{c.summary(report.summary)}</p>
        {report.hasStale ? (
          <p
            role="status"
            className="flex items-center justify-between gap-3 rounded-sm bg-warn-bg px-3 py-2 text-small text-warn"
          >
            {reportCopy.hasStale}
            <Link href={canvasHref} className="font-medium underline underline-offset-2">
              {reportCopy.goToCanvas}
            </Link>
          </p>
        ) : null}
      </header>

      <Section id="rr-objectives" title={c.sections.objectives}>
        <dl className="grid gap-3">
          {report.objectives.map((o) => (
            <div key={o.id} className="grid gap-0.5">
              <dt className="text-small text-muted">{o.label}</dt>
              <dd className="font-reading text-reading">{o.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="rr-questions" title={c.sections.questions}>
        <ol className="grid gap-8">
          {report.questions.map((q) => (
            <li
              key={q.n}
              data-testid="research-question"
              data-status={q.status}
              className="grid gap-3"
            >
              <div className="grid gap-1.5">
                <p className="text-caption font-medium tracking-[0.05em] text-muted uppercase">
                  {c.questionLabel(q.n)}
                </p>
                <h3 className="font-reading text-reading-h2 font-semibold">{q.question}</h3>
                <p className="flex flex-wrap items-center gap-2">
                  <Badge kind="status" tone={STATUS_TONE[q.status]}>
                    {c.status[q.status]}
                  </Badge>
                  {q.findings.length ? (
                    <span className="text-small text-muted">
                      {c.agreement(q.sources, q.agree, q.disagree)}
                    </span>
                  ) : null}
                </p>
              </div>
              <p className="font-reading text-reading">{q.answer || c.answerNone}</p>
              {q.findings.length ? (
                <ul className="grid gap-3 border-l-2 border-line pl-4">
                  {q.findings.map((f) => (
                    <Finding key={f.id} f={f} citations={report.citations} />
                  ))}
                </ul>
              ) : null}
              {q.unknown ? (
                <p className="text-small">
                  <span className="font-semibold">{c.unknown}: </span>
                  <span className="text-muted">{q.unknown}</span>
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </Section>

      {report.otherFindings.length ? (
        <Section id="rr-other" title={c.sections.other}>
          <p className="text-small text-muted">{c.otherHint}</p>
          <ul className="grid gap-3">
            {report.otherFindings.map((f) => (
              <Finding key={f.id} f={f} citations={report.citations} />
            ))}
          </ul>
        </Section>
      ) : null}

      <Section id="rr-themes" title={c.sections.themes}>
        <ul className="grid gap-5">
          {report.themes.map((t) => (
            <li key={t.id} className="grid gap-1.5">
              <h3 className="font-sans text-[17px] leading-[26px] font-semibold">
                {t.title}
                <Stale show={t.stale} />
              </h3>
              <p className="flex flex-wrap items-center gap-2">
                {t.strength ? <StrengthTag level={t.strength} of="strength" /> : null}
                <span className="text-small text-muted">{c.findingsCount(t.findings.length)}</span>
              </p>
              {t.summary ? <p className="font-reading text-reading">{t.summary}</p> : null}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="rr-gaps" title={c.sections.gaps}>
        {report.gaps.total ? (
          <>
            <GapList kind="discovery" gaps={report.gaps.discovery} />
            <GapList kind="generative" gaps={report.gaps.generative} />
          </>
        ) : (
          <p className="font-reading text-reading">{reportCopy.gapsNone}</p>
        )}
      </Section>

      <Section id="rr-references" title={c.sections.references}>
        <ReferenceList
          items={report.citations.map((r) => ({
            id: r.id,
            n: r.n,
            title: r.title,
            url: r.url,
            kind: reportCopy.sourceKinds[r.type] ?? r.type,
            detail: details(r) || undefined,
          }))}
        />
      </Section>
    </article>
  );
}
