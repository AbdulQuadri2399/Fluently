import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { EmailRenderFns } from "@/components/email/EmailRenderSection";
import type { EmailAuditFns } from "@/components/email/EmailAuditSection";
import { EmailPanel, type ReplaceEmailFns } from "@/components/email/EmailPanel";
import { emailCopy as c } from "@/components/email/copy";
import { canvasCopy as cc } from "@/components/canvas/copy";
import type { EmailAuditView } from "@/lib/audit/service";
import { splitEmail } from "@/lib/email/parts";
import type { Measured } from "@/lib/email/measure";
import type { EmailRenderView } from "@/lib/email/renderService";
import { readFileSync } from "node:fs";

// An email card's panel (AC31.4, AC31.5, DS33): the phone view, prepared without asking, then
// Overview / Email / About tabs, and Replace email.
const html = readFileSync("fixtures/emails/welcome.html", "utf8");
const parts = splitEmail(html, "Welcome to Examplebank");

const measured = (over: Partial<Measured> = {}): Measured => ({
  imagesOn: false,
  layoutWidth: 608,
  responsive: false,
  zoom: 0.6,
  fullHeight: 1300,
  foldPx: 580,
  links: [
    {
      text: "Verify my identity",
      href: parts.ctas[0]!.href,
      kind: "button",
      primary: true,
      top: 300,
      aboveFold: true,
      width: 120,
      height: 30,
      tapTargetOk: false,
      contrast: { ratio: 6.3, passes: true },
    },
  ],
  textContrast: { samples: 10, failing: 0, lowest: null },
  colours: { text: ["#222222"], background: ["#ffffff"] },
  images: { count: 1, withoutAlt: 1 },
  preheader: { present: true, length: 52 },
  words: 80,
  ...over,
});
const view = (m = measured()): EmailRenderView => ({
  id: "r1",
  images: false,
  url: "https://signed.test/pic.png",
  width: 375,
  height: 800,
  measured: m,
  renderedAt: new Date().toISOString(),
});

const fns = (loaded: EmailRenderView | null, rendered?: EmailRenderView): EmailRenderFns => ({
  load: vi.fn(async () => loaded),
  render: vi.fn(async () =>
    rendered
      ? { ok: true as const, data: rendered }
      : { ok: false as const, code: "unavailable" as const },
  ),
});
const audited: EmailAuditView = {
  status: "done",
  errorCode: null,
  shortlist: [],
  droppedCount: 0,
  usedImage: true,
  usedMeasured: true,
  finishedAt: new Date().toISOString(),
  findings: [],
};
const auditFns = (view: EmailAuditView | null = null): EmailAuditFns => ({
  load: vi.fn(async () => view),
  start: vi.fn(async () => ({ ok: true as const, data: { started: true as const } })),
});
const replaceFns = (): ReplaceEmailFns => ({
  replacePaste: vi.fn(async () => ({ ok: true as const, data: { id: "e1" } })),
  replaceFile: vi.fn(async () => ({ ok: true as const, data: { id: "e1" } })),
});
const preview = { id: "e1", subject: "Welcome to Examplebank", html, parts };
const detail = { id: "e1", source: "paste", parts, imagesLoaded: false };

function show({
  f = fns(view()),
  audit = auditFns(),
  replace,
  loadPreview = async () => preview,
  rev = 0,
  onReplaced = () => {},
}: {
  f?: EmailRenderFns;
  audit?: EmailAuditFns;
  replace?: ReplaceEmailFns;
  loadPreview?: () => Promise<typeof preview | null>;
  rev?: number;
  onReplaced?: () => void;
} = {}) {
  const el = (r: number) => (
    <EmailPanel
      detail={detail}
      rev={r}
      render={f}
      audit={audit}
      loadPreview={loadPreview}
      replace={replace}
      onReplaced={onReplaced}
      locked={false}
      tabsLabel={cc.inspector.tabs}
      overviewLabel={cc.inspector.overview}
      emailLabel={cc.inspector.email}
      aboutLabel={cc.inspector.about}
      about={<p>About this card</p>}
    />
  );
  const utils = render(el(rev));
  return { ...utils, setRev: (r: number) => utils.rerender(el(r)) };
}
const frame = () =>
  screen.getByTitle(c.preview.frameTitle("Welcome to Examplebank")) as HTMLIFrameElement;
const tab = (name: string) => userEvent.click(screen.getByRole("tab", { name }));

beforeEach(() => localStorage.clear());

describe("email panel: phone view", () => {
  it("shows the live email in one phone", async () => {
    show();
    await waitFor(() => expect(frame()).toBeInTheDocument());
    expect(screen.getByTestId("phone-frame")).toContainElement(frame());
    expect(screen.getAllByTestId("phone-frame")).toHaveLength(1);
    expect(frame().getAttribute("sandbox")).toBe("allow-same-origin");
    expect(frame().getAttribute("srcdoc")).toContain("Welcome to Examplebank");
    expect(frame().getAttribute("srcdoc")).toContain("data-fold");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    // no render button: it's prepared without asking
    expect(screen.queryByRole("button", { name: /render/i })).not.toBeInTheDocument();
  });

  it("prepares the phone view by itself when there isn't one", async () => {
    const f = fns(null, view());
    show({ f });
    await waitFor(() => expect(f.render).toHaveBeenCalledWith("e1", false));
    expect(f.render).toHaveBeenCalledTimes(1);
    // the technical checks from it show in the Overview
    expect(await screen.findByText(c.checks.shrunk(608))).toBeInTheDocument();
  });

  it("offers Try again when it can't be prepared, and doesn't loop", async () => {
    const f = fns(null);
    show({ f });
    expect(await screen.findByText(c.render.prepareFailed)).toBeInTheDocument();
    expect(f.render).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: c.render.tryAgain }));
    await waitFor(() => expect(f.render).toHaveBeenCalledTimes(2));
  });

  it("says so when the email can't be loaded", async () => {
    show({ loadPreview: async () => null });
    expect(await screen.findByText(c.preview.failed)).toBeInTheDocument();
  });

  it("the images switch prepares the other view", async () => {
    const f = fns(view());
    show({ f });
    await waitFor(() => expect(frame()).toBeInTheDocument());
    expect(screen.getByText(c.render.imagesOff)).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText(new RegExp(c.render.imagesLabel)));
    expect(f.load).toHaveBeenLastCalledWith("e1", true);
    expect(await screen.findByText(c.render.imagesOn)).toBeInTheDocument();
    expect(frame().getAttribute("srcdoc")).toContain("img-src data: https:");
  });
});

