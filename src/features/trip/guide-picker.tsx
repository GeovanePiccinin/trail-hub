"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";
import { FieldHint } from "@/components/forms/field-hint";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { GuideOption } from "@/features/guide/guide.query";

export interface NewGuideInput {
  name: string;
  email: string;
  cadastur: string;
}

export function GuidePicker({
  guides,
  value,
  onChange,
  onCreate,
  canCreate,
  hint,
  emptyMessage,
  disabled,
}: {
  guides: GuideOption[];
  value: string[];
  onChange: (value: string[]) => void;
  onCreate: (guide: NewGuideInput) => Promise<string>;
  canCreate: boolean;
  hint: string;
  emptyMessage: string;
  disabled?: boolean;
}) {
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<NewGuideInput>({
    name: "",
    email: "",
    cadastur: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  function toggle(id: string): void {
    onChange(
      value.includes(id) ? value.filter((item) => item !== id) : [...value, id],
    );
  }

  async function create(): Promise<void> {
    if (!draft.name.trim()) {
      setError("Informe o nome do guia.");
      return;
    }
    setSaving(true);
    setError(undefined);
    try {
      const id = await onCreate(draft);
      onChange([...value, id]);
      setDraft({ name: "", email: "", cadastur: "" });
      setCreating(false);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Não foi possível cadastrar o guia.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3 py-2">
      <FieldHint hint={hint}>
        <Label>Guias responsáveis</Label>
      </FieldHint>
      {guides.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {guides.map((guide) => {
            const selected = value.includes(guide.id);
            return (
              <button
                key={guide.id}
                type="button"
                aria-pressed={selected}
                disabled={disabled}
                onClick={() => toggle(guide.id)}
                className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background hover:bg-muted"
                }`}
              >
                {guide.name}
              </button>
            );
          })}
        </div>
      )}
      {creating ? (
        <div className="space-y-3 rounded-md border p-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              aria-label="Nome do guia"
              placeholder="Nome"
              value={draft.name}
              disabled={saving}
              onChange={(event) =>
                setDraft({ ...draft, name: event.target.value })
              }
            />
            <Input
              aria-label="E-mail do guia"
              type="email"
              placeholder="E-mail (opcional)"
              value={draft.email}
              disabled={saving}
              onChange={(event) =>
                setDraft({ ...draft, email: event.target.value })
              }
            />
            <Input
              aria-label="Cadastur do guia"
              placeholder="Cadastur (opcional)"
              value={draft.cadastur}
              disabled={saving}
              onChange={(event) =>
                setDraft({ ...draft, cadastur: event.target.value })
              }
            />
          </div>
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button
              type="button"
              disabled={saving}
              onClick={() => void create()}
            >
              {saving ? "Salvando..." : "Cadastrar guia"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => setCreating(false)}
            >
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          disabled={disabled || !canCreate}
          onClick={() => setCreating(true)}
        >
          <PlusIcon className="size-4" /> Novo guia
        </Button>
      )}
    </div>
  );
}
