import { notFound } from "next/navigation";
import { AuditReportView } from "@/components/report/AuditReportView";
import { DownloadMenu } from "@/components/report/DownloadMenu";
import { CitationCheck } from "@/components/report/ReportView";
import { auditCopy as c } from "@/components/report/copy";
import { EmptyState } from "@/components/ui/empty-state";
import { getAuditReport } from "@/lib/report/audit";
import { getReport } from "@/lib/report/model";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Audit report" };

/**
 * P1.9 Audit report (AC34.2, AC34.4, AC34.5): its own tab, built fresh on each open from the
 * emails' full audits. The citation check (AC12.8, `?view=citations`) stays here.
 */
export default async function ReportPage({
  params,
  searchParams,
}: PageProps<"/projects/[id]/report">) {
  const { id } = await params;
  const { view } = await searchParams;
  const client = await createClient();
  const base = `/projects/${id}/report`;
  if (view === "citations") {
    const report = await getReport(client, id);
    if (!report) notFound();
    return (
      <main className="mx-auto w-full max-w-[680px] px-6 py-11">
        <CitationCheck report={report} backHref={base} />
      </main>
    );
  }
  const report = await getAuditReport(client, id);
  if (!report) notFound();
  return (
    <main className="mx-auto w-full max-w-[680px] px-6 py-11">
      {report.state === "notYet" || report.state === "needsEmails" ? (
        <EmptyState kind="first-use" title={c.title}>
          {report.state === "notYet" ? c.notYet : c.needsEmails}
        </EmptyState>
      ) : (
        <AuditReportView report={report} actions={<DownloadMenu projectId={id} />} />
      )}
    </main>
  );
}
