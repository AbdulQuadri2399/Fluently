
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "ai_usage": {
                  Row: {
                    "cache_read_tokens": number,"cache_write_tokens": number,"cost_usd": number,"created_at": string,"duration_ms": number,"id": string,"input_tokens": number,"model": string,"output_tokens": number,"project_id": string | null,"stage": string,"step": string,"success": boolean,"updated_at": string,"web_searches": number,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cache_read_tokens"?: number,"cache_write_tokens"?: number,"cost_usd": number,"created_at"?: string,"duration_ms": number,"id"?: string,"input_tokens": number,"model": string,"output_tokens": number,"project_id"?: string | null,"stage": string,"step": string,"success": boolean,"updated_at"?: string,"web_searches"?: number,"workspace_id": string
                  }
                  Update: {
                    "cache_read_tokens"?: number,"cache_write_tokens"?: number,"cost_usd"?: number,"created_at"?: string,"duration_ms"?: number,"id"?: string,"input_tokens"?: number,"model"?: string,"output_tokens"?: number,"project_id"?: string | null,"stage"?: string,"step"?: string,"success"?: boolean,"updated_at"?: string,"web_searches"?: number,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ai_usage_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ai_usage_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"allowlist_entries": {
                  Row: {
                    "created_at": string,"created_by": string | null,"id": string,"kind": string,"updated_at": string,"value": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"kind": string,"updated_at"?: string,"value": string,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"kind"?: string,"updated_at"?: string,"value"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "allowlist_entries_created_by_members_id_fk"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "allowlist_entries_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"checkpoints": {
                  Row: {
                    "created_at": string,"decided_at": string,"decided_by": string,"decision": string,"feedback": string | null,"id": string,"project_id": string,"selection": (string)[] | null,"stage": string,"updated_at": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"decided_at"?: string,"decided_by": string,"decision": string,"feedback"?: string | null,"id"?: string,"project_id": string,"selection"?: (string)[] | null,"stage": string,"updated_at"?: string,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"decided_at"?: string,"decided_by"?: string,"decision"?: string,"feedback"?: string | null,"id"?: string,"project_id"?: string,"selection"?: (string)[] | null,"stage"?: string,"updated_at"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "checkpoints_decided_by_members_id_fk"
      columns: ["decided_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "checkpoints_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "checkpoints_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"edges": {
                  Row: {
                    "created_at": string,"from_id": string,"id": string,"kind": string,"project_id": string,"to_id": string,"updated_at": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"from_id": string,"id"?: string,"kind"?: string,"project_id": string,"to_id": string,"updated_at"?: string,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"from_id"?: string,"id"?: string,"kind"?: string,"project_id"?: string,"to_id"?: string,"updated_at"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "edges_from_id_nodes_id_fk"
      columns: ["from_id"]
isOneToOne: false
      referencedRelation: "nodes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "edges_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "edges_to_id_nodes_id_fk"
      columns: ["to_id"]
isOneToOne: false
      referencedRelation: "nodes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "edges_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"email_audits": {
                  Row: {
                    "created_at": string,"depth": string,"dropped": NonNullable<Json>,"email_id": string,"error_code": string | null,"finished_at": string | null,"id": string,"project_id": string,"research_run_id": string | null,"shortlist": NonNullable<Json>,"started_by": string | null,"status": string,"updated_at": string,"used_image": boolean,"used_measured": boolean,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"depth"?: string,"dropped"?: NonNullable<Json>,"email_id": string,"error_code"?: string | null,"finished_at"?: string | null,"id"?: string,"project_id": string,"research_run_id"?: string | null,"shortlist"?: NonNullable<Json>,"started_by"?: string | null,"status"?: string,"updated_at"?: string,"used_image"?: boolean,"used_measured"?: boolean,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"depth"?: string,"dropped"?: NonNullable<Json>,"email_id"?: string,"error_code"?: string | null,"finished_at"?: string | null,"id"?: string,"project_id"?: string,"research_run_id"?: string | null,"shortlist"?: NonNullable<Json>,"started_by"?: string | null,"status"?: string,"updated_at"?: string,"used_image"?: boolean,"used_measured"?: boolean,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "email_audits_email_id_emails_id_fk"
      columns: ["email_id"]
isOneToOne: false
      referencedRelation: "emails"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "email_audits_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "email_audits_research_run_id_stage_runs_id_fk"
      columns: ["research_run_id"]
isOneToOne: false
      referencedRelation: "stage_runs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "email_audits_started_by_members_id_fk"
      columns: ["started_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "email_audits_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"email_findings": {
                  Row: {
                    "audit_id": string,"created_at": string,"email_id": string,"explanation": string,"extra": boolean,"id": string,"lens": string,"objective": string | null,"outside_toolkit": boolean,"part": string,"position": number,"principle_key": string | null,"principle_name": string | null,"project_id": string,"proof_kind": string,"proof_text": string,"research_node_id": string | null,"research_note": string | null,"research_stance": string | null,"strength": string | null,"theme_node_id": string | null,"updated_at": string,"verdict": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "audit_id": string,"created_at"?: string,"email_id": string,"explanation": string,"extra"?: boolean,"id"?: string,"lens": string,"objective"?: string | null,"outside_toolkit"?: boolean,"part": string,"position"?: number,"principle_key"?: string | null,"principle_name"?: string | null,"project_id": string,"proof_kind": string,"proof_text": string,"research_node_id"?: string | null,"research_note"?: string | null,"research_stance"?: string | null,"strength"?: string | null,"theme_node_id"?: string | null,"updated_at"?: string,"verdict": string,"workspace_id": string
                  }
                  Update: {
                    "audit_id"?: string,"created_at"?: string,"email_id"?: string,"explanation"?: string,"extra"?: boolean,"id"?: string,"lens"?: string,"objective"?: string | null,"outside_toolkit"?: boolean,"part"?: string,"position"?: number,"principle_key"?: string | null,"principle_name"?: string | null,"project_id"?: string,"proof_kind"?: string,"proof_text"?: string,"research_node_id"?: string | null,"research_note"?: string | null,"research_stance"?: string | null,"strength"?: string | null,"theme_node_id"?: string | null,"updated_at"?: string,"verdict"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "email_findings_audit_id_email_audits_id_fk"
      columns: ["audit_id"]
isOneToOne: false
      referencedRelation: "email_audits"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "email_findings_email_id_emails_id_fk"
      columns: ["email_id"]
isOneToOne: false
      referencedRelation: "emails"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "email_findings_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "email_findings_research_node_id_nodes_id_fk"
      columns: ["research_node_id"]
isOneToOne: false
      referencedRelation: "nodes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "email_findings_theme_node_id_nodes_id_fk"
      columns: ["theme_node_id"]
isOneToOne: false
      referencedRelation: "nodes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "email_findings_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"email_renders": {
                  Row: {
                    "created_at": string,"email_id": string,"height": number,"id": string,"images": boolean,"measured": NonNullable<Json>,"project_id": string,"rendered_by": string | null,"storage_path": string,"updated_at": string,"width": number,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email_id": string,"height": number,"id"?: string,"images"?: boolean,"measured"?: NonNullable<Json>,"project_id": string,"rendered_by"?: string | null,"storage_path": string,"updated_at"?: string,"width": number,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"email_id"?: string,"height"?: number,"id"?: string,"images"?: boolean,"measured"?: NonNullable<Json>,"project_id"?: string,"rendered_by"?: string | null,"storage_path"?: string,"updated_at"?: string,"width"?: number,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "email_renders_email_id_emails_id_fk"
      columns: ["email_id"]
isOneToOne: false
      referencedRelation: "emails"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "email_renders_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "email_renders_rendered_by_members_id_fk"
      columns: ["rendered_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "email_renders_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"emails": {
                  Row: {
                    "added_by": string,"created_at": string,"html": string,"id": string,"images_loaded": boolean,"node_id": string | null,"parts": NonNullable<Json>,"preheader": string | null,"project_id": string,"source": string,"subject": string,"updated_at": string,"upload_id": string | null,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "added_by": string,"created_at"?: string,"html": string,"id"?: string,"images_loaded"?: boolean,"node_id"?: string | null,"parts"?: NonNullable<Json>,"preheader"?: string | null,"project_id": string,"source": string,"subject": string,"updated_at"?: string,"upload_id"?: string | null,"workspace_id": string
                  }
                  Update: {
                    "added_by"?: string,"created_at"?: string,"html"?: string,"id"?: string,"images_loaded"?: boolean,"node_id"?: string | null,"parts"?: NonNullable<Json>,"preheader"?: string | null,"project_id"?: string,"source"?: string,"subject"?: string,"updated_at"?: string,"upload_id"?: string | null,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "emails_added_by_members_id_fk"
      columns: ["added_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "emails_node_id_nodes_id_fk"
      columns: ["node_id"]
isOneToOne: false
      referencedRelation: "nodes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "emails_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "emails_upload_id_uploads_id_fk"
      columns: ["upload_id"]
isOneToOne: false
      referencedRelation: "uploads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "emails_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"ethics_overrides": {
                  Row: {
                    "created_at": string,"decided_by": string,"id": string,"node_id": string,"project_id": string,"reason": string,"rule": string,"updated_at": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"decided_by": string,"id"?: string,"node_id": string,"project_id": string,"reason": string,"rule": string,"updated_at"?: string,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"decided_by"?: string,"id"?: string,"node_id"?: string,"project_id"?: string,"reason"?: string,"rule"?: string,"updated_at"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ethics_overrides_decided_by_members_id_fk"
      columns: ["decided_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ethics_overrides_node_id_nodes_id_fk"
      columns: ["node_id"]
isOneToOne: false
      referencedRelation: "nodes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ethics_overrides_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ethics_overrides_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"events": {
                  Row: {
                    "created_at": string,"id": string,"member_id": string | null,"name": string,"props": NonNullable<Json>,"updated_at": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"member_id"?: string | null,"name": string,"props"?: NonNullable<Json>,"updated_at"?: string,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"member_id"?: string | null,"name"?: string,"props"?: NonNullable<Json>,"updated_at"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "events_member_id_members_id_fk"
      columns: ["member_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "events_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"intakes": {
                  Row: {
                    "approved_at": string | null,"approved_by": string | null,"audience_context": string | null,"behavioural_objective": string | null,"business_objective": string | null,"competitors": string | null,"constraints": string | null,"created_at": string,"figma_link": string | null,"low_specificity": NonNullable<Json>,"project_id": string,"sector": string | null,"sector_other": string | null,"updated_at": string,"version": number,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "approved_at"?: string | null,"approved_by"?: string | null,"audience_context"?: string | null,"behavioural_objective"?: string | null,"business_objective"?: string | null,"competitors"?: string | null,"constraints"?: string | null,"created_at"?: string,"figma_link"?: string | null,"low_specificity"?: NonNullable<Json>,"project_id": string,"sector"?: string | null,"sector_other"?: string | null,"updated_at"?: string,"version"?: number,"workspace_id": string
                  }
                  Update: {
                    "approved_at"?: string | null,"approved_by"?: string | null,"audience_context"?: string | null,"behavioural_objective"?: string | null,"business_objective"?: string | null,"competitors"?: string | null,"constraints"?: string | null,"created_at"?: string,"figma_link"?: string | null,"low_specificity"?: NonNullable<Json>,"project_id"?: string,"sector"?: string | null,"sector_other"?: string | null,"updated_at"?: string,"version"?: number,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "intakes_approved_by_members_id_fk"
      columns: ["approved_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "intakes_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: true
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "intakes_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"members": {
                  Row: {
                    "active": boolean,"created_at": string,"display_name": string | null,"email": string,"id": string,"onboarded_at": string | null,"review_questions": boolean,"role": string,"updated_at": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"created_at"?: string,"display_name"?: string | null,"email": string,"id": string,"onboarded_at"?: string | null,"review_questions"?: boolean,"role"?: string,"updated_at"?: string,"workspace_id": string
                  }
                  Update: {
                    "active"?: boolean,"created_at"?: string,"display_name"?: string | null,"email"?: string,"id"?: string,"onboarded_at"?: string | null,"review_questions"?: boolean,"role"?: string,"updated_at"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "members_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"node_history": {
                  Row: {
                    "change": string,"changed_by": string | null,"created_at": string,"id": string,"node_id": string,"snapshot": NonNullable<Json>,"updated_at": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "change": string,"changed_by"?: string | null,"created_at"?: string,"id"?: string,"node_id": string,"snapshot": NonNullable<Json>,"updated_at"?: string,"workspace_id": string
                  }
                  Update: {
                    "change"?: string,"changed_by"?: string | null,"created_at"?: string,"id"?: string,"node_id"?: string,"snapshot"?: NonNullable<Json>,"updated_at"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "node_history_changed_by_members_id_fk"
      columns: ["changed_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "node_history_node_id_nodes_id_fk"
      columns: ["node_id"]
isOneToOne: false
      referencedRelation: "nodes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "node_history_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"nodes": {
                  Row: {
                    "confidence": string | null,"created_at": string,"created_by": string | null,"data": NonNullable<Json>,"deleted_at": string | null,"id": string,"low_specificity": boolean,"model": string | null,"project_id": string,"provenance": string,"sort_order": number,"stage": string,"stage_run_id": string | null,"stale": boolean,"status": string,"title": string,"type": string,"updated_at": string,"updated_by": string | null,"version": number,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "confidence"?: string | null,"created_at"?: string,"created_by"?: string | null,"data"?: NonNullable<Json>,"deleted_at"?: string | null,"id"?: string,"low_specificity"?: boolean,"model"?: string | null,"project_id": string,"provenance"?: string,"sort_order"?: number,"stage": string,"stage_run_id"?: string | null,"stale"?: boolean,"status"?: string,"title": string,"type": string,"updated_at"?: string,"updated_by"?: string | null,"version"?: number,"workspace_id": string
                  }
                  Update: {
                    "confidence"?: string | null,"created_at"?: string,"created_by"?: string | null,"data"?: NonNullable<Json>,"deleted_at"?: string | null,"id"?: string,"low_specificity"?: boolean,"model"?: string | null,"project_id"?: string,"provenance"?: string,"sort_order"?: number,"stage"?: string,"stage_run_id"?: string | null,"stale"?: boolean,"status"?: string,"title"?: string,"type"?: string,"updated_at"?: string,"updated_by"?: string | null,"version"?: number,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "nodes_created_by_members_id_fk"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "nodes_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "nodes_stage_run_id_stage_runs_id_fk"
      columns: ["stage_run_id"]
isOneToOne: false
      referencedRelation: "stage_runs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "nodes_updated_by_members_id_fk"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "nodes_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"principle_relations": {
                  Row: {
                    "created_at": string,"from_id": string,"id": string,"to_id": string,"updated_at": string,"version_id": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"from_id": string,"id"?: string,"to_id": string,"updated_at"?: string,"version_id": string,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"from_id"?: string,"id"?: string,"to_id"?: string,"updated_at"?: string,"version_id"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "principle_relations_from_id_principles_id_fk"
      columns: ["from_id"]
isOneToOne: false
      referencedRelation: "principles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "principle_relations_to_id_principles_id_fk"
      columns: ["to_id"]
isOneToOne: false
      referencedRelation: "principles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "principle_relations_version_id_toolkit_versions_id_fk"
      columns: ["version_id"]
isOneToOne: false
      referencedRelation: "toolkit_versions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "principle_relations_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"principles": {
                  Row: {
                    "created_at": string,"design_lever": string | null,"evidence": string | null,"evidence_level": string,"examples": string | null,"extended_explanation": string | null,"general_goal": string,"id": string,"link_to_paper": string | null,"mechanism": string,"name": string,"outcome": string | null,"principle_key": string,"quick_insight": string | null,"reference": string | null,"related_raw": string | null,"sense": string | null,"sub_goal": string,"updated_at": string,"version_id": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"design_lever"?: string | null,"evidence"?: string | null,"evidence_level": string,"examples"?: string | null,"extended_explanation"?: string | null,"general_goal": string,"id"?: string,"link_to_paper"?: string | null,"mechanism": string,"name": string,"outcome"?: string | null,"principle_key": string,"quick_insight"?: string | null,"reference"?: string | null,"related_raw"?: string | null,"sense"?: string | null,"sub_goal": string,"updated_at"?: string,"version_id": string,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"design_lever"?: string | null,"evidence"?: string | null,"evidence_level"?: string,"examples"?: string | null,"extended_explanation"?: string | null,"general_goal"?: string,"id"?: string,"link_to_paper"?: string | null,"mechanism"?: string,"name"?: string,"outcome"?: string | null,"principle_key"?: string,"quick_insight"?: string | null,"reference"?: string | null,"related_raw"?: string | null,"sense"?: string | null,"sub_goal"?: string,"updated_at"?: string,"version_id"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "principles_version_id_toolkit_versions_id_fk"
      columns: ["version_id"]
isOneToOne: false
      referencedRelation: "toolkit_versions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "principles_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"project_ratings": {
                  Row: {
                    "created_at": string,"id": string,"member_id": string,"project_id": string,"rating": number,"updated_at": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"member_id": string,"project_id": string,"rating": number,"updated_at"?: string,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"member_id"?: string,"project_id"?: string,"rating"?: number,"updated_at"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "project_ratings_member_id_members_id_fk"
      columns: ["member_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "project_ratings_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "project_ratings_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"projects": {
                  Row: {
                    "archived_at": string | null,"channel": string,"client_label": string | null,"cost_cap_override_gbp": number | null,"created_at": string,"created_by": string,"current_stage": string,"id": string,"mode": string,"name": string,"status": string,"toolkit_version_id": string | null,"updated_at": string,"updated_by": string,"variants_per_rec": number,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"channel": string,"client_label"?: string | null,"cost_cap_override_gbp"?: number | null,"created_at"?: string,"created_by": string,"current_stage"?: string,"id"?: string,"mode": string,"name": string,"status"?: string,"toolkit_version_id"?: string | null,"updated_at"?: string,"updated_by": string,"variants_per_rec"?: number,"workspace_id": string
                  }
                  Update: {
                    "archived_at"?: string | null,"channel"?: string,"client_label"?: string | null,"cost_cap_override_gbp"?: number | null,"created_at"?: string,"created_by"?: string,"current_stage"?: string,"id"?: string,"mode"?: string,"name"?: string,"status"?: string,"toolkit_version_id"?: string | null,"updated_at"?: string,"updated_by"?: string,"variants_per_rec"?: number,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "projects_created_by_members_id_fk"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "projects_toolkit_version_id_toolkit_versions_id_fk"
      columns: ["toolkit_version_id"]
isOneToOne: false
      referencedRelation: "toolkit_versions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "projects_updated_by_members_id_fk"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "projects_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"research_questions": {
                  Row: {
                    "created_at": string,"created_by": string | null,"id": string,"origin": string,"position": number,"project_id": string,"text": string,"updated_at": string,"updated_by": string | null,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"origin"?: string,"position"?: number,"project_id": string,"text": string,"updated_at"?: string,"updated_by"?: string | null,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"origin"?: string,"position"?: number,"project_id"?: string,"text"?: string,"updated_at"?: string,"updated_by"?: string | null,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "research_questions_created_by_members_id_fk"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "research_questions_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "research_questions_updated_by_members_id_fk"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "research_questions_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"run_events": {
                  Row: {
                    "count": number | null,"created_at": string,"id": string,"kind": string,"project_id": string,"stage_run_id": string,"step": string | null,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "count"?: number | null,"created_at"?: string,"id"?: string,"kind": string,"project_id": string,"stage_run_id": string,"step"?: string | null,"workspace_id": string
                  }
                  Update: {
                    "count"?: number | null,"created_at"?: string,"id"?: string,"kind"?: string,"project_id"?: string,"stage_run_id"?: string,"step"?: string | null,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "run_events_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "run_events_stage_run_id_stage_runs_id_fk"
      columns: ["stage_run_id"]
isOneToOne: false
      referencedRelation: "stage_runs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "run_events_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"sources": {
                  Row: {
                    "added_by": string | null,"authors": (string)[] | null,"created_at": string,"doi": string | null,"excerpt": string | null,"external_id": string | null,"handle": string,"id": string,"meta": NonNullable<Json>,"project_id": string,"retrieved_at": string,"source_type": string,"stage_run_id": string | null,"title": string,"updated_at": string,"upload_id": string | null,"url": string | null,"workspace_id": string,"year": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "added_by"?: string | null,"authors"?: (string)[] | null,"created_at"?: string,"doi"?: string | null,"excerpt"?: string | null,"external_id"?: string | null,"handle": string,"id"?: string,"meta"?: NonNullable<Json>,"project_id": string,"retrieved_at"?: string,"source_type": string,"stage_run_id"?: string | null,"title": string,"updated_at"?: string,"upload_id"?: string | null,"url"?: string | null,"workspace_id": string,"year"?: number | null
                  }
                  Update: {
                    "added_by"?: string | null,"authors"?: (string)[] | null,"created_at"?: string,"doi"?: string | null,"excerpt"?: string | null,"external_id"?: string | null,"handle"?: string,"id"?: string,"meta"?: NonNullable<Json>,"project_id"?: string,"retrieved_at"?: string,"source_type"?: string,"stage_run_id"?: string | null,"title"?: string,"updated_at"?: string,"upload_id"?: string | null,"url"?: string | null,"workspace_id"?: string,"year"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "sources_added_by_members_id_fk"
      columns: ["added_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "sources_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "sources_stage_run_id_stage_runs_id_fk"
      columns: ["stage_run_id"]
isOneToOne: false
      referencedRelation: "stage_runs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "sources_upload_id_uploads_id_fk"
      columns: ["upload_id"]
isOneToOne: false
      referencedRelation: "uploads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "sources_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"stage_runs": {
                  Row: {
                    "answers": NonNullable<Json>,"created_at": string,"error_code": string | null,"feedback": string | null,"finished_at": string | null,"id": string,"inngest_run_id": string | null,"model": string | null,"over_cap_confirmed_at": string | null,"over_cap_confirmed_by": string | null,"project_id": string,"questions": NonNullable<Json>,"replace_human": boolean,"retry_of": string | null,"stage": string,"started_at": string | null,"started_by": string,"status": string,"steps": NonNullable<Json>,"updated_at": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"created_at"?: string,"error_code"?: string | null,"feedback"?: string | null,"finished_at"?: string | null,"id"?: string,"inngest_run_id"?: string | null,"model"?: string | null,"over_cap_confirmed_at"?: string | null,"over_cap_confirmed_by"?: string | null,"project_id": string,"questions"?: NonNullable<Json>,"replace_human"?: boolean,"retry_of"?: string | null,"stage": string,"started_at"?: string | null,"started_by": string,"status"?: string,"steps"?: NonNullable<Json>,"updated_at"?: string,"workspace_id": string
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"created_at"?: string,"error_code"?: string | null,"feedback"?: string | null,"finished_at"?: string | null,"id"?: string,"inngest_run_id"?: string | null,"model"?: string | null,"over_cap_confirmed_at"?: string | null,"over_cap_confirmed_by"?: string | null,"project_id"?: string,"questions"?: NonNullable<Json>,"replace_human"?: boolean,"retry_of"?: string | null,"stage"?: string,"started_at"?: string | null,"started_by"?: string,"status"?: string,"steps"?: NonNullable<Json>,"updated_at"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "stage_runs_over_cap_confirmed_by_members_id_fk"
      columns: ["over_cap_confirmed_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "stage_runs_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "stage_runs_retry_of_fkey"
      columns: ["retry_of"]
isOneToOne: false
      referencedRelation: "stage_runs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "stage_runs_started_by_members_id_fk"
      columns: ["started_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "stage_runs_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"toolkit_candidates": {
                  Row: {
                    "created_at": string,"id": string,"mechanism": string | null,"name": string,"project_id": string,"source_id": string,"updated_at": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"mechanism"?: string | null,"name": string,"project_id": string,"source_id": string,"updated_at"?: string,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"mechanism"?: string | null,"name"?: string,"project_id"?: string,"source_id"?: string,"updated_at"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "toolkit_candidates_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "toolkit_candidates_source_id_sources_id_fk"
      columns: ["source_id"]
isOneToOne: false
      referencedRelation: "sources"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "toolkit_candidates_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"toolkit_versions": {
                  Row: {
                    "created_at": string,"file_name": string,"id": string,"number": number,"principle_count": number,"updated_at": string,"uploaded_by": string,"warnings": NonNullable<Json>,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"file_name": string,"id"?: string,"number": number,"principle_count": number,"updated_at"?: string,"uploaded_by": string,"warnings"?: NonNullable<Json>,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"file_name"?: string,"id"?: string,"number"?: number,"principle_count"?: number,"updated_at"?: string,"uploaded_by"?: string,"warnings"?: NonNullable<Json>,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "toolkit_versions_uploaded_by_members_id_fk"
      columns: ["uploaded_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "toolkit_versions_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"uploads": {
                  Row: {
                    "created_at": string,"file_name": string,"id": string,"kind": string,"meta": NonNullable<Json>,"mime": string,"project_id": string,"size_bytes": number,"storage_path": string,"updated_at": string,"uploaded_by": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"file_name": string,"id"?: string,"kind": string,"meta"?: NonNullable<Json>,"mime": string,"project_id": string,"size_bytes": number,"storage_path": string,"updated_at"?: string,"uploaded_by": string,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"file_name"?: string,"id"?: string,"kind"?: string,"meta"?: NonNullable<Json>,"mime"?: string,"project_id"?: string,"size_bytes"?: number,"storage_path"?: string,"updated_at"?: string,"uploaded_by"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "uploads_project_id_projects_id_fk"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "uploads_uploaded_by_members_id_fk"
      columns: ["uploaded_by"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "uploads_workspace_id_workspaces_id_fk"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"workspaces": {
                  Row: {
                    "agency_services": (string)[],"cost_cap_gbp": number,"created_at": string,"default_toolkit_version_id": string | null,"gbp_per_usd": number,"id": string,"model_prices": NonNullable<Json>,"name": string,"sector_flag_list": (string)[],"sector_refuse_list": (string)[],"stage_models": NonNullable<Json>,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agency_services"?: (string)[],"cost_cap_gbp"?: number,"created_at"?: string,"default_toolkit_version_id"?: string | null,"gbp_per_usd"?: number,"id"?: string,"model_prices"?: NonNullable<Json>,"name": string,"sector_flag_list"?: (string)[],"sector_refuse_list"?: (string)[],"stage_models"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Update: {
                    "agency_services"?: (string)[],"cost_cap_gbp"?: number,"created_at"?: string,"default_toolkit_version_id"?: string | null,"gbp_per_usd"?: number,"id"?: string,"model_prices"?: NonNullable<Json>,"name"?: string,"sector_flag_list"?: (string)[],"sector_refuse_list"?: (string)[],"stage_models"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "workspaces_default_toolkit_version_id_toolkit_versions_id_fk"
      columns: ["default_toolkit_version_id"]
isOneToOne: false
      referencedRelation: "toolkit_versions"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "add_email":
{ Args: { "p_html": string,"p_parts": Json,"p_project": string,"p_source": string,"p_subject": string,"p_upload": string }; Returns: string
                           },
"add_node":
{ Args: { "p_body": string,"p_links": (string)[],"p_project": string,"p_title": string,"p_type": string }; Returns: string
                           },
"allowed_workspace_for":
{ Args: { "email": string }; Returns: string
                           },
"approve_checkpoint":
{ Args: { "p_project": string,"p_selection"?: (string)[],"p_stage": string }; Returns: string
                           },
"approve_objectives":
{ Args: { "p_project": string }; Returns: string
                           },
"can_access_upload":
{ Args: { "object_name": string }; Returns: boolean
                           },
"can_connect":
{ Args: { "p_from": string,"p_to": string }; Returns: boolean
                           },
"cancel_stage":
{ Args: { "p_run": string }; Returns: undefined
                           },
"confirm_over_cap":
{ Args: { "p_run": string }; Returns: string
                           },
"connect_nodes":
{ Args: { "p_from": string,"p_to": string }; Returns: string
                           },
"delete_node":
{ Args: { "p_node": string }; Returns: number
                           },
"disconnect_edge":
{ Args: { "p_edge": string }; Returns: undefined
                           },
"is_admin":
{ Args: { "ws": string }; Returns: boolean
                           },
"is_email_allowed":
{ Args: { "email": string }; Returns: boolean
                           },
"is_member":
{ Args: { "ws": string }; Returns: boolean
                           },
"mark_downstream_stale":
{ Args: { "p_from": (string)[] }; Returns: number
                           },
"mark_email_outputs_stale":
{ Args: { "p_project": string }; Returns: undefined
                           },
"merge_nodes":
{ Args: { "p_nodes": (string)[],"p_title": string }; Returns: string
                           },
"move_assets":
{ Args: { "p_project": string,"p_to": string,"p_uploads": (string)[] }; Returns: string
                           },
"raise_project_cap":
{ Args: { "p_cap": number,"p_project": string }; Returns: string
                           },
"record_override":
{ Args: { "p_node": string,"p_reason": string }; Returns: string
                           },
"remove_email":
{ Args: { "p_email": string }; Returns: undefined
                           },
"replace_email":
{ Args: { "p_email": string,"p_html": string,"p_parts": Json,"p_source": string,"p_subject": string,"p_upload": string }; Returns: string
                           },
"restore_node":
{ Args: { "p_node": string }; Returns: undefined
                           },
"retry_ethics":
{ Args: { "p_project": string }; Returns: string
                           },
"retry_research":
{ Args: { "p_run": string,"p_synthesis_only": boolean }; Returns: string
                           },
"save_research_questions":
{ Args: { "p_origin"?: string,"p_project": string,"p_questions": (string)[] }; Returns: undefined
                           },
"save_toolkit_version":
{ Args: { "p_file_name": string,"p_principles": Json,"p_relations": Json,"p_warnings": Json }; Returns: {
              "version_id": string,"version_number": number
            }[]
                           },
"send_back_research":
{ Args: { "p_feedback": string,"p_project": string,"p_replace_human": boolean }; Returns: string
                           },
"set_member_active":
{ Args: { "is_active": boolean,"member_id": string }; Returns: undefined
                           },
"set_member_role":
{ Args: { "member_id": string,"new_role": string }; Returns: undefined
                           },
"stage_is_running":
{ Args: { "p_project": string,"p_stage": string }; Returns: boolean
                           },
"start_stage":
{ Args: { "p_project": string,"p_stage": string }; Returns: string
                           },
"trace_path":
{ Args: { "p_node": string }; Returns: string[]
                           },
"update_node":
{ Args: { "p_body": string,"p_node": string,"p_title": string,"p_version": number }; Returns: number
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
