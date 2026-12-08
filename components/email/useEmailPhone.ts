"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { EmailRenderView } from "@/lib/email/renderService";
import type { EmailPreviewData } from "@/lib/email/service";
import type { EmailRenderFns } from "./EmailRenderSection";

export type PhoneStatus = "loading" | "preparing" | "ready" | "failed";

/**
 * DS33: the phone view of an email, prepared without asking. Loads the saved render for the
 * images setting; when there isn't one, renders it straight away (once; a failure offers Try
 * again). `rev` changes when the email itself is replaced, which reloads everything.
 */
export function useEmailPhone({
  emailId,
  rev,
  imagesInitial,
  fns,
  loadPreview,
}: {
  emailId: string;
  rev: number;
  imagesInitial: boolean;
  fns: EmailRenderFns;
  loadPreview: () => Promise<EmailPreviewData | null>;
}) {
  const [images, setImages] = useState(imagesInitial);
  const key = `${emailId}|${rev}|${images}`;

  const [preview, setPreview] = useState<{ key: string; data: EmailPreviewData | null } | null>(
    null,
  );
  const previewKey = `${emailId}|${rev}`;
  useEffect(() => {
    let live = true;
    loadPreview()
      .then((data) => live && setPreview({ key: previewKey, data }))
      .catch(() => live && setPreview({ key: previewKey, data: null }));
    return () => {
      live = false;
    };
    // The loader is created per card; only the email and its version matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewKey]);

  const [state, setState] = useState<{
    key: string;
    status: PhoneStatus;
    view: EmailRenderView | null;
  } | null>(null);
  const tried = useRef(new Set<string>());

  const render = useCallback(
    async (forKey: string, forImages: boolean) => {
      setState({ key: forKey, status: "preparing", view: null });
      const res = await fns.render(emailId, forImages).catch(() => null);
      setState((s) =>
        s?.key !== forKey
          ? s
          : res?.ok
            ? { key: forKey, status: "ready", view: res.data }
            : { key: forKey, status: "failed", view: null },
      );
    },
    // `fns` is the same set of actions on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [emailId],
  );

  useEffect(() => {
    let live = true;
    const forImages = images;
    fns
      .load(emailId, forImages)
      .then((view) => {
        if (!live) return;
        if (view) return setState({ key, status: "ready", view });
        if (tried.current.has(key)) return setState({ key, status: "failed", view: null });
        tried.current.add(key);
        void render(key, forImages);
      })
      .catch(() => live && setState({ key, status: "failed", view: null }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const current = state?.key === key ? state : null;
  return {
    images,
    setImages,
    preview: preview?.key === previewKey ? preview.data : undefined,
    status: current?.status ?? "loading",
    view: current?.view ?? null,
    retry: () => void render(key, images),
  };
}

export type EmailPhone = ReturnType<typeof useEmailPhone>;
