"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  defaultCustomPaletteTokens,
  paletteFieldGroups,
  paletteStyle,
  sitePaletteOptions,
} from "./site-appearance.palette";
import type {
  CustomPalette,
  PaletteTokens,
  SitePaletteSelection,
} from "./site-appearance.schema";
import {
  createSitePaletteAction,
  saveSitePaletteAction,
} from "./site-appearance.actions";
import type { ActiveSitePalette } from "./site-appearance.service";

function selectionKey(selection: SitePaletteSelection): string {
  return selection.kind === "preset"
    ? `preset:${selection.palette}`
    : `custom:${selection.paletteId}`;
}

function swatches(tokens: PaletteTokens): string[] {
  return [
    tokens.background,
    tokens.primary,
    tokens.secondary,
    tokens.accent,
    tokens.heading,
  ];
}

export function SiteAppearanceContainer({
  activePalette,
  customPalettes,
}: {
  activePalette: ActiveSitePalette;
  customPalettes: CustomPalette[];
}) {
  const router = useRouter();
  const [selection, setSelection] = useState(activePalette.selection);
  const [name, setName] = useState("");
  const [tokens, setTokens] = useState(defaultCustomPaletteTokens);
  const saveSelection = useMutation({
    mutationFn: () => saveSitePaletteAction(selection),
    onSuccess: () => {
      toast.success("Paleta do site atualizada.");
      router.refresh();
    },
    onError: (error: unknown) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar a paleta.",
      );
    },
  });
  const createPalette = useMutation({
    mutationFn: () => createSitePaletteAction({ name, tokens }),
    onSuccess: (palette) => {
      setSelection({ kind: "custom", paletteId: palette.id });
      toast.success("Paleta criada e aplicada ao site.");
      router.refresh();
    },
    onError: (error: unknown) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível criar a paleta.",
      );
    },
  });

  function previewPalette(paletteTokens: PaletteTokens | null): void {
    const root = document.querySelector<HTMLElement>("[data-site-theme-root]");
    if (!root) return;

    if (!paletteTokens) {
      root.removeAttribute("data-site-palette");
      for (const key of Object.keys(paletteStyle(defaultCustomPaletteTokens))) {
        root.style.removeProperty(key);
      }
      return;
    }

    root.setAttribute("data-site-palette", "active");
    for (const [key, value] of Object.entries(paletteStyle(paletteTokens))) {
      root.style.setProperty(key, String(value));
    }
  }

  function updateToken(key: keyof PaletteTokens, value: string): void {
    const next = { ...tokens, [key]: value };
    setTokens(next);
    previewPalette(next);
  }

  const hasSelectionChanged =
    selectionKey(selection) !== selectionKey(activePalette.selection);

  return (
    <section className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-heading text-2xl font-semibold tracking-tight">
          Aparência do site
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Escolha uma paleta pronta ou configure suas próprias cores por função.
          A prévia é imediata; salvar aplica a escolha globalmente.
        </p>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Paletas disponíveis</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {sitePaletteOptions.map((option) => {
            const optionSelection: SitePaletteSelection = {
              kind: "preset",
              palette: option.value,
            };
            return (
              <label
                key={option.value}
                className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${
                  selectionKey(selection) === selectionKey(optionSelection)
                    ? "border-primary bg-accent/30"
                    : "hover:bg-muted/50"
                }`}
              >
                <input
                  type="radio"
                  name="site-palette"
                  checked={
                    selectionKey(selection) === selectionKey(optionSelection)
                  }
                  onChange={() => {
                    setSelection(optionSelection);
                    previewPalette(option.tokens);
                  }}
                  className="mt-1 size-4 shrink-0 accent-primary"
                />
                <span className="grid gap-1">
                  <span className="font-medium">{option.label}</span>
                  <span className="text-sm text-muted-foreground">
                    {option.description}
                  </span>
                  <span className="mt-1 flex gap-1.5" aria-hidden>
                    {option.colors.map((color) => (
                      <span
                        key={color}
                        className="size-5 rounded-full border"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </span>
                </span>
              </label>
            );
          })}
          {customPalettes.map((palette) => {
            const optionSelection: SitePaletteSelection = {
              kind: "custom",
              paletteId: palette.id,
            };
            return (
              <label
                key={palette.id}
                className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${
                  selectionKey(selection) === selectionKey(optionSelection)
                    ? "border-primary bg-accent/30"
                    : "hover:bg-muted/50"
                }`}
              >
                <input
                  type="radio"
                  name="site-palette"
                  checked={
                    selectionKey(selection) === selectionKey(optionSelection)
                  }
                  onChange={() => {
                    setSelection(optionSelection);
                    previewPalette(palette.tokens);
                  }}
                  className="mt-1 size-4 shrink-0 accent-primary"
                />
                <span className="grid gap-1">
                  <span className="font-medium">{palette.name}</span>
                  <span className="text-sm text-muted-foreground">
                    Paleta personalizada
                  </span>
                  <span className="mt-1 flex gap-1.5" aria-hidden>
                    {swatches(palette.tokens).map((color, index) => (
                      <span
                        key={`${palette.id}-${index}`}
                        className="size-5 rounded-full border"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          disabled={!hasSelectionChanged || saveSelection.isPending}
          onClick={() => saveSelection.mutate()}
        >
          {saveSelection.isPending
            ? "Salvando..."
            : "Aplicar paleta selecionada"}
        </Button>
      </div>

      <section className="space-y-5 rounded-2xl border bg-card p-5">
        <div>
          <h2 className="text-heading text-lg font-semibold">
            Criar paleta personalizada
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            As cores escolhidas são pré-visualizadas na página. Ao salvar, a
            nova paleta fica disponível e é aplicada ao site.
          </p>
        </div>

        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            createPalette.mutate();
          }}
        >
          <label className="grid max-w-md gap-2 text-sm font-medium">
            Nome da paleta
            <input
              required
              minLength={2}
              maxLength={60}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-10 rounded-md border bg-background px-3 font-normal"
              placeholder="Ex.: Floresta ao entardecer"
            />
          </label>

          {paletteFieldGroups.map((group) => (
            <fieldset key={group.label} className="space-y-3">
              <legend className="text-sm font-semibold">{group.label}</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {group.fields.map((field) => {
                  const id = `palette-color-${field.key}`;
                  return (
                    <div
                      key={field.key}
                      className="flex items-center justify-between gap-3 rounded-lg border p-3"
                    >
                      <div>
                        <label htmlFor={id} className="text-sm font-medium">
                          {field.label}
                        </label>
                        <p className="text-xs text-muted-foreground">
                          {field.usage}
                        </p>
                      </div>
                      <input
                        id={id}
                        type="color"
                        value={tokens[field.key]}
                        disabled={createPalette.isPending}
                        onChange={(event) =>
                          updateToken(field.key, event.target.value)
                        }
                        className="size-10 cursor-pointer rounded-md border bg-background p-1"
                      />
                    </div>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <Button type="submit" disabled={createPalette.isPending}>
            {createPalette.isPending ? "Criando..." : "Criar e aplicar paleta"}
          </Button>
        </form>
      </section>
    </section>
  );
}
