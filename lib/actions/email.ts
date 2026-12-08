"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import * as renderService from "@/lib/email/renderService";
import * as email from "@/lib/email/service";
import { createClient } from "@/lib/supabase/server";

export async function addEmail(input: email.AddEmailInput) {
  const client = await createClient();
  const res = await email.addEmail(client, input);
  // DS33: every email is rendered for the audit straight away; nobody has to press a button.
  if (res.ok)
    after(async () => {
      const r = await renderService.renderAndStore(client, { emailId: res.data.id, images: false });
      if (!r.ok) console.error("auto render failed", res.data.id, r.code);
    });
  revalidatePath(`/projects/${input.projectId}`, "layout");
  return res;
}
/**
 * DS33 Replace email. The panel then renders the new version through the render route (D38) and,
 * if the email had a quick audit, runs it again.
 */
export async function replaceEmail(input: email.ReplaceEmailInput) {
  const res = await email.replaceEmail(await createClient(), input);
  if (res.ok) revalidatePath(`/projects/${res.data.projectId}`, "layout");
  return res;
}
export async function removeEmail(projectId: string, emailId: string) {
  const res = await email.removeEmail(await createClient(), emailId);
  revalidatePath(`/projects/${projectId}`, "layout");
  return res;
}
export async function getEmailForNode(nodeId: string) {
  return email.emailForNode(await createClient(), nodeId);
}
export async function getEmailRender(emailId: string, images: boolean) {
  return renderService.getEmailRender(await createClient(), emailId, images);
}
export async function getEmailPreview(by: { emailId: string } | { nodeId: string }) {
  return email.emailPreview(await createClient(), by);
}
