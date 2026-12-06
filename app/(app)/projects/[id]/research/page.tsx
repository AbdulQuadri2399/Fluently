import { notFound } from "next/navigation";
import { DownloadMenu } from "@/components/report/DownloadMenu";
import { ResearchReportView } from "@/components/report/ResearchReportView";
import { researchCopy as c } from "@/components/report/copy";
import { EmptyState } from "@/components/ui/empty-state";
import { getResearchReport } from "@/lib/report/research";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Research report" };

/** P1.7 Research report (AC34.1, AC34.4): its own tab, built fresh on each open. */
export default async function ResearchPage({ params }: PageProps<"/projects/[id]/research">) {
  const { id } = await params;
  const report = await getResearchReport(await createClient(), id);
  if (!report) notFound();
  return (
    <main className="mx-auto w-full max-w-[680px] px-6 py-11">
      {!report.ready ? (
        <EmptyState kind="first-use" title={c.title}>
          {c.notYet}
        </EmptyState>
      ) : (
        <ResearchReportView
          report={report}
          canvasHref={`/projects/${id}`}
          actions={<DownloadMenu projectId={id} kind="research" />}
        />
      )}
    </main>
  );
}
