// Lists what in a component file stops it passing the design-system checker's code rules.
import { readFileSync } from "node:fs";
import { kebab } from "./ds-componentize";
const PURPOSE_CLASS =
  /(?<![\w-])(?:(?:bg|text|border(?:-[trblxyse])?|outline|ring|ring-offset|fill|stroke|divide|decoration|caret|accent|from|via|to|placeholder)-(?:paper|canvas|surface|soft|line-strong|line|field|wire|ink|muted|action-hover|action|on-action|ok-bg|ok|warn-bg|warn|bad-bg|bad-hover|bad|info-bg|info)|shadow-elev-[12])(?![\w-])/g;
for (let i = 2; i < process.argv.length; i += 2) {
  const file = process.argv[i]!;
  const prefix = kebab(process.argv[i + 1]!);
  const src = readFileSync(file, "utf8");
  const bad = [
    ...(src.match(PURPOSE_CLASS) ?? []),
    ...(src.match(/#[0-9a-f]{3,8}\b|rgba?\(/gi) ?? []),
    ...(src.match(/--[a-z][a-z0-9-]*/g) ?? []).filter((v) => !v.startsWith(`--${prefix}-`)),
  ];
  console.log(`${process.argv[i + 1]}: ${bad.length ? [...new Set(bad)].join(", ") : "clean"}`);
}
