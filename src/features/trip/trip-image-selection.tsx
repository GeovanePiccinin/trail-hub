"use client";

import { useState } from "react";
import { Trash2Icon } from "lucide-react";
import { FieldHint } from "@/components/forms/field-hint";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const MAX_BYTES = 5 * 1024 * 1024;

export function TripImageSelection({
  files,
  onChange,
  disabled,
  hint,
}: {
  files: File[];
  onChange: (files: File[]) => void;
  disabled: boolean;
  hint: string;
}) {
  const [error, setError] = useState("");

  function selectFiles(selected: FileList | null) {
    const added = Array.from(selected ?? []);
    if (files.length + added.length > 10) {
      setError("Selecione no máximo 10 imagens por passeio.");
      return;
    }
    if (added.some((file) => file.size === 0 || file.size > MAX_BYTES)) {
      setError("Cada imagem deve ter conteúdo e até 5 MB.");
      return;
    }
    setError("");
    onChange([...files, ...added]);
  }

  return (
    <div className="space-y-3 rounded-md border p-5">
      <FieldHint hint={hint}>
        <Label htmlFor="trip-new-images">Imagens</Label>
      </FieldHint>
      <p className="text-xs text-muted-foreground">
        JPEG, PNG ou WebP, até 5 MB cada, no máximo 10. A primeira será a capa.
        As imagens serão enviadas ao salvar o passeio.
      </p>
      <Input
        id="trip-new-images"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={disabled || files.length >= 10}
        onChange={(event) => {
          selectFiles(event.target.files);
          event.target.value = "";
        }}
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center justify-between gap-2 text-sm"
            >
              <span className="break-all">
                {file.name}
                {index === 0 ? " (capa)" : ""}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                aria-label={`Remover imagem ${file.name}`}
                onClick={() => {
                  setError("");
                  onChange(files.filter((_, fileIndex) => fileIndex !== index));
                }}
              >
                <Trash2Icon className="size-4" />
                Remover
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
