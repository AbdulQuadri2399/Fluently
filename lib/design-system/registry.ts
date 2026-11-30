import { treeCardMeta } from "@/components/canvas/NodeCard.meta";
import { findingsListMeta } from "@/components/email/EmailAuditSection.meta";
import { citationMarkerMeta } from "@/components/report/CitationMarker.meta";
import { dialogMeta } from "@/components/ui/dialog.meta";
import { textFieldMeta } from "@/components/ui/input.meta";
import { tableMeta } from "@/components/ui/table.meta";
import { textAreaMeta } from "@/components/ui/textarea.meta";
import { toastMeta } from "@/components/ui/toaster.meta";
import { strengthTagMeta } from "@/components/canvas/StrengthTag.meta";
import { buttonMeta } from "@/components/ui/button.meta";
import { statusCircleMeta } from "@/components/ui/status-circle.meta";
import type { ComponentMeta } from "./schema";

/**
 * Every component description, in one place (the one canonical list). Add a component here when
 * its *.meta.ts is written; a test fails if a meta file exists that isn't listed.
 */
export const registry: ComponentMeta[] = [
  buttonMeta,
  statusCircleMeta,
  strengthTagMeta,
  treeCardMeta,
  textFieldMeta,
  textAreaMeta,
  dialogMeta,
  toastMeta,
  tableMeta,
  findingsListMeta,
  citationMarkerMeta,
];

/** The short list agents scan first (design-system/metadata/index.json). */
export function buildIndex(metas: ComponentMeta[] = registry) {
  return metas
    .map((m) => ({
      name: m.component.name,
      category: m.component.category,
      type: m.component.type,
      status: m.component.status,
      priority: m.aiHints.priority,
      description: m.component.description,
      path: m.component.path,
      metadata: m.component.path.replace(/\.tsx$/, ".meta.ts"),
      tokens: m.component.path.replace(/\.tsx$/, ".tokens.json"),
      keywords: m.aiHints.keywords,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
