import type { ReactNode } from "react";
import { StrengthTag } from "@/components/canvas/StrengthTag";
import { emailCopy } from "@/components/email/copy";
import { Badge } from "@/components/ui/badge";
import type { AuditIssue, AuditReport } from "@/lib/report/audit";
import { BuildAudit } from "./BuildAudit";
import { auditCopy as c } from "./copy";
import { EthicsSummary, Section } from "./ReportView";

const a = emailCopy.audit;
const PROOF = { quote: a.proofQuote, image: a.proofImage, measured: a.proofMeasured } as const;

/** One issue with both lenses (AC34.2): what the toolkit says and what the research says. */
function Issue({ issue }: { issue: AuditIssue }) {
  const parts = a.parts as Record<string, string>;
  return (
    <li data-testid="audit-issue" data-verdict={issue.verdict} className="grid gap-2">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-muted">
        <Badge kind="status" tone={issue.verdict === "friction" ? "warn" : "ok"}>
          {issue.verdict === "friction" ? a.friction : a.working}
        </Badge>
        <span>
          {issue.emailSubject} · {parts[issue.part] ?? issue.part}
        </span>
        {issue.objective ? <span>· {c.objective[issue.objective]}</span> : null}
      </p>
      <p className="font-reading text-reading">{issue.explanation}</p>
      <p className="text-small text-muted">
        {PROOF[issue.proofKind]}: “{issue.proofText}”
      </p>
      {issue.proofKind === "measured" ? null : (
        <dl className="grid gap-2 rounded-sm border border-line p-3 text-small sm:grid-cols-[88px_1fr]">
          <dt className="font-semibold">{c.lens.toolkit}</dt>
          <dd data-testid="lens-toolkit" className="flex flex-wrap items-center gap-2">
            {issue.toolkit ? (
              <>
                <span>{issue.toolkit.name}</span>
                {issue.toolkit.strength ? (
                  <StrengthTag level={issue.toolkit.strength} of="strength" />
                ) : null}
                {issue.toolkit.extra ? <span className="text-muted">({c.extra})</span> : null}
              </>
            ) : (
              <span className="text-muted">{a.outsideTitle}</span>
            )}
          </dd>
          <dt className="font-semibold">{c.lens.research}</dt>
          <dd data-testid="lens-research" data-stance={issue.research?.stance ?? "none"}>
            {issue.research ? (
              <span className="grid gap-0.5">
                <span className="flex flex-wrap items-center gap-2">
                  <Badge kind="status" tone={issue.research.stance === "agrees" ? "ok" : "warn"}>
                    {c.research[issue.research.stance]}
                  </Badge>
                  <span>
                    {issue.research.ref ? (
                      <span className="mr-1 font-semibold">{issue.research.ref}</span>
                    ) : null}
                    {issue.research.text}
                  </span>
                </span>
                {issue.research.note ? (
                  <span className="text-muted">{issue.research.note}</span>
                ) : null}
              </span>
            ) : (
              <span className="text-muted">{c.research.none}</span>
            )}
          </dd>
        </dl>
      )}
    </li>
  );
}

function Issues({ items }: { items: AuditIssue[] }) {
  return (
    <ul className="grid gap-6">
      {items.map((i) => (
        <Issue key={i.id} issue={i} />
      ))}
    </ul>
  );
}

/**
 * P1.9 Audit report (AC34.2, AC34.5): each email judged against both objectives; every issue with
 * the toolkit lens and the research lens, grouped under the research themes; measured facts and
 * problems outside the toolkit apart; the Neurons placeholder (AC33.4). A 680 px reading column,
 * like the Research report.
 */
