import { strengthTagMeta } from "@/components/canvas/StrengthTag.meta";
import { buttonMeta } from "@/components/ui/button.meta";
import { statusCircleMeta } from "@/components/ui/status-circle.meta";
import type { ComponentMeta } from "./schema";

/**
 * Every component description, in one place (the one canonical list). Add a component here when
 * its *.meta.ts is written; a test fails if a meta file exists that isn't listed.
 */
export const registry: ComponentMeta[] = [buttonMeta, statusCircleMeta, strengthTagMeta];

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
