"use client";

import * as questionActions from "@/lib/actions/questions";
import * as canvasActions from "@/lib/actions/canvas";
import * as auditActions from "@/lib/actions/audit";
import * as emailActions from "@/lib/actions/email";
import * as intakeActions from "@/lib/actions/intake";
import type { ProjectTree } from "@/lib/canvas/load";
import type { ActionResult } from "@/lib/actions/result";
import { createClient } from "@/lib/supabase/client";
import { ProjectCanvas, type Budget } from "./ProjectCanvas";

/** Sends a file from the browser straight to private storage and records the upload. */
async function uploadFile(
  projectId: string,
  kind: "asset" | "client_data",
  file: File,
): Promise<ActionResult<{ uploadId: string }>> {
  const request = { projectId, kind, fileName: file.name, mime: file.type, size: file.size };
  const signed = await intakeActions.createUploadUrl(request);
  if (!signed.ok) return signed;
  const put = await createClient()
    .storage.from("uploads")
    .uploadToSignedUrl(signed.data.path, signed.data.token, file);
  if (put.error) return { ok: false, code: "unavailable" };
  const confirmed = await intakeActions.confirmUpload({ ...request, path: signed.data.path });
  if (!confirmed.ok) return confirmed;
  return { ok: true, data: { uploadId: confirmed.data.id } };
}

/** Wires the tree to the server; files for Add source go straight from the browser to private storage. */
export function ProjectCanvasScreen({ tree, budget }: { tree: ProjectTree; budget?: Budget }) {
  const projectId = tree.project.id;
  const uploadEmailFile = (file: File) => uploadFile(projectId, "asset", file);
  return (
    <ProjectCanvas
      tree={tree}
      budget={budget}
      actions={{
        getRunActivity: canvasActions.getRunActivity,
        getTrace: canvasActions.getTrace,
        getEmail: emailActions.getEmailForNode,
        getEmailPreview: emailActions.getEmailPreview,
        emailRender: {
          load: emailActions.getEmailRender,
          render: async (emailId, images) => {
            const res = await fetch("/api/email-render", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ emailId, images }),
            }).catch(() => null);
            if (!res) return { ok: false as const, code: "unavailable" as const };
            return (await res.json().catch(() => ({ ok: false, code: "unavailable" }))) as never;
          },
        },
        emailAudit: {
          load: auditActions.getEmailAudit,
          start: (emailId: string) => auditActions.startQuickAudit(projectId, emailId),
        },
        removeEmail: (emailId: string) => emailActions.removeEmail(projectId, emailId),
        addEmail: {
          addPaste: (subject, html) =>
            emailActions.addEmail({ source: "paste", projectId, subject, html }),
          addFile: async (file, subject) => {
            const up = await uploadEmailFile(file);
            if (!up.ok) return up;
            return emailActions.addEmail({
              source: file.name.toLowerCase().endsWith(".eml") ? "eml" : "html",
              projectId,
              uploadId: up.data.uploadId,
              subject: subject.trim() || undefined,
            });
          },
        },
        // DS33: a new version of an email, from the Email tab (O44).
        replaceEmail: {
          replacePaste: (emailId, subject, html) =>
            emailActions.replaceEmail({ source: "paste", emailId, subject, html }),
          replaceFile: async (emailId, file, subject) => {
            const up = await uploadEmailFile(file);
            if (!up.ok) return up;
            return emailActions.replaceEmail({
              source: file.name.toLowerCase().endsWith(".eml") ? "eml" : "html",
              emailId,
              uploadId: up.data.uploadId,
              subject: subject.trim() || undefined,
            });
          },
        },
        addNode: canvasActions.addNode,
        deleteNode: canvasActions.deleteNode,
        restoreNode: canvasActions.restoreNode,
        mergeNodes: canvasActions.mergeNodes,
        connectNodes: canvasActions.connectNodes,
        disconnectEdge: canvasActions.disconnectEdge,
        confirmOverCap: canvasActions.confirmOverCap,
        raiseProjectCap: canvasActions.raiseProjectCap,
        startStage: canvasActions.startStage,
        questions: {
          list: questionActions.listQuestions,
          save: questionActions.saveQuestions,
          write: questionActions.writeQuestions,
          setReview: questionActions.setReviewQuestions,
        },
        cancelStage: canvasActions.cancelStage,
        reorderNodes: canvasActions.reorderNodes,
        getNodeHistory: canvasActions.getNodeHistory,
        getNodeEvidence: canvasActions.getNodeEvidence,
        moveAssets: canvasActions.moveAssets,
        updateNode: canvasActions.updateNode,
        approveResearch: canvasActions.approveResearch,
        sendBackResearch: canvasActions.sendBackResearch,
        redrawThemes: canvasActions.redrawThemes,
        retryResearch: canvasActions.retryResearch,
        addSource: {
          addLink: (url, title) =>
            canvasActions.addSource({ kind: "link", projectId, url, title: title || undefined }),
          addFile: async (file) => {
            const up = await uploadFile(projectId, "client_data", file);
            if (!up.ok) return up;
            return canvasActions.addSource({
              kind: "upload",
              projectId,
              uploadId: up.data.uploadId,
            });
          },
        },
      }}
    />
  );
}