export function AuditReportView({ report, actions }: { report: AuditReport; actions?: ReactNode }) {
  const building = report.state === "building";
  const done = report.emails.filter((e) => e.status === "done" || e.status === "failed").length;
  const failed = report.emails.filter((e) => e.status === "failed");
  return (
    <article className="grid gap-8">
      <header className="grid gap-3">
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-reading text-page font-medium tracking-[-0.02em]">{c.title}</h1>
          {report.state === "built" ? actions : null}
        </div>
        <p className="text-small text-muted">{report.project.name}</p>
        <p className="font-reading text-reading">{c.intro}</p>
        {building ? (
          <p role="status" className="text-small text-muted">
            {c.building(done, report.emails.length)}
          </p>
        ) : null}
        {report.state === "notBuilt" ? (
          <div className="grid justify-items-start gap-3">
            <p className="text-small text-muted">{c.buildHelp}</p>
            <BuildAudit projectId={report.project.id} building={false} />
          </div>
        ) : null}
        {building ? <BuildAudit projectId={report.project.id} building /> : null}
        {report.state === "built" ? (
          <>
            <p className="font-reading text-reading">
              {c.summary(report.summary)}.{" "}
              {c.verdicts(report.summary.friction, report.summary.working)}.
            </p>
            {report.outOfDate ? (
              <div
                role="status"
                className="grid justify-items-start gap-2 rounded-sm bg-warn-bg px-3 py-2 text-small text-warn"
              >
                {c.outOfDate}
                <BuildAudit
                  projectId={report.project.id}
                  building={false}
                  label={c.rebuild}
                  variant="secondary"
                />
              </div>
            ) : null}
          </>
        ) : null}
        {!building && failed.length ? (
          <div role="alert" className="grid justify-items-start gap-2 text-small text-bad">
            {failed.map((e) => (
              <span key={e.id}>{c.failedEmail(e.subject)}</span>
            ))}
            {report.state === "built" && !report.outOfDate ? (
              <BuildAudit
                projectId={report.project.id}
                building={false}
                label={c.retry}
                variant="secondary"
              />
            ) : null}
          </div>
        ) : null}
      </header>

      <Section id="ar-objectives" title={c.sections.objectives}>
        <dl className="grid gap-3">
          {report.objectives.map((o) => (
            <div key={o.id} className="grid gap-0.5">
              <dt className="text-small text-muted">{o.label}</dt>
              <dd className="font-reading text-reading">{o.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {report.state === "built" ? (
        <>
          <Section id="ar-themes" title={c.sections.byTheme}>
            <div className="grid gap-10">
              {report.themes.map((t) => (
                <div key={t.id} data-testid="audit-theme" className="grid gap-4">
                  <h3 className="font-sans text-[17px] leading-[26px] font-semibold">
                    {t.ref ? <span className="mr-2 text-(color:--type-theme)">{t.ref}</span> : null}
                    {t.title}
                  </h3>
                  <Issues items={t.issues} />
                </div>
              ))}
              {report.unthemed.length ? (
                <div className="grid gap-4">
                  <h3 className="font-sans text-[17px] leading-[26px] font-semibold">
                    {c.sections.unthemed}
                  </h3>
                  <p className="text-small text-muted">{c.unthemedHint}</p>
                  <Issues items={report.unthemed} />
                </div>
              ) : null}
            </div>
          </Section>
          {report.measured.length ? (
            <Section id="ar-measured" title={c.sections.measured}>
              <p className="text-small text-muted">{c.measuredHint}</p>
              <Issues items={report.measured} />
            </Section>
          ) : null}
          {report.outsideToolkit.length ? (
            <Section id="ar-outside" title={c.sections.outside}>
              <p className="text-small text-muted">{c.outsideHint}</p>
              <Issues items={report.outsideToolkit} />
            </Section>
          ) : null}
          <Section id="ar-neurons" title={c.sections.neurons}>
            <p className="text-small text-muted">{c.neurons}</p>
          </Section>
        </>
      ) : null}

      <Section id="ar-ethics" title={c.sections.ethics}>
        <EthicsSummary ethics={report.ethics} />
      </Section>
    </article>
  );
}
