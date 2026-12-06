CREATE TABLE "research_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"text" text NOT NULL,
	"origin" text DEFAULT 'ai' NOT NULL,
	"created_by" uuid,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "research_questions_text_length" CHECK (char_length("research_questions"."text") between 3 and 300),
	CONSTRAINT "research_questions_origin_valid" CHECK ("research_questions"."origin" in ('ai','human'))
);
--> statement-breakpoint
ALTER TABLE "research_questions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "members" ADD COLUMN "review_questions" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "research_questions" ADD CONSTRAINT "research_questions_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "research_questions" ADD CONSTRAINT "research_questions_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "research_questions" ADD CONSTRAINT "research_questions_created_by_members_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."members"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "research_questions" ADD CONSTRAINT "research_questions_updated_by_members_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."members"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "research_questions_project_idx" ON "research_questions" USING btree ("project_id","position");--> statement-breakpoint
CREATE POLICY "research_questions_select" ON "research_questions" AS PERMISSIVE FOR SELECT TO "authenticated" USING (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY "research_questions_insert" ON "research_questions" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY "research_questions_update" ON "research_questions" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (public.is_member(workspace_id)) WITH CHECK (public.is_member(workspace_id));--> statement-breakpoint
CREATE POLICY "research_questions_delete" ON "research_questions" AS PERMISSIVE FOR DELETE TO "authenticated" USING (public.is_member(workspace_id));