// Writes design-system/metadata/index.json from the registry. Run: pnpm tsx scripts/build-ds-index.ts
// (pnpm test fails if the file is out of date.)
import { writeFileSync } from "node:fs";
import { buildIndex } from "../lib/design-system/registry";

const index = {
  $description: "Fluently design system: component index for AI agents. Generated; do not edit.",
  components: buildIndex(),
};
writeFileSync("design-system/metadata/index.json", `${JSON.stringify(index, null, 2)}\n`);
console.log(`Wrote ${index.components.length} component(s).`);
