"use client";

import { FieldHint } from "@/components/forms/field-hint";
import { Label } from "@/components/ui/label";
import type { GuideOption } from "@/features/guide/guide.query";

export function GuidePicker({
  guides,
  value,
  onChange,
  hint,
  emptyMessage,
  disabled,
}: {
  guides: GuideOption[];
  value: string[];
  onChange: (value: string[]) => void;
  hint: string;
  emptyMessage: string;
  disabled?: boolean;
}) {
  function toggle(id: string): void {
    onChange(
      value.includes(id) ? value.filter((item) => item !== id) : [...value, id],
    );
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
    </div>
  );
}
