import Link from "next/link";
import type { ReactNode } from "react";
import { StrengthTag } from "@/components/canvas/StrengthTag";
import { Badge } from "@/components/ui/badge";
import type { Citation, Report, ReportGap } from "@/lib/report/model";
import { ReferenceList } from "./ReferenceList";
import { CitationMarker } from "./CitationMarker";
import { reportCopy as c } from "./copy";

const date = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Source numbers after a sentence (AC15.2): ink-blue superscripts with a preview (CitationMarker). */
export function Cites({ nums, citations }: { nums: number[]; citations: Citation[] }) {
  if (!nums.length)
    return (
      <Badge kind="type" className="ml-1 align-middle">
        {c.aiInference}
      </Badge>
    );
  const byN = new Map(citations.map((r) => [r.n, r]));
  return (
    <span className="ml-0.5 whitespace-nowrap">
      {nums.map((n) => {
        const r = byN.get(n);
        return (
          <CitationMarker
            key={n}
            n={n}
            title={r?.title ?? c.sourceLabel(n)}
            detail={r ? details(r) : undefined}
            label={r ? `${c.sourceLabel(n)}: ${r.title}` : c.sourceLabel(n)}
          />
        );
      })}
    </span>
  );
}

export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-4 border-t border-(color:--report-layout-border) pt-8"
    >
      <h2 id={id} className="font-reading text-reading-h2 font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Stale({ show }: { show: boolean }) {
  return show ? (
    <Badge kind="status" tone="warn" className="ml-2 align-middle">
      {c.outOfDate}
    </Badge>
  ) : null;
}

