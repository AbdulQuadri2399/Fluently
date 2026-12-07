"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { buildAuditReport } from "@/lib/actions/audit";
import { Button } from "@/components/ui/button";
import { auditCopy as c } from "./copy";

/**
 * P1.9: starts (or restarts) the Audit report. While emails are being audited the page refreshes
 * every few seconds so progress and the finished report show without a reload.
 */
export function BuildAudit({
  projectId,
  building,
  label = c.build,
  variant = "primary",
}: {
  projectId: string;
  building: boolean;
  label?: string;
  variant?: "primary" | "secondary";
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!building) return;
    const t = setInterval(() => router.refresh(), 3000);
    return () => clearInterval(t);
  }, [building, router]);
  if (building) return null;
  return (
    <span className="inline-grid gap-1.5">
      <Button
        variant={variant}
        loading={pending}
        loadingLabel={c.starting}
        onClick={() =>
          start(async () => {
            setFailed(false);
            const res = await buildAuditReport(projectId);
            if (!res.ok) setFailed(true);
            router.refresh();
          })
        }
      >
        {label}
      </Button>
      {failed ? (
        <span role="alert" className="text-small text-bad">
          {c.startFailed}
        </span>
      ) : null}
    </span>
  );
}
