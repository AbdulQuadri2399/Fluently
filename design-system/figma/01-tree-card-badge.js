// Figma build step 1 (DS23): component tokens for the last six components, Badge, Tree card, Stack and Caret icons.
// Run through the Figma connection (use_figma) on file jLDwmUpSnwX019a790mYwh. Safe to re-run: stops if the section exists.
const page = await figma.getNodeByIdAsync("2:186");
if (page?.type !== "PAGE") return { err: "page" };
await figma.setCurrentPageAsync(page);
if (page.findOne((x) => x.type === "SECTION" && x.name === "Tree card"))
  return { abort: "Tree card exists" };
const P = {
  page: "VariableID:2:68",
  canvas: "VariableID:2:70",
  surface: "VariableID:2:72",
  subtle: "VariableID:2:74",
  overlay: "VariableID:2:76",
  hair: "VariableID:2:78",
  strong: "VariableID:2:80",
  ink: "VariableID:2:84",
  muted: "VariableID:2:86",
  acc: "VariableID:2:94",
  accs: "VariableID:2:96",
  ok: "VariableID:2:98",
  okb: "VariableID:2:100",
  warn: "VariableID:2:102",
  warnb: "VariableID:2:104",
  bad: "VariableID:2:106",
  badb: "VariableID:2:108",
  wire: "VariableID:2:112",
  rsm: "VariableID:2:124",
  rmd: "VariableID:2:125",
  rlg: "VariableID:2:126",
  rxl: "VariableID:2:127",
  rfull: "VariableID:2:128",
  rxs: "VariableID:2:123",
  s2: "VariableID:2:130",
  s3: "VariableID:2:131",
  s6: "VariableID:2:134",
  dialog: "VariableID:2:144",
  dim: "VariableID:2:150",
};
const comp = (await figma.variables.getLocalVariableCollectionsAsync()).find(
  (c) => c.name === "Component",
);
const mid = comp.modes[0].modeId;
const existing = new Set(
  (await figma.variables.getLocalVariablesAsync())
    .filter((v) => v.variableCollectionId === comp.id)
    .map((v) => v.name),
);
const F = ["FRAME_FILL", "SHAPE_FILL"],
  TX = ["TEXT_FILL", "SHAPE_FILL"],
  ST = ["STROKE_COLOR"],
  R = ["CORNER_RADIUS"],
  GP = ["GAP"];
const defs = [
  ["tree-card/bg", P.surface, F],
  ["tree-card/fg", P.ink, TX],
  ["tree-card/muted", P.muted, TX],
  ["tree-card/border", P.hair, ST],
  ["tree-card/subtle", P.subtle, F],
  ["tree-card/selected", P.ink, ST],
  ["tree-card/halo", P.hair, ["EFFECT_COLOR"]],
  ["tree-card/error", P.bad, [...TX, "STROKE_COLOR"]],
  ["tree-card/attention", P.warn, TX],
  ["tree-card/attention-bg", P.warnb, F],
  ["tree-card/error-bg", P.badb, F],
  ["tree-card/info", P.acc, TX],
  ["tree-card/info-bg", P.accs, F],
  ["tree-card/neutral-bg", P.canvas, F],
  ["tree-card/handle", P.wire, F],
  ["tree-card/spinner-track", P.strong, ["SHAPE_FILL", "STROKE_COLOR"]],
  ["tree-card/spinner-arc", P.ink, ["SHAPE_FILL", "STROKE_COLOR"]],
  ["tree-card/dimmed-opacity", P.dim, ["OPACITY"], "FLOAT"],
  ["dialog/overlay", P.overlay, F],
  ["dialog/bg", P.surface, F],
  ["dialog/fg", P.ink, TX],
  ["dialog/muted", P.muted, TX],
  ["dialog/radius", P.rxl, R, "FLOAT"],
  ["dialog/padding", P.s6, GP, "FLOAT"],
  ["dialog/max-width", P.dialog, ["WIDTH_HEIGHT"], "FLOAT"],
  ["toast/bg", P.surface, F],
  ["toast/fg", P.ink, TX],
  ["toast/border", P.hair, ST],
  ["toast/radius", P.rmd, R, "FLOAT"],
  ["table/border", P.hair, ST],
  ["table/row-hover", P.subtle, F],
  ["table/head-fg", P.muted, TX],
  ["table/cell-padding-x", P.s3, GP, "FLOAT"],
  ["table/cell-padding-y", P.s2, GP, "FLOAT"],
  ["findings-list/fg", P.ink, TX],
  ["findings-list/muted", P.muted, TX],
  ["findings-list/border", P.hair, ST],
  ["findings-list/error", P.bad, TX],
  ["findings-list/radius", P.rsm, R, "FLOAT"],
  ["citation-marker/fg", P.acc, TX],
  ["citation-marker/card-bg", P.surface, F],
  ["citation-marker/card-fg", P.ink, TX],
  ["citation-marker/card-muted", P.muted, TX],
  ["citation-marker/card-border", P.hair, ST],
  ["citation-marker/card-radius", P.rlg, R, "FLOAT"],
  ["citation-marker/glow", P.accs, F],
];
const V = {};
for (const [n, tg, sc, t] of defs) {
  if (existing.has(n)) continue;
  const v = figma.variables.createVariable(n, comp, t || "COLOR");
  v.setValueForMode(mid, { type: "VARIABLE_ALIAS", id: tg });
  v.scopes = sc;
  v.setVariableCodeSyntax("WEB", `var(--${n.replace(/\//g, "-")})`);
  V[n] = v;
}
const paint = (v) =>
  figma.variables.setBoundVariableForPaint(
    { type: "SOLID", color: { r: 0, g: 0, b: 0 } },
    "color",
    v,
  );
