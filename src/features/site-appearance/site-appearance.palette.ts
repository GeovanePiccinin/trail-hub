import type { CSSProperties } from "react";
import type { PaletteTokens, SitePalette } from "./site-appearance.schema";

export type SitePaletteOption = {
  value: SitePalette;
  label: string;
  description: string;
  colors: string[];
  tokens: PaletteTokens | null;
};

const RUST_TOKENS: PaletteTokens = {
  background: "#f5eee4",
  foreground: "#2c2520",
  surface: "#fffaf2",
  surfaceForeground: "#2c2520",
  heading: "#9a3309",
  primary: "#b7410e",
  primaryForeground: "#ffffff",
  secondary: "#9aa992",
  secondaryForeground: "#263126",
  accent: "#40e0d0",
  accentForeground: "#103b37",
  muted: "#d2b48c",
  mutedForeground: "#3c3125",
  border: "#c8b9a2",
  ring: "#b7410e",
};

const BLUE_TOKENS: PaletteTokens = {
  background: "#edf6fa",
  foreground: "#12303c",
  surface: "#ffffff",
  surfaceForeground: "#12303c",
  heading: "#04546f",
  primary: "#04546f",
  primaryForeground: "#ffffff",
  secondary: "#a97655",
  secondaryForeground: "#1c100b",
  accent: "#56acc9",
  accentForeground: "#071f27",
  muted: "#abcddb",
  mutedForeground: "#12303c",
  border: "#abcddb",
  ring: "#1388ac",
};

const OLIVE_TOKENS: PaletteTokens = {
  background: "#f3f2e9",
  foreground: "#2b3011",
  surface: "#fcfbf5",
  surfaceForeground: "#2b3011",
  heading: "#4d5519",
  primary: "#4d5519",
  primaryForeground: "#ffffff",
  secondary: "#71772f",
  secondaryForeground: "#ffffff",
  accent: "#9e9749",
  accentForeground: "#171807",
  muted: "#dddfd3",
  mutedForeground: "#2b3011",
  border: "#c4c5a8",
  ring: "#71772f",
};

export const defaultCustomPaletteTokens = RUST_TOKENS;

export const sitePaletteOptions: SitePaletteOption[] = [
  {
    value: "CURRENT",
    label: "Atual",
    description: "Tons azul e violeta originais do sistema.",
    colors: ["oklch(0.546 0.245 262)", "oklch(0.962 0.018 272)"],
    tokens: null,
  },
  {
    value: "RUST",
    label: "Terracota e sálvia",
    description: "Ferrugem, sálvia, turquesa e areia.",
    colors: ["#b7410e", "#9aa992", "#40e0d0", "#d2b48c"],
    tokens: RUST_TOKENS,
  },
  {
    value: "BLUE",
    label: "Blue Palisade",
    description: "Azuis frios com apoio de tons de café.",
    colors: ["#abcddb", "#56acc9", "#a97655", "#1388ac", "#04546f", "#5d3f28"],
    tokens: BLUE_TOKENS,
  },
  {
    value: "OLIVE",
    label: "Oliva e terra",
    description: "Olivas e tons terrosos com base greige.",
    colors: ["#dddfd3", "#d5a978", "#9e9749", "#71772f", "#4d5519", "#2b3011"],
    tokens: OLIVE_TOKENS,
  },
];

export type ResolvedSitePalette = {
  selection:
    | { kind: "preset"; palette: SitePalette }
    | {
        kind: "custom";
        paletteId: string;
      };
  name: string;
  tokens: PaletteTokens | null;
};

export function getPresetPalette(palette: SitePalette): SitePaletteOption {
  const result = sitePaletteOptions.find((option) => option.value === palette);
  if (!result) throw new Error("Paleta predefinida desconhecida.");
  return result;
}

export type PaletteStyle = CSSProperties & {
  "--palette-background": string;
  "--palette-foreground": string;
  "--palette-surface": string;
  "--palette-surface-foreground": string;
  "--palette-heading": string;
  "--palette-primary": string;
  "--palette-primary-foreground": string;
  "--palette-secondary": string;
  "--palette-secondary-foreground": string;
  "--palette-accent": string;
  "--palette-accent-foreground": string;
  "--palette-muted": string;
  "--palette-muted-foreground": string;
  "--palette-border": string;
  "--palette-ring": string;
};

export function paletteStyle(tokens: PaletteTokens): PaletteStyle {
  return {
    "--palette-background": tokens.background,
    "--palette-foreground": tokens.foreground,
    "--palette-surface": tokens.surface,
    "--palette-surface-foreground": tokens.surfaceForeground,
    "--palette-heading": tokens.heading,
    "--palette-primary": tokens.primary,
    "--palette-primary-foreground": tokens.primaryForeground,
    "--palette-secondary": tokens.secondary,
    "--palette-secondary-foreground": tokens.secondaryForeground,
    "--palette-accent": tokens.accent,
    "--palette-accent-foreground": tokens.accentForeground,
    "--palette-muted": tokens.muted,
    "--palette-muted-foreground": tokens.mutedForeground,
    "--palette-border": tokens.border,
    "--palette-ring": tokens.ring,
  };
}

export const paletteFieldGroups: {
  label: string;
  fields: { key: keyof PaletteTokens; label: string; usage: string }[];
}[] = [
  {
    label: "Fundo e texto",
    fields: [
      { key: "background", label: "Background", usage: "fundo das páginas" },
      { key: "foreground", label: "Texto principal", usage: "texto do site" },
      {
        key: "surface",
        label: "Superfícies",
        usage: "cards, popovers e painéis",
      },
      {
        key: "surfaceForeground",
        label: "Texto em superfícies",
        usage: "texto dentro de cards e painéis",
      },
      {
        key: "heading",
        label: "Títulos",
        usage: "títulos de seções e páginas",
      },
    ],
  },
  {
    label: "Ações e destaques",
    fields: [
      {
        key: "primary",
        label: "Ações principais",
        usage: "botões e links principais",
      },
      {
        key: "primaryForeground",
        label: "Texto em ações principais",
        usage: "texto sobre botões principais",
      },
      {
        key: "secondary",
        label: "Ações secundárias",
        usage: "botões secundários",
      },
      {
        key: "secondaryForeground",
        label: "Texto em ações secundárias",
        usage: "texto sobre botões secundários",
      },
      { key: "accent", label: "Destaque", usage: "realces e seleção" },
      {
        key: "accentForeground",
        label: "Texto em destaques",
        usage: "texto sobre áreas destacadas",
      },
    ],
  },
  {
    label: "Superfícies discretas e foco",
    fields: [
      {
        key: "muted",
        label: "Fundo discreto",
        usage: "áreas neutras e controles",
      },
      {
        key: "mutedForeground",
        label: "Texto discreto",
        usage: "descrições e informações auxiliares",
      },
      { key: "border", label: "Bordas", usage: "divisórias e campos" },
      { key: "ring", label: "Foco", usage: "indicador de foco acessível" },
    ],
  },
];
