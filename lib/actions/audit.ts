"use server";

import { revalidatePath } from "next/cache";
import * as audit from "@/lib/audit/service";
import { createClient } from "@/lib/supabase/server";

export async function startQuickAudit(projectId: string, emailId: string) {
  const res = await audit.startQuickAudit(await createClient(), emailId);
  revalidatePath(`/projects/${projectId}`, "layout");
  return res;
}
export async function getEmailAudit(emailId: string) {
  return audit.getEmailAudit(await createClient(), emailId);
}
/** P1.9: build (or rebuild) the Audit report: a full audit of every email. */
export async function buildAuditReport(projectId: string) {
  const res = await audit.buildAuditReport(await createClient(), projectId);
  revalidatePath(`/projects/${projectId}`, "layout");
  return res;
}