const pv = async (id) => paint(await figma.variables.getVariableByIdAsync(id));
const radius = (n, v) => {
  for (const r of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"])
    n.setBoundVariable(r, v);
};
const TS = {
  cap: "S:68c6d160e02b8b0f41fdd078d30d2499e45fa609,",
  small: "S:caf1d1bcbb7d29275bd14a2ded746c8d3040666a,",
  smallStrong: "S:6d953e18626548cc3f68af267a37797b0a2d5f4c,",
};
for (const s of ["Regular", "Medium", "SemiBold"])
  await figma.loadFontAsync({ family: "Geist", style: s });
const txt = async (name, style, chars, fill, font) => {
  const t = figma.createText();
  t.name = name;
  await t.setTextStyleIdAsync(style);
  if (font) t.fontName = { family: "Geist", style: font };
  t.characters = chars;
  t.fills = [fill];
  return t;
};
const al = (dir, o = {}) => {
  const f = figma.createAutoLayout(dir, o);
  f.fills = [];
  return f;
};
// ---- Badge
const bdefs = [
  ["Kind=Status warn", P.warnb, P.warn, "Friction"],
  ["Kind=Status ok", P.okb, P.ok, "Working well"],
  ["Kind=Status bad", P.badb, P.bad, "Failed"],
  ["Kind=Status info", P.accs, P.acc, "Overridden"],
  ["Kind=Type", P.canvas, P.muted, "Content"],
];
const bc = [];
for (const [n, bg, fg, w] of bdefs) {
  const c = figma.createComponent();
  c.name = n;
  c.layoutMode = "HORIZONTAL";
  c.primaryAxisSizingMode = "AUTO";
  c.counterAxisSizingMode = "AUTO";
  c.counterAxisAlignItems = "CENTER";
  c.paddingLeft = c.paddingRight = 8;
  c.paddingTop = c.paddingBottom = 1;
  c.fills = [await pv(bg)];
  radius(c, await figma.variables.getVariableByIdAsync(n === "Kind=Type" ? P.rxs : P.rfull));
  const t = await txt("Label", TS.cap, w, await pv(fg), "Medium");
  c.appendChild(t);
  bc.push(c);
}
const badge = figma.combineAsVariants(bc, page);
badge.name = "Badge";
badge.layoutMode = "HORIZONTAL";
badge.itemSpacing = 12;
badge.paddingLeft = badge.paddingRight = badge.paddingTop = badge.paddingBottom = 24;
badge.fills = [];
badge.primaryAxisSizingMode = "AUTO";
badge.counterAxisSizingMode = "AUTO";
badge.description =
  "Status pill (warn, ok, bad, info: rounded, always with words) or type badge (4 px corners, no icon). Not agent-ready in code yet: bound to purpose colours directly until badge.tokens.json exists. Code: components/ui/badge.tsx";
// ---- icons
const icon = (name, d) => {
  const c = figma.createComponent();
  c.name = name;
  c.resize(16, 16);
  c.fills = [];
  const g = figma.createNodeFromSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 256 256"><path d="${d}"/></svg>`,
  );
  const v = g.findOne((n) => n.type === "VECTOR");
  c.appendChild(v);
  v.x = 0;
  v.y = 0;
  v.resize(16, 16);
  v.constraints = { horizontal: "SCALE", vertical: "SCALE" };
  g.remove();
  return c;
};
const iStack = icon(
  "Icon/Stack",
  "M230.91,172A8,8,0,0,1,228,182.91l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,36,169.09l92,53.65,92-53.65A8,8,0,0,1,230.91,172ZM220,121.09l-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09ZM24,80a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,24,80Zm23.88,0L128,126.74,208.12,80,128,33.26Z",
);
iStack.findOne((n) => n.type === "VECTOR").fills = [paint(V["tree-card/muted"])];
iStack.description = 'Phosphor "Stack" (regular): Theme cards.';
const iCaret = icon(
  "Icon/Caret down",
  "M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z",
);
iCaret.findOne((n) => n.type === "VECTOR").fills = [paint(V["tree-card/muted"])];
iCaret.description = 'Phosphor "CaretDown" (regular): expand.';
// ---- Tree card
const sc = await figma.getNodeByIdAsync("4:58");
const circ = (n) => sc.children.find((c) => c.name === "State=" + n);
const strength = (await figma.getNodeByIdAsync("4:68")).children.find(
  (c) => c.name === "Level=High",
);
const badgeOf = (k) => badge.children.find((c) => c.name === k);
const states = [
  ["Up to date", "done"],
  ["Not run yet", "new"],
  ["Running", "running"],
  ["Out of date", "stale"],
  ["Selected", "done"],
  ["Failed", null],
  ["Dimmed", "done"],
];
const cards = [];
for (const [st, cs] of states) {
  const c = figma.createComponent();
  c.name = "State=" + st;
  c.layoutMode = "VERTICAL";
  c.primaryAxisSizingMode = "AUTO";
  c.counterAxisSizingMode = "FIXED";
  c.resize(280, 80);
  c.itemSpacing = 10;
  c.paddingLeft = c.paddingRight = c.paddingTop = c.paddingBottom = 12;
  c.fills = [paint(V["tree-card/bg"])];
  radius(c, await figma.variables.getVariableByIdAsync(P.rmd));
  c.strokes = [
    paint(
      V[
        st === "Selected"
          ? "tree-card/selected"
          : st === "Failed"
            ? "tree-card/error"
            : "tree-card/border"
      ],
    ),
  ];
  c.strokeWeight = 1;
  c.strokeAlign = "INSIDE";
  if (st === "Selected") {
    const e = figma.variables.setBoundVariableForEffect(
      {
        type: "DROP_SHADOW",
        color: { r: 0.9, g: 0.88, b: 0.84, a: 1 },
        offset: { x: 0, y: 0 },
        radius: 0,
        spread: 3,
        visible: true,
        blendMode: "NORMAL",
      },
      "color",
      V["tree-card/halo"],
    );
    c.effects = [e];
  }
  if (st === "Dimmed") c.setBoundVariable("opacity", V["tree-card/dimmed-opacity"]);
  const row = al("HORIZONTAL", { name: "Row", itemSpacing: 12 });
  c.appendChild(row);
  row.layoutSizingHorizontal = "FILL";
  const box = figma.createFrame();
  box.name = "Type icon";
  box.resize(30, 30);
  box.layoutMode = "HORIZONTAL";
  box.primaryAxisAlignItems = "CENTER";
  box.counterAxisAlignItems = "CENTER";
  box.fills = [paint(V["tree-card/subtle"])];
  box.strokes = [paint(V["tree-card/border"])];
  box.strokeWeight = 1;
  radius(box, await figma.variables.getVariableByIdAsync(P.rsm));
  row.appendChild(box);
  if (st === "Running") {
    const sp = figma.createFrame();
    sp.name = "Spinner";
    sp.resize(14, 14);
    sp.fills = [];
    const tr = figma.createEllipse();
    tr.resize(14, 14);
    tr.fills = [];
    tr.strokes = [paint(V["tree-card/spinner-track"])];
    tr.strokeWeight = 2;
    tr.strokeAlign = "INSIDE";
    sp.appendChild(tr);
    const arc = figma.createEllipse();
    arc.resize(14, 14);
    arc.arcData = { startingAngle: -1.57, endingAngle: 0, innerRadius: 0.71 };
    arc.fills = [paint(V["tree-card/spinner-arc"])];
    sp.appendChild(arc);
    box.appendChild(sp);
  } else box.appendChild(iStack.createInstance());
  const col = al("VERTICAL", { name: "Text", itemSpacing: 2 });
  row.appendChild(col);
  col.layoutSizingHorizontal = "FILL";
  const title = await txt(
    "Title",
    TS.small,
    "Reminder lands after the sale has ended",
    paint(V["tree-card/fg"]),
    "SemiBold",
  );
  col.appendChild(title);
  title.layoutSizingHorizontal = "FILL";
  title.textAutoResize = "HEIGHT";
  const sum = await txt(
    "Summary",
    TS.cap,
    "Theme · built from 4 findings",
    paint(V["tree-card/muted"]),
  );
  col.appendChild(sum);
  sum.layoutSizingHorizontal = "FILL";
  sum.textAutoResize = "HEIGHT";
  const tags = al("HORIZONTAL", { name: "Tags", itemSpacing: 4 });
  col.appendChild(tags);
  tags.paddingTop = 4;
  if (st === "Failed") {
    tags.appendChild(badgeOf("Kind=Status bad").createInstance());
  } else {
    tags.appendChild(strength.createInstance());
    if (st === "Running") {
      const b = al("HORIZONTAL", { name: "Running marker" });
      b.paddingLeft = b.paddingRight = 8;
      b.fills = [paint(V["tree-card/neutral-bg"])];
      b.cornerRadius = 999;
      const t = await txt("Label", TS.cap, "Running", paint(V["tree-card/fg"]), "Medium");
      b.appendChild(t);
      tags.appendChild(b);
    }
  }
  const side = al("VERTICAL", { name: "Status and expand", itemSpacing: 6 });
  side.counterAxisAlignItems = "CENTER";
  row.appendChild(side);
  if (cs) side.appendChild(circ(cs).createInstance());
  const exp = figma.createFrame();
  exp.name = "Expand";
  exp.resize(20, 20);
  exp.layoutMode = "HORIZONTAL";
  exp.primaryAxisAlignItems = "CENTER";
  exp.counterAxisAlignItems = "CENTER";
  exp.fills = [];
  const ci = iCaret.createInstance();
  exp.appendChild(ci);
  ci.resize(14, 14);
  side.appendChild(exp);
  if (st === "Out of date") {
    const m = al("HORIZONTAL", { name: "Out of date marker" });
    c.appendChild(m);
    m.layoutPositioning = "ABSOLUTE";
    m.paddingLeft = m.paddingRight = 8;
    m.fills = [paint(V["tree-card/attention-bg"])];
    m.strokes = [paint(V["tree-card/bg"])];
    m.strokeWeight = 1;
    m.cornerRadius = 999;
    const t = await txt("Label", TS.cap, "Out of date", paint(V["tree-card/attention"]), "Medium");
    m.appendChild(t);
    m.x = 280 - 40 - m.width;
    m.y = -10;
  }
  cards.push(c);
}
const tc = figma.combineAsVariants(cards, page);
tc.name = "Tree card";
const tp = tc.addComponentProperty("Title", "TEXT", "Reminder lands after the sale has ended");
const sp = tc.addComponentProperty("Summary", "TEXT", "Theme · built from 4 findings");
for (const c of tc.children) {
  c.findOne((n) => n.name === "Title").componentPropertyReferences = { characters: tp };
  c.findOne((n) => n.name === "Summary").componentPropertyReferences = { characters: sp };
}
tc.layoutMode = "HORIZONTAL";
tc.layoutWrap = "WRAP";
tc.resize(24 * 2 + 4 * 280 + 3 * 40, 400);
tc.primaryAxisSizingMode = "FIXED";
tc.counterAxisSizingMode = "AUTO";
tc.itemSpacing = 40;
tc.counterAxisSpacing = 48;
tc.paddingLeft = tc.paddingRight = 24;
tc.paddingTop = tc.paddingBottom = 32;
tc.fills = [];
tc.description =
  'One step of the solution tree: objective, email, theme, opportunity and so on. 280 px wide. Type icon left; title (2 lines max when collapsed) and summary; strength or confidence tag and markers; status circle above the expand arrow (DS17). States: Up to date, Not run yet, Running (spinner in the icon box, turning circle), Out of date (amber pill on the top edge plus half-filled circle; reason in the circle\'s tooltip), Selected (ink border plus 3 px halo), Failed (red border, "Failed" pill, no circle), Dimmed (35% when outside a trace). Arrives with a 200 ms rise of 6 px, 40 ms apart, at most 5 (DS19). Code: components/canvas/NodeCard.tsx';
const right = page.children
  .filter((n) => n.type === "SECTION")
  .reduce((m, n) => Math.max(m, n.x + n.width), 0);
const sec = figma.createSection();
sec.name = "Tree card";
page.appendChild(sec);
sec.appendChild(tc);
sec.appendChild(badge);
sec.appendChild(iStack);
sec.appendChild(iCaret);
tc.x = 40;
tc.y = 80;
badge.x = 40;
badge.y = tc.y + tc.height + 40;
iStack.x = badge.x + badge.width + 60;
iStack.y = badge.y + 28;
iCaret.x = iStack.x + 40;
iCaret.y = iStack.y;
sec.resizeWithoutConstraints(tc.width + 80, badge.y + badge.height + 60);
sec.x = right + 120;
sec.y = 0;
await sec.screenshot({ scale: 1 });
return {
  section: sec.id,
  treeCard: tc.id,
  badge: badge.id,
  icons: [iStack.id, iCaret.id],
  newVars: Object.keys(V).length,
};
