"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { projectsCopy as c } from "./copy";

/** SCR3 empty (first use). */
export function EmptyProjects({ action }: { action: ReactNode }) {
  return (
    <EmptyState title={c.emptyTitle} action={action}>
      {c.emptyBody}
    </EmptyState>
  );
}

/** SCR3 empty (no results). */
export function NoResults({ onClear }: { onClear?: () => void }) {
  return (
    <EmptyState
      kind="no-results"
      action={
        onClear ? (
          <Button variant="secondary" onClick={onClear}>
            {c.clearSearch}
          </Button>
        ) : undefined
      }
    >
      {c.noResults}
    </EmptyState>
  );
}

/** SCR3 error. */
export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      kind="error"
      action={
        <Button variant="secondary" onClick={onRetry}>
          {c.tryAgain}
        </Button>
      }
    >
      {c.loadFailed}
    </EmptyState>
  );
}

/** SCR3 no toolkit yet: admins can upload, members are told who to ask. */
export function ToolkitBanner({ isAdmin }: { isAdmin: boolean }) {
  return (
    <Banner
      tone="warning"
      action={
        isAdmin ? (
          <Button asChild variant="secondary" size="sm">
            <Link href="/toolkit">{c.toolkitUpload}</Link>
          </Button>
        ) : undefined
      }
    >
      <p>{isAdmin ? c.toolkitNoneYet : c.toolkitNoneYetMember}</p>
    </Banner>
  );
}

/** SCR3 loading: five skeleton rows, shown only if loading takes longer than 300 ms. */
export function ProjectsSkeleton() {
  return (
    <div aria-hidden="true" className="appear-late grid gap-0">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex h-12 items-center gap-6 border-b border-line">
          <Skeleton className="h-3.5 w-56" />
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="ml-auto h-3.5 w-28" />
        </div>
      ))}
    </div>
  );
}
