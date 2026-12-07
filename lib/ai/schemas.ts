import { z } from "zod";

// Structured outputs (D7): each AI step returns one of these, validated again here.

/** O13 coachField (AC8.2, AC8.5). */
export const coachSchema = z.object({
  suggestion: z.string().min(1).max(1500),
  reason: z.string().min(1).max(300),
  lowSpecificity: z.boolean(),
});
export type CoachOutput = z.infer<typeof coachSchema>;

export const ETHICS_RULES = [
  "Deception",
  "Fake urgency or scarcity",
  "Hard to cancel or opt out",
  "Hidden costs",
  "Exploiting vulnerable groups",
  "Sensitive sector",
] as const;

/** J1 ethicsGate (AC10.1): pass, or flag with one reason per rule broken. */
export const ethicsSchema = z.object({
  result: z.enum(["pass", "flag"]),
  reasons: z
    .array(z.object({ rule: z.enum(ETHICS_RULES), reason: z.string().min(1).max(400) }))
    .max(10),
});
export type EthicsOutput = z.infer<typeof ethicsSchema>;

/** J2 findings step (AC12.2): each finding cites source handles from this run, or says it's AI independent inference. */
export const findingsSchema = z.object({
  findings: z
    .array(
      z.object({
        text: z.string().min(1).max(400),
        sourceHandles: z.array(z.string().max(12)).max(10),
        aiInference: z.boolean(),
        stance: z.enum(["supports", "contradicts", "neutral"]),
        // AC33.8, DS28: for each cited source, one line on what it says about this finding and
        // whether it is qualitative (what people say) or quantitative (what was measured).
        sourceNotes: z
          .array(
            z.object({
              handle: z.string().max(12),
              says: z.string().max(200),
              kind: z.enum(["qualitative", "quantitative"]),
            }),
          )
          .max(10)
          .optional(),
      }),
    )
    .max(30),
});
export type FindingsOutput = z.infer<typeof findingsSchema>;

/** J9 themes step (P1.10, AC33.3): the findings, research and friction, grouped into themes again. */
export const themesSchema = z.object({
  themes: z
    .array(
      z.object({
        title: z.string().min(1).max(160),
        summary: z.string().max(600),
        findings: z.array(z.number().int().min(0)).min(1),
      }),
    )
    .max(10),
});
export type ThemesOutput = z.infer<typeof themesSchema>;

/** J2 synthesis step (AC12.5, AC12.9, AC13.1): themes, opportunities, gaps, external principles. */
export const synthesisSchema = z.object({
  themes: z
    .array(
      z.object({
        title: z.string().min(1).max(160),
        summary: z.string().max(600),
        findings: z.array(z.number().int().min(0)).min(1),
      }),
    )
    .max(10),
  opportunities: z
    .array(
      z.object({
        title: z.string().min(1).max(160),
        summary: z.string().max(600),
        themes: z.array(z.number().int().min(0)).min(1),
        principleKeys: z.array(z.string().max(40)).max(6),
        contradicts: z.boolean(),
        gapQuestion: z.string().max(400).nullable(),
        gapMethod: z.string().max(120).nullable(),
        // AC13.5: discovery confirms or measures; generative explores needs not yet understood.
        gapKind: z.enum(["discovery", "generative"]).nullable(),
      }),
    )
    .max(8),
  externalPrinciples: z
    .array(
      z.object({
        name: z.string().min(1).max(120),
        mechanism: z.string().max(120),
        sourceHandle: z.string().max(12),
      }),
    )
    .max(5),
  // AC34.1 (P1.7): an answer for each research question (by index), from the findings (by index),
  // with what is still unknown. Status (answered, partly, no evidence) is decided in code.
  answers: z
    .array(
      z.object({
        question: z.number().int().min(0),
        answer: z.string().max(800),
        findings: z.array(z.number().int().min(0)).max(20),
        unknown: z.string().max(400),
      }),
    )
    .max(8)
    .optional(),
});
export type SynthesisOutput = z.infer<typeof synthesisSchema>;

/** J2 questions step (AC11.9): research questions written from the objectives. */
export const questionsSchema = z.object({
  questions: z.array(z.string().min(5).max(240)).min(3).max(6),
});
export type QuestionsOutput = z.infer<typeof questionsSchema>;

export const EMAIL_PARTS = ["subject", "preheader", "hero", "body", "ctas", "footer"] as const;
export const EMAIL_LENSES = ["structure", "content", "visual"] as const;
export type EmailPart = (typeof EMAIL_PARTS)[number];
export type EmailLens = (typeof EMAIL_LENSES)[number];

/**
 * J8 email audit (AC31.7, 04 D39): findings for one email. Each rests on a quote from the email,
 * or, for the visual lens, a named part read from the picture. Code checks every quote and the
 * principle key; the model never sets evidence strength.
 */
export const emailAuditSchema = z.object({
  findings: z
    .array(
      z.object({
        part: z.enum(EMAIL_PARTS),
        lens: z.enum(EMAIL_LENSES),
        verdict: z.enum(["friction", "working"]),
        // A toolkit principle key, or null for a real problem the toolkit has no principle for.
        principleKey: z.string().max(40).nullable(),
        proof: z.object({
          kind: z.enum(["quote", "image"]),
          text: z.string().min(2).max(300),
        }),
        explanation: z.string().min(1).max(400),
      }),
    )
    .max(40),
});
export type EmailAuditOutput = z.infer<typeof emailAuditSchema>;

/**
 * J10 audit report (P1.9, AC34.2): each issue in one email judged against both objectives, with
 * the toolkit lens (as the quick audit) and the research lens: a finding or theme cited by its
 * reference number ("F3", "T1"), and whether it agrees. Code checks the quote, the principle and
 * the reference; the model never sets strength.
 */
export const auditReportSchema = z.object({
  issues: z
    .array(
      z.object({
        part: z.enum(EMAIL_PARTS),
        lens: z.enum(EMAIL_LENSES),
        verdict: z.enum(["friction", "working"]),
        objective: z.enum(["behavioural", "business", "both"]),
        principleKey: z.string().max(40).nullable(),
        proof: z.object({
          kind: z.enum(["quote", "image"]),
          text: z.string().min(2).max(300),
        }),
        explanation: z.string().min(1).max(400),
        research: z.object({
          // A reference number from the list given, or null when the research says nothing.
          ref: z.string().max(12).nullable(),
          stance: z.enum(["agrees", "conflicts", "none"]),
          note: z.string().max(300),
        }),
      }),
    )
    .max(40),
});
export type AuditReportOutput = z.infer<typeof auditReportSchema>;
