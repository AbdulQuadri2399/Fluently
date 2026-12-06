import type { NextRequest } from "next/server";
import { logEvent } from "@/lib/events/log";
import { currentMember } from "@/lib/projects/service";
import { getResearchReport } from "@/lib/report/research";
import { researchToMarkdown, researchToPdf } from "@/lib/report/researchExport";
import { createClient } from "@/lib/supabase/server";

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "report";

/** P1.7 Research report download (AC34.4): `?format=md|pdf`, read as the signed-in member. */
export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/projects/[id]/research/download">,
) {
  const { id } = await ctx.params;
  const format = request.nextUrl.searchParams.get("format");
  if (format !== "md" && format !== "pdf") return new Response("validation", { status: 400 });
  const client = await createClient();
  const report = await getResearchReport(client, id);
  if (!report || !report.ready) return new Response("not_found", { status: 404 });
  const name = `research-report-${slug(report.project.name)}.${format}`;
  try {
    const body =
      format === "md"
        ? new TextEncoder().encode(researchToMarkdown(report))
        : new Uint8Array(await researchToPdf(report));
    const me = await currentMember(client);
    if (me) await logEvent(client, me, "report_exported", { format, kind: "research" });
    return new Response(body, {
      headers: {
        "Content-Type": format === "md" ? "text/markdown; charset=utf-8" : "application/pdf",
        "Content-Disposition": `attachment; filename="${name}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    console.error("research export failed", id, format, e);
    return new Response("unavailable", { status: 503 });
  }
}
