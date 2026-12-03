"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";

export function FiltersShell({
  activeCount,
  children,
}: {
  activeCount: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="catalog-filters"
        onClick={() => setOpen((value) => !value)}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-full border bg-background text-sm font-medium md:hidden"
      >
        <SlidersHorizontal className="size-4" aria-hidden />
        {open ? "Ocultar filtros" : "Mais filtros"}
        {activeCount > 0 ? ` (${activeCount})` : ""}
      </button>
      <div
        id="catalog-filters"
        className={`${open ? "grid" : "hidden"} gap-3 md:grid md:grid-cols-3 lg:grid-cols-6`}
      >
        {children}
      </div>
    </>
  );
}
