"use client";

import { useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { XIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { normalizeTags } from "@/lib/tag-list";
import { FieldHint } from "./field-hint";

export function TagInput({
  id,
  label,
  hint,
  value,
  onChange,
  suggestions = [],
  placeholder = "Digite e pressione Enter",
  disabled,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string[];
  onChange: (value: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
  disabled?: boolean;
}) {
  const [draft, setDraft] = useState("");

  function add(texts: string[]): void {
    onChange(normalizeTags([...value, ...texts]));
  }

  function commit(): void {
    if (draft.trim()) add([draft]);
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      commit();
    } else if (event.key === "Backspace" && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>): void {
    const text = event.clipboardData.getData("text");
    if (!/[;\n]/.test(text)) return;
    event.preventDefault();
    add(text.split(/[;\n]/));
  }

  const selected = new Set(value.map((tag) => tag.toLocaleLowerCase("pt-BR")));
  const available = suggestions.filter(
    (tag) => !selected.has(tag.toLocaleLowerCase("pt-BR")),
  );

  return (
    <div className="space-y-3 py-2">
      <FieldHint hint={hint}>
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
      </FieldHint>
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label={label}>
          {value.map((tag) => (
            <li
              key={tag}
              className="flex items-center gap-1 rounded-full border bg-secondary py-0.5 pr-1 pl-2.5 text-xs"
            >
              {tag}
              <button
                type="button"
                disabled={disabled}
                aria-label={`Remover ${tag}`}
                className="rounded-full p-0.5 hover:bg-background"
                onClick={() => onChange(value.filter((item) => item !== tag))}
              >
                <XIcon className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Input
        id={id}
        value={draft}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onBlur={commit}
      />
      {available.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Sugestões:</span>
          {available.map((tag) => (
            <button
              key={tag}
              type="button"
              disabled={disabled}
              className="rounded-full border border-dashed px-2.5 py-0.5 text-xs hover:bg-secondary"
              onClick={() => add([tag])}
            >
              + {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
