import "server-only";
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { emailCopy } from "@/components/email/copy";
import { auditCopy as c, reportCopy } from "@/components/report/copy";
import type { AuditIssue, AuditReport } from "./audit";

const a = emailCopy.audit;
const PROOF = { quote: a.proofQuote, image: a.proofImage, measured: a.proofMeasured } as const;
const partName = (p: string) => (a.parts as Record<string, string>)[p] ?? p;

/** One issue as plain lines, shared by Markdown and PDF (AC34.2: both lenses on every issue). */
function issueLines(i: AuditIssue): { head: string; body: string[] } {
  const head = `${i.verdict === "friction" ? a.friction : a.working} · ${i.emailSubject} · ${partName(i.part)}${i.objective ? ` · ${c.objective[i.objective]}` : ""}`;
  const body = [i.explanation, `${PROOF[i.proofKind]}: “${i.proofText}”`];
  if (i.proofKind !== "measured") {
    body.push(
      `${c.lens.toolkit}: ${i.toolkit ? `${i.toolkit.name}${i.toolkit.strength ? ` · ${i.toolkit.strength} strength` : ""}${i.toolkit.extra ? ` (${c.extra})` : ""}` : a.outsideTitle}`,
    );
    body.push(
      `${c.lens.research}: ${i.research ? `${c.research[i.research.stance]}: ${i.research.ref ? `${i.research.ref} ` : ""}${i.research.text}${i.research.note ? `. ${i.research.note}` : ""}` : c.research.none}`,
    );
  }
  return { head, body };
}

function groups(r: AuditReport) {
  return [
    ...r.themes.map((t) => ({
      title: `${t.ref ? `${t.ref} ` : ""}${t.title}`,
      hint: "",
      items: t.issues,
    })),
    ...(r.unthemed.length
      ? [{ title: c.sections.unthemed, hint: c.unthemedHint, items: r.unthemed }]
      : []),
  ];
}

/** P1.9 Markdown export (AC34.4, AC15.4): the same sections as the page. */
export function auditToMarkdown(r: AuditReport): string {
  const out: string[] = [`# ${c.title}: ${r.project.name}`];
  if (r.outOfDate) out.push(`> ${c.outOfDate}`);
  out.push(
    c.intro,
    `${c.summary(r.summary)}. ${c.verdicts(r.summary.friction, r.summary.working)}.`,
  );
  out.push(`## ${c.sections.objectives}`);
  for (const o of r.objectives) out.push(`- **${o.label}:** ${o.text}`);
  const list = (items: AuditIssue[]) => {
    for (const i of items) {
      const { head, body } = issueLines(i);
      out.push(`**${head}**`, ...body.map((b) => `- ${b}`));
    }
  };
  out.push(`## ${c.sections.byTheme}`);
  for (const g of groups(r)) {
    out.push(`### ${g.title}`);
    if (g.hint) out.push(g.hint);
    list(g.items);
  }
  if (r.measured.length) {
    out.push(`## ${c.sections.measured}`, c.measuredHint);
    list(r.measured);
  }
  if (r.outsideToolkit.length) {
    out.push(`## ${c.sections.outside}`, c.outsideHint);
    list(r.outsideToolkit);
  }
  out.push(`## ${c.sections.neurons}`, c.neurons);
  out.push(`## ${c.sections.ethics}`);
  out.push(
    !r.ethics || r.ethics.status === "failed"
      ? reportCopy.ethicsNotRun
      : r.ethics.status === "ok"
        ? reportCopy.ethicsPassed
        : `${reportCopy.ethicsFlagged}: ${r.ethics.reasons.map((x) => `${x.rule}: ${x.reason}`).join("; ")}`,
  );
  return `${out.join("\n\n")}\n`;
}

const s = StyleSheet.create({
  page: { padding: 48, fontSize: 10.5, lineHeight: 1.5, color: "#1d1b17", fontFamily: "Helvetica" },
  h1: { fontSize: 20, fontFamily: "Helvetica-Bold", marginBottom: 6 },
  h2: { fontSize: 14, fontFamily: "Helvetica-Bold", marginTop: 18, marginBottom: 6 },
  h3: { fontSize: 11.5, fontFamily: "Helvetica-Bold", marginTop: 10, marginBottom: 3 },
  p: { marginBottom: 4 },
  head: { fontFamily: "Helvetica-Bold", marginTop: 6, marginBottom: 2 },
  li: { marginLeft: 10, marginBottom: 2 },
  muted: { color: "#6b655a" },
});

function IssuesPdf({ items }: { items: AuditIssue[] }) {
  return (
    <>
      {items.map((i) => {
        const { head, body } = issueLines(i);
        return (
          <View key={i.id} wrap={false}>
            <Text style={s.head}>{head}</Text>
            {body.map((b, k) => (
              <Text key={k} style={s.li}>{`• ${b}`}</Text>
            ))}
          </View>
        );
      })}
    </>
  );
}

function AuditPdf({ r }: { r: AuditReport }) {
  return (
    <Document title={`${c.title}: ${r.project.name}`}>
      <Page size="A4" style={s.page}>
        <Text style={s.h1}>{`${c.title}: ${r.project.name}`}</Text>
        {r.outOfDate ? <Text style={[s.p, s.muted]}>{c.outOfDate}</Text> : null}
        <Text style={s.p}>{c.intro}</Text>
        <Text style={s.p}>
          {`${c.summary(r.summary)}. ${c.verdicts(r.summary.friction, r.summary.working)}.`}
        </Text>
        <Text style={s.h2}>{c.sections.objectives}</Text>
        {r.objectives.map((o) => (
          <Text key={o.id} style={s.li}>{`${o.label}: ${o.text}`}</Text>
        ))}
        <Text style={s.h2}>{c.sections.byTheme}</Text>
        {groups(r).map((g) => (
          <View key={g.title}>
            <Text style={s.h3}>{g.title}</Text>
            {g.hint ? <Text style={[s.p, s.muted]}>{g.hint}</Text> : null}
            <IssuesPdf items={g.items} />
          </View>
        ))}
        {r.measured.length ? <Text style={s.h2}>{c.sections.measured}</Text> : null}
        <IssuesPdf items={r.measured} />
        {r.outsideToolkit.length ? <Text style={s.h2}>{c.sections.outside}</Text> : null}
        <IssuesPdf items={r.outsideToolkit} />
        <Text style={s.h2}>{c.sections.neurons}</Text>
        <Text style={[s.p, s.muted]}>{c.neurons}</Text>
      </Page>
    </Document>
  );
}

export async function auditToPdf(r: AuditReport): Promise<Buffer> {
  return renderToBuffer(<AuditPdf r={r} />);
}
