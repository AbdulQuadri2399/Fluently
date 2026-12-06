"use client";

import { CheckIcon, SignOutIcon } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";
import { setTheme } from "@/lib/actions/theme";
import { DEFAULT_THEME, THEMES, parseTheme, type Theme } from "@/lib/theme";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { shellCopy as c } from "./copy";

export function AccountMenu({
  email,
  signOut,
  collapsed = false,
}: {
  email: string;
  signOut: () => Promise<void>;
  collapsed?: boolean;
}) {
  const [theme, setThemeState] = useState<Theme>(DEFAULT_THEME);
  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (open) setThemeState(parseTheme(document.documentElement.dataset.theme));
      }}
    >
      <DropdownMenuTrigger
        aria-label={c.account}
        className="flex h-9 min-w-0 items-center gap-2.5 rounded-sm px-2 text-left text-small text-muted hover:bg-soft hover:text-ink"
      >
        <Avatar name={email} />
        <span className={cn("truncate", collapsed && "sr-only")}>{email}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top">
        <DropdownMenuLabel>{email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{c.appearance}</DropdownMenuLabel>
        {THEMES.map((t) => (
          <DropdownMenuItem
            key={t}
            role="menuitemradio"
            aria-checked={theme === t}
            onSelect={() => {
              // Takes effect at once; the cookie keeps it for the next visit.
              document.documentElement.dataset.theme = t;
              setThemeState(t);
              void setTheme(t);
            }}
          >
            <span aria-hidden="true" className="w-4">
              {theme === t ? <CheckIcon className="size-4" /> : null}
            </span>
            {c.themes[t]}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void signOut()}>
          <SignOutIcon aria-hidden="true" className="size-4" />
          {c.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
