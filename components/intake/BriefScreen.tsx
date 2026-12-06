"use client";

import { archiveProject } from "@/lib/actions/projects";
import * as emailActions from "@/lib/actions/email";
import * as a from "@/lib/actions/intake";
import * as q from "@/lib/actions/questions";
import { createClient } from "@/lib/supabase/client";
import type { UploadKind } from "@/lib/uploads/rules";
import { BriefPage, type BriefData } from "./BriefPage";

/** Wires the brief screen to the server: uploads go straight from the browser to private storage. */
export function BriefScreen({ data }: { data: BriefData }) {
  const projectId = data.project.id;
  async function uploadFile(kind: UploadKind, file: File) {
    const request = { projectId, kind, fileName: file.name, mime: file.type, size: file.size };
    const url = await a.createUploadUrl(request);
    if (!url.ok) return url;
    const put = await createClient()
      .storage.from("uploads")
      .uploadToSignedUrl(url.data.path, url.data.token, file);
    if (put.error) return { ok: false as const, code: "unavailable" as const };
    return a.confirmUpload({ ...request, path: url.data.path });
  }
  return (
    <BriefPage
      data={data}
      actions={{
        saveField: a.saveIntakeField,
        coach: a.coachField,
        resolve: a.resolveSuggestion,
        uploadFile,
        removeFile: a.removeUpload,
        addEmail: {
          addPaste: (subject, html) =>
            emailActions.addEmail({ source: "paste", projectId, subject, html }),
          addFile: async (file, subject) => {
            const up = await uploadFile("asset", file);
            if (!up.ok) return up;
            const isEml = file.name.toLowerCase().endsWith(".eml");
            return emailActions.addEmail({
              source: isEml ? "eml" : "html",
              projectId,
              uploadId: up.data.id,
              subject: subject.trim() || undefined,
            });
          },
        },
        removeEmail: (emailId: string) => emailActions.removeEmail(projectId, emailId),
        previewEmail: (emailId: string) => emailActions.getEmailPreview({ emailId }),
        approve: a.approveObjectives,
        editIntake: a.editApprovedIntake,
        override: a.recordOverride,
        retryEthics: a.retryEthics,
        archive: archiveProject,
        questions: {
          list: q.listQuestions,
          save: q.saveQuestions,
          write: q.writeQuestions,
          setReview: q.setReviewQuestions,
        },
      }}
    />
  );
}
