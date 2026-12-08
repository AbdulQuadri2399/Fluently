import { FOLD_PX } from "./fold";
import type { Measured } from "./measure";

/** One technical check from the phone render, in plain words (DS33). */
export type PhoneCheck = { key: string; ok: boolean; text: string };

export type PhoneCheckCopy = {
  fits: string;
  shrunk: (px: number) => string;
  contrastOk: (n: number) => string;
  contrastBad: (failing: number, samples: number, lowest: string, ratio: number) => string;
  tapOk: string;
  tapBad: (n: number) => string;
  foldOk: string;
  foldBad: string;
  preheaderOk: (n: number) => string;
  preheaderMissing: string;
  altOk: (n: number) => string;
  altBad: (missing: number, n: number) => string;
  length: (words: number, screens: number) => string;
};

/**
 * DS33: the measured facts of a render as a checklist, so the panel can show the problems under
 * "Needs attention" and fold the passes away. Length is information, never a problem.
 */
export function phoneChecks(m: Measured, c: PhoneCheckCopy): PhoneCheck[] {
  const checks: PhoneCheck[] = [];
  checks.push({
    key: "width",
    ok: m.responsive,
    text: m.responsive ? c.fits : c.shrunk(m.layoutWidth),
  });
  const lowest = m.textContrast.lowest;
  checks.push({
    key: "contrast",
    ok: m.textContrast.failing === 0,
    text:
      m.textContrast.failing && lowest
        ? c.contrastBad(
            m.textContrast.failing,
            m.textContrast.samples,
            lowest.snippet,
            lowest.ratio,
          )
        : c.contrastOk(m.textContrast.samples),
  });
  const buttons = m.links.filter((l) => l.kind === "button");
  if (buttons.length) {
    const small = buttons.filter((b) => !b.tapTargetOk).length;
    checks.push({ key: "tap", ok: small === 0, text: small ? c.tapBad(small) : c.tapOk });
  }
  const main = m.links.find((l) => l.primary) ?? buttons[0];
  if (main)
    checks.push({ key: "fold", ok: main.aboveFold, text: main.aboveFold ? c.foldOk : c.foldBad });
  checks.push({
    key: "preheader",
    ok: m.preheader.present,
    text: m.preheader.present ? c.preheaderOk(m.preheader.length) : c.preheaderMissing,
  });
  if (m.images.count)
    checks.push({
      key: "alt",
      ok: m.images.withoutAlt === 0,
      text: m.images.withoutAlt
        ? c.altBad(m.images.withoutAlt, m.images.count)
        : c.altOk(m.images.count),
    });
  checks.push({
    key: "length",
    ok: true,
    text: c.length(m.words, Math.max(1, Math.round(m.fullHeight / FOLD_PX))),
  });
  return checks;
}
