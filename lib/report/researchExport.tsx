import "server-only";
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { canvasCopy } from "@/components/canvas/copy";
import { reportCopy, researchCopy as c } from "@/components/report/copy";
import { citationDetails } from "./markdown";
import type { ResearchFinding, ResearchReport } from "./research";

const cites = (nums: number[]) =>
  nums.length ? nums.map((n) => ` [${n}]`).join("") : ` (${reportCopy.aiInference})`;
const findingLine = (f: ResearchFinding) =>
  `${f.ref ? `${f.ref} ` : ""}${f.text}${cites(f.citations)}${f.kind ? ` · ${canvasCopy.evidenceKind[f.kind]}` : ""}${f.stance === "contradicts" ? ` · ${c.disagrees}` : ""}`;

/** P1.7 Markdown export (AC34.4, AC15.4): the same sections and citations as the page. */
export function researchToMarkdown(r: ResearchReport): string {
  const out: string[] = [`# ${c.title}: ${r.project.name}`];
  if (r.hasStale) out.push(`> ${reportCopy.hasStale}`);
  out.push(c.intro, c.summary(r.summary));
  out.push(`## ${c.sections.objectives}`);
  for (const o of r.objectives) out.push(`- **${o.label}:** ${o.text}`);
  out.push(`## ${c.sections.questions}`);
  for (const q of r.questions) {
    out.push(`### ${c.questionLabel(q.n)}: ${q.question}`);
    out.push(
      `_${c.status[q.status]}_${q.findings.length ? ` · ${c.agreement(q.sources, q.agree, q.disagree)}` : ""}`,
    );
    out.push(q.answer || c.answerNone);
    for (const f of q.findings) out.push(`- ${findingLine(f)}`);
    if (q.unknown) out.push(`**${c.unknown}:** ${q.unknown}`);
  }
  if (r.otherFindings.length) {
    out.push(`## ${c.sections.other}`, c.otherHint);
    for (const f of r.otherFindings) out.push(`- ${findingLine(f)}`);
  }
  out.push(`## ${c.sections.themes}`);
  for (const t of r.themes)
    out.push(
      `- **${t.title}**${t.strength ? ` · ${t.strength} strength` : ""} · ${c.findingsCount(t.findings.length)}${t.summary ? `: ${t.summary}` : ""}`,
    );
  out.push(`## ${c.sections.gaps}`);
  if (!r.gaps.total) out.push(reportCopy.gapsNone);
  for (const g of [...r.gaps.discovery, ...r.gaps.generative])
    out.push(`- ${g.question} _(${reportCopy.gapKind[g.kind]} · ${g.method})_`);
  out.push(`## ${c.sections.references}`);
  for (const ref of r.citations)
    out.push(
      `${ref.n}. ${ref.title}${ref.url ? ` <${ref.url}>` : ""} · ${reportCopy.sourceKinds[ref.type] ?? ref.type}${citationDetails(ref) ? ` · ${citationDetails(ref)}` : ""}`,
    );
  return `${out.join("\n\n")}\n`;
}

const s = StyleSheet.create({
  page: { padding: 48, fontSize: 10.5, lineHeight: 1.5, color: "#1d1b17", fontFamily: "Helvetica" },
  h1: { fontSize: 20, fontFamily: "Helvetica-Bold", marginBottom: 6 },
  h2: { fontSize: 14, fontFamily: "Helvetica-Bold", marginTop: 18, marginBottom: 6 },
  h3: { fontSize: 11.5, fontFamily: "Helvetica-Bold", marginTop: 10, marginBottom: 3 },
  p: { marginBottom: 4 },
  li: { marginLeft: 10, marginBottom: 2 },
  muted: { color: "#6b655a" },
});

function ResearchPdf({ r }: { r: ResearchReport }) {
  return (
    <Document title={`${c.title}: ${r.project.name}`}>
      <Page size="A4" style={s.page}>
        <Text style={s.h1}>{`${c.title}: ${r.project.name}`}</Text>
        {r.hasStale ? <Text style={[s.p, s.muted]}>{reportCopy.hasStale}</Text> : null}
        <Text style={s.p}>{c.intro}</Text>
        <Text style={s.p}>{c.summary(r.summary)}</Text>
        <Text style={s.h2}>{c.sections.objectives}</Text>
        {r.objectives.map((o) => (
          <Text key={o.id} style={s.li}>{`${o.label}: ${o.text}`}</Text>
        ))}
        <Text style={s.h2}>{c.sections.questions}</Text>
        {r.questions.map((q) => (
          <View key={q.n} wrap>
            <Text style={s.h3}>{`${c.questionLabel(q.n)}: ${q.question}`}</Text>
            <Text style={[s.p, s.muted]}>
              {`${c.status[q.status]}${q.findings.length ? ` · ${c.agreement(q.sources, q.agree, q.disagree)}` : ""}`}
            </Text>
            <Text style={s.p}>{q.answer || c.answerNone}</Text>
            {q.findings.map((f) => (
              <Text key={f.id} style={s.li}>{`• ${findingLine(f)}`}</Text>
            ))}
            {q.unknown ? <Text style={s.p}>{`${c.unknown}: ${q.unknown}`}</Text> : null}
          </View>
        ))}
        {r.otherFindings.length ? <Text style={s.h2}>{c.sections.other}</Text> : null}
        {r.otherFindings.map((f) => (
          <Text key={f.id} style={s.li}>{`• ${findingLine(f)}`}</Text>
        ))}
        <Text style={s.h2}>{c.sections.themes}</Text>
        {r.themes.map((t) => (
          <Text key={t.id} style={s.li}>
            {`• ${t.title}${t.strength ? ` · ${t.strength} strength` : ""}${t.summary ? `: ${t.summary}` : ""}`}
          </Text>
        ))}
        <Text style={s.h2}>{c.sections.gaps}</Text>
        {!r.gaps.total ? <Text style={s.p}>{reportCopy.gapsNone}</Text> : null}
        {[...r.gaps.discovery, ...r.gaps.generative].map((g) => (
          <Text
            key={g.id}
            style={s.li}
          >{`• ${g.question} (${reportCopy.gapKind[g.kind]} · ${g.method})`}</Text>
        ))}
        <Text style={s.h2}>{c.sections.references}</Text>
        {r.citations.map((ref) => (
          <Text key={ref.id} style={s.li}>
            {`${ref.n}. ${ref.title} · ${reportCopy.sourceKinds[ref.type] ?? ref.type}${citationDetails(ref) ? ` · ${citationDetails(ref)}` : ""}`}
          </Text>
        ))}
      </Page>
    </Document>
  );
}

export async function researchToPdf(r: ResearchReport): Promise<Buffer> {
  return renderToBuffer(<ResearchPdf r={r} />);
}