export function GapList({ kind, gaps }: { kind: "discovery" | "generative"; gaps: ReportGap[] }) {
  if (!gaps.length) return null;
  return (
    <div className="grid gap-2">
      <h3 className="font-sans text-[17px] leading-[26px] font-semibold">
        {c.gapKind[kind]}{" "}
        <span className="font-normal text-(color:--report-layout-muted)">
          · {c.gapKindHint[kind]}
        </span>
      </h3>
      <ul className="grid gap-2">
        {gaps.map((g) => (
          <li
            key={g.id}
            className="grid gap-0.5 rounded-sm bg-(--report-layout-subtle) px-3 py-2 text-small"
          >
            <span className="font-medium">{g.question}</span>
            <span className="text-(color:--report-layout-muted)">
              {g.method}
              {g.opportunity ? ` · ${c.affects(g.opportunity)}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function details(r: Citation) {
  if (r.type === "paper")
    return [r.authors.slice(0, 3).join(", "), r.year, r.doi ? `DOI ${r.doi}` : null]
      .filter(Boolean)
      .join(" · ");
  if (r.type === "upload") return c.uploadedFile;
  if (r.type === "toolkit") return r.handle;
  try {
    return r.url ? new URL(r.url).hostname.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
}

/** SCR9 citation check (AC12.8): every citation with its stored record and a link. */
export function CitationCheck({ report, backHref }: { report: Report; backHref: string }) {
  return (
    <div className="grid gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="font-reading text-page font-medium tracking-[-0.02em]">{c.citationCheck}</h1>
        <Link
          href={backHref}
          className="text-small text-(color:--report-layout-muted) underline-offset-2 hover:underline"
        >
          {c.backToReport}
        </Link>
      </div>
      <p className="text-body text-(color:--report-layout-muted)">{c.citationCheckHint}</p>
      <table className="w-full border-collapse text-small">
        <thead>
          <tr className="border-b border-(color:--report-layout-border) text-left text-(color:--report-layout-muted)">
            <th scope="col" className="py-2 pr-3 font-medium">
              {c.citationCols.n}
            </th>
            <th scope="col" className="py-2 pr-3 font-medium">
              {c.citationCols.source}
            </th>
            <th scope="col" className="py-2 pr-3 font-medium">
              {c.citationCols.kind}
            </th>
            <th scope="col" className="py-2 pr-3 font-medium">
              {c.citationCols.details}
            </th>
            <th scope="col" className="py-2 font-medium">
              {c.citationCols.retrieved}
            </th>
          </tr>
        </thead>
        <tbody>
          {report.citations.map((r) => (
            <tr key={r.id} className="border-b border-(color:--report-layout-border) align-top">
              <td className="py-2 pr-3 font-mono text-(color:--report-layout-muted)">{r.n}</td>
              <td className="py-2 pr-3">
                {r.url ? (
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline-offset-2 hover:underline"
                  >
                    {r.title}
                  </a>
                ) : (
                  r.title
                )}
              </td>
              <td className="py-2 pr-3 text-(color:--report-layout-muted)">
                {c.sourceKinds[r.type] ?? r.type}
              </td>
              <td className="py-2 pr-3 text-(color:--report-layout-muted)">{details(r)}</td>
              <td className="py-2 whitespace-nowrap text-(color:--report-layout-muted)">
                {date(r.retrievedAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** SCR9 Audit Report (AC15.1, AC15.2, AC12.12, AC13.5): a 680 px reading column. */
export function ReportView({
  report,
  canvasHref,
  citationsHref,
  actions,
}: {
  report: Report;
  canvasHref: string;
  citationsHref: string;
  actions?: ReactNode;
}) {
  const s = report.summary;
  return (
    <article className="grid gap-8">
      <header className="grid gap-3">
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-reading text-page font-medium tracking-[-0.02em]">{c.title}</h1>
          <div className="flex items-center gap-2">
            <Link
              href={citationsHref}
              className="text-small text-(color:--report-layout-muted) underline-offset-2 hover:underline"
            >
              {c.citationCheck}
            </Link>
            {actions}
          </div>
        </div>
        <p className="text-small text-(color:--report-layout-muted)">
          {report.project.name}
          {report.toolkitVersion ? ` · ${c.toolkit(report.toolkitVersion)}` : ""}
        </p>
        {report.hasStale ? (
          <p
            role="status"
            className="flex items-center justify-between gap-3 rounded-sm bg-(--report-layout-warn-bg) px-3 py-2 text-small text-(color:--report-layout-warn)"
          >
            {c.hasStale}
            <Link href={canvasHref} className="font-medium underline underline-offset-2">
              {c.goToCanvas}
            </Link>
          </p>
        ) : null}
      </header>

      <Section id="r-summary" title={c.sections.summary}>
        <p className="font-reading text-reading">
          {c.summaryText({
            sources: s.sources,
            kinds: s.kinds,
            findings: s.findings,
            themes: s.themes,
            opportunities: s.opportunities,
            high: s.byConfidence.High,
            med: s.byConfidence.Med,
            low: s.byConfidence.Low,
          })}
        </p>
      </Section>

      <Section id="r-objectives" title={c.sections.objectives}>
        <dl className="grid gap-3">
          {report.objectives.map((o) => (
            <div key={o.id} className="grid gap-0.5">
              <dt className="text-small text-(color:--report-layout-muted)">
                {o.label}
                {o.lowSpecificity ? (
                  <Badge kind="status" tone="warn" className="ml-2">
                    {c.lowSpecificity}
                  </Badge>
                ) : null}
              </dt>
              <dd className="font-reading text-reading">{o.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="r-sources" title={c.sections.sources}>
        <ul className="grid gap-1 font-reading text-reading">
          {report.sourceGroups.map((g) => (
            <li
              key={g.type}
              className="flex justify-between border-b border-(color:--report-layout-border) py-1.5"
            >
              <span>{c.sourceKinds[g.type] ?? g.type}</span>
              <span className="font-mono text-(color:--report-layout-muted)">{g.count}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="r-themes" title={c.sections.themes}>
        <div className="grid gap-6">
          {report.themes.map((t) => (
            <div key={t.id} className="grid gap-2">
              <h3 className="font-sans text-[17px] leading-[26px] font-semibold">
                {t.title}
                {t.strength ? (
                  <StrengthTag level={t.strength} of="strength" className="ml-2 align-middle" />
                ) : null}
                <Stale show={t.stale} />
              </h3>
              {t.summary ? (
                <p className="font-reading text-reading text-(color:--report-layout-muted)">
                  {t.summary}
                </p>
              ) : null}
              <ul className="grid list-disc gap-1 pl-5 font-reading text-reading">
                {t.findings.map((f) => (
                  <li key={f.id}>
                    {f.text}
                    <Cites nums={f.citations} citations={report.citations} />
                    {f.qualitative && f.qualitative === f.citations.length ? (
                      <span className="ml-1 text-caption text-(color:--report-layout-muted)">
                        {c.qualitative(f.qualitative)}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="r-opportunities" title={c.sections.opportunities}>
        <div className="grid gap-6">
          {report.opportunities.map((o) => (
            <div key={o.id} className="grid gap-2">
              <h3 className="font-sans text-[17px] leading-[26px] font-semibold">
                {o.title}
                {o.confidence ? (
                  <StrengthTag level={o.confidence} of="confidence" className="ml-2 align-middle" />
                ) : null}
                <Stale show={o.stale} />
              </h3>
              <p className="font-reading text-reading">
                {o.summary}
                <Cites nums={o.citations} citations={report.citations} />
              </p>
              {o.reason ? (
                <p className="text-small text-(color:--report-layout-muted)">
                  {c.confidenceReason[o.reason] ?? ""}
                </p>
              ) : null}
              <dl className="grid gap-1 text-small">
                {o.themes.length ? (
                  <div className="flex gap-2">
                    <dt className="text-(color:--report-layout-muted)">{c.builtFrom}</dt>
                    <dd>{o.themes.join(", ")}</dd>
                  </div>
                ) : null}
                {o.principles.length ? (
                  <div className="flex gap-2">
                    <dt className="text-(color:--report-layout-muted)">{c.principles}</dt>
                    <dd className="font-mono">{o.principles.join(", ")}</dd>
                  </div>
                ) : null}
              </dl>
            </div>
          ))}
        </div>
      </Section>

      <Section id="r-gaps" title={c.sections.gaps}>
        <p className="font-reading text-reading">
          {report.gaps.total
            ? c.gapsSummary(
                report.gaps.total,
                report.gaps.discovery.length,
                report.gaps.generative.length,
              )
            : c.gapsNone}
        </p>
        <GapList kind="discovery" gaps={report.gaps.discovery} />
        <GapList kind="generative" gaps={report.gaps.generative} />
      </Section>

      <Section id="r-ethics" title={c.sections.ethics}>
        <EthicsSummary ethics={report.ethics} />
      </Section>

      <Section id="r-references" title={c.sections.references}>
        <ReferenceList
          items={report.citations.map((r) => ({
            id: r.id,
            n: r.n,
            title: r.title,
            url: r.url,
            kind: c.sourceKinds[r.type] ?? r.type,
            detail: details(r) || undefined,
          }))}
        />
      </Section>
    </article>
  );
}

/** SCR9 not yet (AC15.1): nothing to report until research finishes. */
export function ReportNotYet({ canvasHref }: { canvasHref: string }) {
  return (
    <div className="grid justify-items-start gap-3">
      <p className="font-reading text-reading text-(color:--report-layout-muted)">{c.notYet}</p>
      <Link href={canvasHref} className="text-small font-medium underline underline-offset-2">
        {c.goToCanvas}
      </Link>
    </div>
  );
}

/** The ethics check's outcome, shared by both reports. */
export function EthicsSummary({ ethics }: { ethics: Report["ethics"] }) {
  return (
    <>
      {!ethics || ethics.status === "failed" ? (
        <p className="font-reading text-reading text-(color:--report-layout-muted)">
          {c.ethicsNotRun}
        </p>
      ) : ethics.status === "ok" ? (
        <p className="font-reading text-reading">{c.ethicsPassed}</p>
      ) : (
        <div className="grid gap-2">
          <p className="font-reading text-reading font-medium">{c.ethicsFlagged}</p>
          <ul className="grid list-disc gap-1 pl-5 font-reading text-reading">
            {ethics.reasons.map((r) => (
              <li key={r.rule}>
                <span className="font-medium">{r.rule}:</span> {r.reason}
              </li>
            ))}
          </ul>
          {ethics.overrides.map((o) => (
            <p key={o.at} className="text-small text-(color:--report-layout-muted)">
              {c.override(o.by, date(o.at), o.reason)}
            </p>
          ))}
        </div>
      )}
    </>
  );
}
