import type { SupabaseClient } from "@supabase/supabase-js";
import { cardRefs } from "@/lib/canvas/refs";
import type { EvidenceKind } from "@/lib/research/evidenceKind";
import type { Database } from "@/lib/supabase/database.types";
import { getReport, type Citation, type Report, type ReportTheme } from "./model";

type Client = SupabaseClient<Database>;

export type QuestionStatus = "answered" | "partly" | "none";

export type ResearchFinding = {
  id: string;
  /** The card's reference number, e.g. "F3" (DS30). */
  ref: string | null;
  text: string;
  citations: number[];
  aiInference: boolean;
  kind: EvidenceKind | null;
  stance: "supports" | "contradicts" | "neutral";
  sources: number;
};

export type ResearchQuestionSection = {
  n: number;
  question: string;
  status: QuestionStatus;
  answer: string;
  unknown: string;
  findings: ResearchFinding[];
  /** Distinct sources behind the findings, and how many findings agree or disagree. */
  sources: number;
  agree: number;
  disagree: number;
};

export type ResearchReport = {
  ready: boolean;
  project: Report["project"];
  hasStale: boolean;
  objectives: Report["objectives"];
  sourceGroups: Report["sourceGroups"];
  summary: {
    questions: number;
    answered: number;
    findings: number;
    sources: number;
    kinds: number;
  };
  questions: ResearchQuestionSection[];
  /** Research findings no question claimed. */
  otherFindings: ResearchFinding[];
  themes: ReportTheme[];
  gaps: Report["gaps"];
  citations: Citation[];
};

/**
 * AC32.5 status, set by code: no finding with a stored source → none; at least two distinct
 * sources and nothing contradicting → answered; otherwise partly.
 */
export function questionStatus(findings: ResearchFinding[]): QuestionStatus {
  const sourced = findings.filter((f) => f.citations.length);
  if (!sourced.length) return "none";
  const sources = new Set(sourced.flatMap((f) => f.citations)).size;
  return sources >= 2 && !findings.some((f) => f.stance === "contradicts") ? "answered" : "partly";
}

/**
 * P1.7 getResearchReport (AC34.1): what all the evidence says, organised by the research questions
 * the objectives produced. Built fresh on every open from the latest finished research run and the
 * tree (RLS applies). Says nothing about the emails: friction findings are left out.
 */
export async function getResearchReport(
  client: Client,
  projectId: string,
): Promise<ResearchReport | null> {
  const base = await getReport(client, projectId);
  if (!base) return null;
  const [{ data: run }, { data: nodes }] = await Promise.all([
    client
      .from("stage_runs")
      .select("questions, answers")
      .eq("project_id", projectId)
      .eq("stage", "research")
      .in("status", ["succeeded", "partial"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    client
      .from("nodes")
      .select("id, type, title, data, stale, sort_order, created_at")
      .eq("project_id", projectId)
      .eq("type", "finding")
      .is("deleted_at", null)
      .order("sort_order"),
  ]);

  // Citation numbers follow reading order: question by question, then the rest.
  const byHandle = new Map(base.citations.map((c) => [c.handle, c]));
  const citations: Citation[] = [];
  const numberOf = new Map<string, number>();
  const cite = (handle: string) => {
    const c = byHandle.get(handle);
    if (!c) return null;
    if (!numberOf.has(c.id)) {
      numberOf.set(c.id, citations.length + 1);
      citations.push({ ...c, n: citations.length + 1 });
    }
    return numberOf.get(c.id)!;
  };

  const refs = cardRefs(
    (nodes ?? []).map((n) => ({
      id: n.id,
      type: n.type,
      sortOrder: n.sort_order,
      createdAt: n.created_at,
      data: n.data,
    })),
  );
  const research = (nodes ?? []).filter(
    (n) => (n.data as { origin?: string }).origin !== "friction",
  );
  const view = (n: (typeof research)[number]): ResearchFinding => {
    const d = n.data as {
      sources?: string[];
      aiInference?: boolean;
      evidenceKind?: EvidenceKind;
      stance?: ResearchFinding["stance"];
    };
    const nums = [...new Set((d.sources ?? []).map(cite).filter((x): x is number => x !== null))];
    return {
      id: n.id,
      ref: refs.get(n.id) ?? null,
      text: n.title,
      citations: nums.sort((a, b) => a - b),
      aiInference: Boolean(d.aiInference) || nums.length === 0,
      kind: d.evidenceKind ?? null,
      stance: d.stance ?? "neutral",
      sources: nums.length,
    };
  };
  const byId = new Map(research.map((n) => [n.id, n]));

  const questions = ((run?.questions ?? []) as string[]).filter(Boolean);
  const answers = (run?.answers ?? []) as {
    question: string;
    answer: string;
    findingIds: string[];
    unknown: string;
  }[];
  const claimed = new Set<string>();
  const sections: ResearchQuestionSection[] = questions.map((question, i) => {
    const a = answers.find((x) => x.question === question) ?? answers[i];
    const findings = (a?.findingIds ?? [])
      .map((id) => byId.get(id))
      .filter((n): n is (typeof research)[number] => Boolean(n))
      .map((n) => {
        claimed.add(n.id);
        return view(n);
      });
    return {
      n: i + 1,
      question,
      status: questionStatus(findings),
      answer: a?.answer ?? "",
      unknown: a?.unknown ?? "",
      findings,
      sources: new Set(findings.flatMap((f) => f.citations)).size,
      agree: findings.filter((f) => f.stance !== "contradicts").length,
      disagree: findings.filter((f) => f.stance === "contradicts").length,
    };
  });
  const otherFindings = research.filter((n) => !claimed.has(n.id)).map(view);
  // Themes cite in their own order after the questions (renumbered against this report).
  const themes = base.themes.map((t) => ({
    ...t,
    findings: t.findings
      .filter((f) => byId.has(f.id))
      .map((f) => {
        const n = byId.get(f.id)!;
        const v = view(n);
        return { ...f, citations: v.citations, aiInference: v.aiInference };
      }),
  }));

  return {
    ready: base.ready,
    project: base.project,
    hasStale: base.hasStale || research.some((n) => n.stale),
    objectives: base.objectives,
    sourceGroups: base.sourceGroups,
    summary: {
      questions: sections.length,
      answered: sections.filter((s) => s.status === "answered").length,
      findings: research.length,
      sources: base.summary.sources,
      kinds: base.summary.kinds,
    },
    questions: sections,
    otherFindings,
    themes,
    gaps: base.gaps,
    citations,
  };
}
