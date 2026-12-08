"use client";

import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/actions/result";
import type { Measured } from "@/lib/email/measure";
import type { EmailRenderView } from "@/lib/email/renderService";
import { emailCopy as c } from "./copy";
import { EmailPreviewFrame } from "./EmailPreview";
import { FRAME_W } from "./PhoneFrame";
import type { EmailPhone } from "./useEmailPhone";

export type EmailRenderFns = {
  load: (emailId: string, images: boolean) => Promise<EmailRenderView | null>;
  render: (emailId: string, images: boolean) => Promise<ActionResult<EmailRenderView>>;
};

/**
 * The phone view at the top of an email's panel (AC31.4, DS33): the email at phone width, and the
 * images switch. The render behind it is prepared without asking; only a failure needs a click.
 * What the render measured is shown as technical checks in the Overview tab, not here.
 */
export function EmailRenderSection({ phone }: { phone: EmailPhone }) {
  const { images, preview, status } = phone;
  return (
    <section aria-label={c.render.title} className="grid gap-3">
      {preview === undefined ? (
        <p className="text-caption text-(color:--measured-facts-muted)">{c.preview.loading}</p>
      ) : preview ? (
        <EmailPreviewFrame
          html={preview.html}
          subject={preview.subject}
          width={FRAME_W * 0.86}
          images={images}
        />
      ) : (
        <p className="text-caption text-(color:--measured-facts-bad)">{c.preview.failed}</p>
      )}
      <label className="flex items-start gap-2 text-caption">
        <input
          type="checkbox"
          checked={images}
          onChange={(e) => phone.setImages(e.target.checked)}
          className="mt-0.5"
        />
        <span className="grid gap-0.5">
          <span>{c.render.imagesLabel}</span>
          <span className="text-(color:--measured-facts-muted)">
            {images ? c.render.imagesOn : c.render.imagesOff}
          </span>
        </span>
      </label>
      {status === "preparing" ? (
        <p role="status" className="text-caption text-(color:--measured-facts-muted)">
          {c.render.preparing}
        </p>
      ) : null}
      {status === "failed" ? (
        <div role="alert" className="flex flex-wrap items-center gap-2 text-caption">
          <span className="text-(color:--measured-facts-bad)">{c.render.prepareFailed}</span>
          <Button variant="secondary" size="sm" onClick={phone.retry}>
            {c.render.tryAgain}
          </Button>
        </div>
      ) : null}
    </section>
  );
}

/** The email's main colours, measured from the render (in the Email tab's Colours fold). */
export function ColourList({ colours }: { colours: Measured["colours"] }) {
  return (
    <div className="grid gap-1.5">
      {(
        [
          [c.render.colourText, colours.text],
          [c.render.colourBackground, colours.background],
        ] as const
      ).map(([label, list]) =>
        list.length ? (
          <div key={label} className="flex flex-wrap items-center gap-1.5 text-caption">
            <span className="w-20 text-(color:--measured-facts-muted)">{label}</span>
            {list.map((hex) => (
              <span key={hex} className="inline-flex items-center gap-1">
                <span
                  aria-hidden="true"
                  className="size-3.5 rounded-xs border border-(color:--measured-facts-border)"
                  style={{ background: hex }}
                />
                <span className="font-mono">{hex}</span>
              </span>
            ))}
          </div>
        ) : null,
      )}
    </div>
  );
}
