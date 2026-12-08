"use client";

import { CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useState, type ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// DS33: the side panel's building blocks. Every card's panel is a summary, then tabs, then folds,
// so the same kind of thing is always in the same place. The chosen tab and each fold's state are
// remembered in this browser only (a convenience; nothing breaks without storage).

const TAB_KEY = "fluently.panel.tab";
const foldKey = (id: string) => `fluently.panel.fold.${id}`;

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage blocked: the panel still works, it just won't remember.
  }
}

export type PanelTab = { value: string; label: string; content: ReactNode };

/** Tabs that remember the last one chosen, falling back to the first when a card hasn't got it. */
export function PanelTabs({ tabs, label }: { tabs: PanelTab[]; label: string }) {
  const [chosen, setChosen] = useState<string | null>(null);
  useEffect(() => {
    // Read after mount so the server and browser first draw the same thing.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setChosen(read(TAB_KEY));
  }, []);
  const value = tabs.some((t) => t.value === chosen) ? chosen! : tabs[0]!.value;
  const choose = (v: string) => {
    setChosen(v);
    write(TAB_KEY, v);
  };
  return (
    <Tabs value={value} onValueChange={choose} className="grid gap-4">
      <TabsList aria-label={label}>
        {tabs.map((t) => (
          // A click on the tab already showing still counts as a choice, so a tab that appears
          // a moment later (sources still loading) doesn't take over.
          <TabsTrigger key={t.value} value={t.value} onClick={() => choose(t.value)}>
            {t.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((t) => (
        <TabsContent key={t.value} value={t.value} className="grid gap-5">
          {t.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}

/**
 * A fold (progressive disclosure): a heading that opens and closes what's under it. `id` names it
 * across cards, so a fold someone closed stays closed on the next card too.
 */
export function PanelFold({
  id,
  title,
  count,
  defaultOpen = false,
  children,
}: {
  id: string;
  title: string;
  count?: number;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => {
    const saved = read(foldKey(id));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved !== null) setOpen(saved === "1");
  }, [id]);
  return (
    <section aria-label={title} className="grid gap-2" data-fold={id}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
            write(foldKey(id), open ? "0" : "1");
          }}
          className="flex w-full items-center gap-1.5 rounded-sm py-0.5 text-left text-small font-medium hover:text-(color:--side-panel-ink)"
        >
          <CaretRightIcon
            aria-hidden="true"
            weight="bold"
            className={`size-3 shrink-0 text-(color:--side-panel-muted) transition-transform ${open ? "rotate-90" : ""}`}
          />
          <span>{title}</span>
          {count !== undefined ? (
            <span className="font-mono text-caption text-(color:--side-panel-muted)">{count}</span>
          ) : null}
        </button>
      </h3>
      {open ? <div className="grid gap-2">{children}</div> : null}
    </section>
  );
}
