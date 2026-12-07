-- P1.9 (AC34.2, AC34.5): the full audit's research lens on each issue, and the research run it was built against.
ALTER TABLE "email_audits" ADD COLUMN "research_run_id" uuid;--> statement-breakpoint
ALTER TABLE "email_findings" ADD COLUMN "objective" text;--> statement-breakpoint
ALTER TABLE "email_findings" ADD COLUMN "research_node_id" uuid;--> statement-breakpoint
ALTER TABLE "email_findings" ADD COLUMN "research_stance" text;--> statement-breakpoint
ALTER TABLE "email_findings" ADD COLUMN "research_note" text;--> statement-breakpoint
ALTER TABLE "email_findings" ADD COLUMN "theme_node_id" uuid;--> statement-breakpoint
ALTER TABLE "email_audits" ADD CONSTRAINT "email_audits_research_run_id_stage_runs_id_fk" FOREIGN KEY ("research_run_id") REFERENCES "public"."stage_runs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_findings" ADD CONSTRAINT "email_findings_research_node_id_nodes_id_fk" FOREIGN KEY ("research_node_id") REFERENCES "public"."nodes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_findings" ADD CONSTRAINT "email_findings_theme_node_id_nodes_id_fk" FOREIGN KEY ("theme_node_id") REFERENCES "public"."nodes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_findings" ADD CONSTRAINT "email_findings_objective_valid" CHECK ("email_findings"."objective" is null or "email_findings"."objective" in ('behavioural','business','both'));--> statement-breakpoint
ALTER TABLE "email_findings" ADD CONSTRAINT "email_findings_stance_valid" CHECK ("email_findings"."research_stance" is null or "email_findings"."research_stance" in ('agrees','conflicts','none'));