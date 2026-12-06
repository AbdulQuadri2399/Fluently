"use client";

import { ArrowDownIcon, ArrowUpIcon, PlusIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { FieldHelp, Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MAX_QUESTIONS, MIN_QUESTIONS } from "@/lib/research/limits";
import { questionsCopy as c } from "./copy";

/** What's wrong with a list, in words from 03, or null when it can be saved (AC32.1: 3 to 8). */
export function questionsProblem(list: string[]): string | null {
  const filled = list.map((q) => q.trim()).filter(Boolean);
  if (filled.length < MIN_QUESTIONS) return c.tooFew;
  if (filled.length > MAX_QUESTIONS) return c.tooMany;
  if (filled.some((q) => q.length < 3)) return c.tooShort;
  return null;
}

/**
 * P1.8 (AC32.1): the research questions as an editable list: edit, remove, move up or down, add
 * (up to 8), or paste your own (one per line, replacing the list).
 */
export function QuestionsEditor({
  value,
  onChange,
  disabled,
  idPrefix = "rq",
}: {
  value: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
  idPrefix?: string;
}) {
  const [pasting, setPasting] = useState(false);
  const [pasted, setPasted] = useState("");
  const set = (i: number, text: string) => onChange(value.map((q, j) => (j === i ? text : q)));
  const move = (i: number, by: number) => {
    const next = [...value];
    const [q] = next.splice(i, 1);
    next.splice(i + by, 0, q!);
    onChange(next);
  };
  const problem = questionsProblem(value);

  if (pasting)
    return (
      <div className="grid gap-2">
        <Label htmlFor={`${idPrefix}-paste`}>{c.pasteLabel}</Label>
        <Textarea
          id={`${idPrefix}-paste`}
          aria-describedby={`${idPrefix}-paste-help`}
          value={pasted}
          onChange={(e) => setPasted(e.target.value)}
          rows={6}
        />
        <FieldHelp id={`${idPrefix}-paste-help`}>{c.pasteHelp}</FieldHelp>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              onChange(
                pasted
                  .split("\n")
                  .map((q) => q.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, "").trim())
                  .filter(Boolean),
              );
              setPasting(false);
              setPasted("");
            }}
          >
            {c.usePasted}
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setPasting(false)}>
            {c.cancelPaste}
          </Button>
        </div>
      </div>
    );

  return (
    <div className="grid gap-2">
      <ol className="grid gap-2">
        {value.map((q, i) => (
          <li key={i} className="flex items-start gap-1.5">
            <span
              aria-hidden="true"
              className="w-5 shrink-0 text-right font-mono text-caption text-muted"
            >
              {i + 1}
            </span>
            <label htmlFor={`${idPrefix}-${i}`} className="sr-only">
              {c.label(i + 1)}
            </label>
            <Textarea
              id={`${idPrefix}-${i}`}
              value={q}
              rows={1}
              disabled={disabled}
              maxLength={300}
              // The box grows to show the whole question; Enter adds no line breaks.
              className="min-h-9 resize-none py-1.5 [field-sizing:content]"
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
              onChange={(e) => set(i, e.target.value.replace(/\n/g, " "))}
            />
            <IconButton
              label={c.moveUp(i + 1)}
              icon={<ArrowUpIcon aria-hidden="true" />}
              disabled={disabled || i === 0}
              onClick={() => move(i, -1)}
            />
            <IconButton
              label={c.moveDown(i + 1)}
              icon={<ArrowDownIcon aria-hidden="true" />}
              disabled={disabled || i === value.length - 1}
              onClick={() => move(i, 1)}
            />
            <IconButton
              label={c.remove(i + 1)}
              icon={<XIcon aria-hidden="true" />}
              disabled={disabled}
              onClick={() => onChange(value.filter((_, j) => j !== i))}
            />
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={disabled || value.length >= MAX_QUESTIONS}
          onClick={() => onChange([...value, ""])}
        >
          <PlusIcon aria-hidden="true" />
          {c.add}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={() => {
            setPasted(value.join("\n"));
            setPasting(true);
          }}
        >
          {c.paste}
        </Button>
      </div>
      {problem && value.length ? <FieldHelp tone="error">{problem}</FieldHelp> : null}
    </div>
  );
}