describe("email panel: tabs", () => {
  it("opens on Overview, with the technical checks in plain words", async () => {
    show({
      f: fns(
        view(
          measured({
            responsive: true,
            textContrast: { samples: 8, failing: 2, lowest: { snippet: "Fine print", ratio: 2.1 } },
          }),
        ),
      ),
    });
    expect(screen.getByRole("tab", { name: cc.inspector.overview })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const attention = await screen.findByRole("region", { name: c.overview.needsAttention });
    expect(
      await within(attention).findByText(c.checks.contrastBad(2, 8, "Fine print", 2.1)),
    ).toBeInTheDocument();
    expect(within(attention).getByText(c.checks.tapBad(1))).toBeInTheDocument();
    expect(within(attention).getByText(c.checks.altBad(1, 1))).toBeInTheDocument();
    // the old jargon is gone
    expect(screen.queryByText(c.render.measured)).not.toBeInTheDocument();
  });

  it("Email tab: parts once, buttons and colours folded", async () => {
    show();
    await tab(cc.inspector.email);
    const parts = screen.getByRole("region", { name: c.parts.title });
    expect(within(parts).getByText(c.parts.preheader)).toBeInTheDocument();
    expect(within(parts).queryByText(c.parts.buttons)).not.toBeInTheDocument();
    expect(screen.queryByText("#222222")).not.toBeInTheDocument();
    const colours = await screen.findByRole("region", { name: c.overview.colours });
    await userEvent.click(within(colours).getByRole("button", { name: /Colours/ }));
    expect(screen.getByText("#222222")).toBeInTheDocument();
    const links = screen.getByRole("region", { name: c.overview.buttonsAndLinks });
    await userEvent.click(within(links).getByRole("button", { name: /Buttons and links/ }));
    expect(within(links).getByText("Verify my identity")).toBeInTheDocument();
    expect(within(links).getByText(c.render.smallTap)).toBeInTheDocument();
  });

  it("About tab shows what the frame gives it, and the choice is remembered", async () => {
    const { unmount } = show();
    await tab(cc.inspector.about);
    expect(screen.getByText("About this card")).toBeInTheDocument();
    unmount();
    show();
    expect(screen.getByRole("tab", { name: cc.inspector.about })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
});

describe("email panel: replace email", () => {
  it("replaces by paste, then prepares the new version and runs the audit again", async () => {
    const replace = replaceFns();
    const audit = auditFns(audited);
    const f = fns(view());
    const onReplaced = vi.fn();
    const { setRev } = show({ replace, audit, f, onReplaced });
    await tab(cc.inspector.email);
    await userEvent.click(screen.getByRole("button", { name: c.replace.button }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(c.replace.title)).toBeInTheDocument();
    expect(within(dialog).getByText(c.replace.body)).toBeInTheDocument();
    await userEvent.type(within(dialog).getByLabelText(c.subjectLabel), "New subject");
    await userEvent.click(within(dialog).getByLabelText(c.htmlLabel));
    await userEvent.paste("<p>New version</p>");
    await userEvent.click(within(dialog).getByRole("button", { name: c.replace.submit }));
    await waitFor(() =>
      expect(replace.replacePaste).toHaveBeenCalledWith("e1", "New subject", "<p>New version</p>"),
    );
    expect(onReplaced).toHaveBeenCalled();
    // The frame bumps the version: the phone view loads again, then the audit restarts.
    setRev(1);
    await waitFor(() => expect(audit.start).toHaveBeenCalledWith("e1"));
  });

  it("doesn't start an audit nobody had run", async () => {
    const replace = replaceFns();
    const audit = auditFns(null);
    const { setRev } = show({ replace, audit });
    await tab(cc.inspector.email);
    await userEvent.click(screen.getByRole("button", { name: c.replace.button }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText(c.subjectLabel), "S");
    await userEvent.click(within(dialog).getByLabelText(c.htmlLabel));
    await userEvent.paste("<p>x</p>");
    await userEvent.click(within(dialog).getByRole("button", { name: c.replace.submit }));
    await waitFor(() => expect(replace.replacePaste).toHaveBeenCalled());
    setRev(1);
    await new Promise((r) => setTimeout(r, 50));
    expect(audit.start).not.toHaveBeenCalled();
  });
});

describe("panel tabs (DS33)", () => {
  it("a tab clicked before another appears stays chosen", async () => {
    const { PanelTabs } = await import("@/components/canvas/Panel");
    const about = { value: "about", label: "About", content: <p>about body</p> };
    const sources = { value: "sources", label: "Sources", content: <p>sources body</p> };
    const { rerender } = render(<PanelTabs label="Card details" tabs={[about]} />);
    await userEvent.click(screen.getByRole("tab", { name: "About" }));
    rerender(<PanelTabs label="Card details" tabs={[sources, about]} />);
    expect(screen.getByRole("tab", { name: "About" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("about body")).toBeInTheDocument();
  });
});
