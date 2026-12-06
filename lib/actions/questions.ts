"use server";

import { revalidatePath } from "next/cache";
import { getAiClient } from "@/lib/ai";
import * as questions from "@/lib/research/questions";
import { createClient } from "@/lib/supabase/server";

// P1.8 research questions (O39, AC32.1 to AC32.4).
export async function listQuestions(projectId: string) {
  return questions.listQuestions(await createClient(), projectId);
}
export async function saveQuestions(input: {
  projectId: string;
  questions: string[];
  origin: "ai" | "human";
}) {
  const res = await questions.saveQuestions(await createClient(), input);
  revalidatePath(`/projects/${input.projectId}`, "layout");
  return res;
}
export async function writeQuestions(projectId: string) {
  return questions.writeQuestions(await createClient(), projectId, { ai: getAiClient() });
}
export async function setReviewQuestions(on: boolean) {
  return questions.setReviewQuestions(await createClient(), on);
}
