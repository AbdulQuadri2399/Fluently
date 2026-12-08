"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { PanelFold, PanelTabs } from "@/components/canvas/Panel";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/actions/result";
import type { EmailDetail, EmailPreviewData } from "@/lib/email/service";
import { phoneChecks } from "@/lib/email/phoneChecks";
import { AddEmailDialog } from "./AddEmailDialog";
import { emailCopy as c } from "./copy";
import { EmailAuditSection, useEmailAudit, type EmailAuditFns } from "./EmailAuditSection";
import { EmailPartsSection } from "./EmailPartsSection";
import { ColourList, EmailRenderSection, type EmailRenderFns } from "./EmailRenderSection";
import { LinkList } from "./LinkList";
import { useEmailPhone } from "./useEmailPhone";

export type ReplaceEmailFns = {
  replacePaste: (
    emailId: string,
    subject: string,
    html: string,
  ) => Promise<ActionResult<{ id: string }>>;
  replaceFile: (
    emailId: string,
    file: File,
    subject: string,
  ) => Promise<ActionResult<{ id: string }>>;
};

/**
 * An email card's panel (DS33): the phone view as the summary, then Overview (quick audit and
 * technical checks), Email (its parts, buttons and links, colours, Replace email) and About.
 */
export function EmailPanel({
  detail,
  rev,
  render,
  audit: auditFns,
  loadPreview,
  replace,
  onReplaced,
  locked,
  tabsLabel,
  overviewLabel,
  emailLabel,
  aboutLabel,
  about,
}: {
  detail: EmailDetail;
  /** Goes up when the email is replaced, so the phone view and preview load again. */
  rev: number;
  render: EmailRenderFns;
  audit?: EmailAuditFns;
  loadPreview: () => Promise<EmailPreviewData | null>;
  replace?: ReplaceEmailFns;
  onReplaced: () => void;
  locked: boolean;
  tabsLabel: string;
  overviewLabel: string;
  emailLabel: string;
  aboutLabel: string;
  about: ReactNode;
}) {
  const phone = useEmailPhone({
    emailId: detail.id,
    rev,
    imagesInitial: detail.imagesLoaded,
    fns: render,
    loadPreview,
  });
  const audit = useEmailAudit(detail.id, auditFns ?? NO_AUDIT);
  const view = phone.view;
  const checks = view ? phoneChecks(view.measured, c.checks) : null;

  // After a replace: once the new version's phone view is ready, run the quick audit again if
  // there was one, so the Overview isn't about the old version.
  const restartAt = useRef<number | null>(null);
  useEffect(() => {
    if (phone.status !== "ready" || restartAt.current !== rev) return;
    restartAt.current = null;
    void audit.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone.status, rev]);

  const [replacing, setReplacing] = useState(false);
  const measured = view?.measured;

  const overview = auditFns ? <EmailAuditSection audit={audit} checks={checks} /> : null;

  const emailTab = (
    <>
      <EmailPartsSection detail={detail} withButtons={false} />
      <PanelFold id="email-links" title={c.overview.buttonsAndLinks}>
        <div className="text-caption">
          <LinkList parts={detail.parts} measured={measured?.links} />
        </div>
      </PanelFold>
      {measured && (measured.colours.text.length || measured.colours.background.length) ? (
        <PanelFold id="email-colours" title={c.overview.colours}>
          <ColourList colours={measured.colours} />
        </PanelFold>
      ) : null}
      {replace ? (
        <div>
          <Button
            variant="secondary"
            size="sm"
            disabled={locked}
            onClick={() => setReplacing(true)}
          >
            {c.replace.button}
          </Button>
          <AddEmailDialog
            open={replacing}
            onOpenChange={setReplacing}
            labels={{ title: c.replace.title, body: c.replace.body, submit: c.replace.submit }}
            fns={{
              addPaste: (subject, html) => replace.replacePaste(detail.id, subject, html),
              addFile: (file, subject) => replace.replaceFile(detail.id, file, subject),
            }}
            onAdded={() => {
              if (audit.view) restartAt.current = rev + 1;
              onReplaced();
              toast(c.replace.done);
            }}
          />
        </div>
      ) : null}
    </>
  );

  return (
    <>
      <EmailRenderSection phone={phone} />
      <PanelTabs
        label={tabsLabel}
        tabs={[
          ...(overview ? [{ value: "overview", label: overviewLabel, content: overview }] : []),
          { value: "email", label: emailLabel, content: emailTab },
          { value: "about", label: aboutLabel, content: about },
        ]}
      />
    </>
  );
}

const NO_AUDIT: EmailAuditFns = {
  load: async () => null,
  start: async () => ({ ok: false, code: "unavailable" }) as ActionResult<{ started: true }>,
};
