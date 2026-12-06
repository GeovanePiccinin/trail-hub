"use client";

import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { StructuredContent } from "@/lib/structured-content";

export function StructuredContentField({
  label,
  value,
  onChange,
  disabled,
  invalid,
}: {
  label: string;
  value: StructuredContent;
  onChange: (value: StructuredContent) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const id = useId();
  return (
    <fieldset className="space-y-3 rounded-lg border p-4">
      <legend className="px-1 text-sm font-medium">{label}</legend>
      {value.map((item, index) => (
        <div key={index} className="grid gap-3 rounded-lg bg-muted/40 p-3">
          <div className="grid gap-1">
            <Label htmlFor={`${id}-${index}-title`}>Título</Label>
            <Input
              id={`${id}-${index}-title`}
              value={item.title}
              disabled={disabled}
              onChange={(event) =>
                onChange(
                  value.map((entry, i) =>
                    i === index
                      ? { ...entry, title: event.target.value }
                      : entry,
                  ),
                )
              }
            />
          </div>
          <div className="grid gap-1">
            <Label htmlFor={`${id}-${index}-text`}>Descrição</Label>
            <Textarea
              id={`${id}-${index}-text`}
              value={item.text}
              disabled={disabled}
              onChange={(event) =>
                onChange(
                  value.map((entry, i) =>
                    i === index
                      ? { ...entry, text: event.target.value }
                      : entry,
                  ),
                )
              }
            />
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={() => onChange(value.filter((_, i) => i !== index))}
          >
            Remover item {index + 1}
          </Button>
        </div>
      ))}
      {invalid && (
        <p role="alert" className="text-sm text-destructive">
          Preencha título e descrição de cada item.
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        disabled={disabled || value.length >= 20}
        onClick={() => onChange([...value, { title: "", text: "" }])}
      >
        Adicionar item
      </Button>
    </fieldset>
  );
}
