import type { Metadata } from "next";
import Link from "next/link";
import { Mountain } from "lucide-react";
import { Plus_Jakarta_Sans } from "next/font/google";
import * as siteAppearance from "@/features/site-appearance/site-appearance.service";
import { paletteStyle } from "@/features/site-appearance/site-appearance.palette";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: {
    default: "Trekking Hub — passeios de trilha e aventura",
    template: "%s | Trekking Hub",
  },
  description:
    "Encontre passeios de trilha e aventura de organizadores verificados e fale direto pelo WhatsApp.",
};

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const selectedPalette = await siteAppearance.getActivePalette();
  return (
    <div
      data-site-theme-root
      data-site-palette={selectedPalette.tokens ? "active" : undefined}
      style={
        selectedPalette.tokens
          ? paletteStyle(selectedPalette.tokens)
          : undefined
      }
      className={`${jakarta.variable} flex min-h-dvh flex-col bg-background font-[family-name:var(--font-jakarta)] text-foreground`}
    >
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <Mountain className="size-5 text-primary" aria-hidden />
            Trekking Hub
          </Link>
          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-5 text-sm md:flex"
          >
            <Link href="/#filtros">Explorar</Link>
            <Link href="/#agenda">Agenda</Link>
            <Link href="/?format=DAY_TRIP">Bate-volta</Link>
          </nav>
          <Link
            href="/login"
            className="inline-flex h-10 items-center rounded-full border px-4 text-sm font-medium hover:bg-muted"
          >
            Área do organizador
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
      <footer className="border-t bg-background">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 text-sm text-muted-foreground">
          Trekking Hub reúne passeios divulgados por organizadores. Reservas e
          pagamentos são combinados diretamente com cada organizador.
          <nav aria-label="Links úteis" className="mt-4 flex flex-wrap gap-4">
            <Link href="/">Explorar passeios</Link>
            <Link href="/#agenda">Agenda</Link>
            <Link href="/login">Área do organizador</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
