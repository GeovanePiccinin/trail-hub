import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CatalogListResult, CatalogQuery } from "./catalog.query";
import { CatalogCard } from "./catalog-card";

function pageHref(base: string, query: CatalogQuery, page: number) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.destination) params.set("destination", query.destination);
  if (query.organizer) params.set("organizer", query.organizer);
  if (query.date) params.set("date", query.date);
  if (query.calendarMonth) params.set("calendarMonth", query.calendarMonth);
  if (query.period) params.set("period", query.period);
  if (query.category) params.set("category", query.category);
  if (query.month) params.set("month", query.month);
  if (query.format) params.set("format", query.format);
  if (query.difficulty) params.set("difficulty", query.difficulty);
  if (query.maxPrice) params.set("maxPrice", String(query.maxPrice));
  if (query.hideSoldOut) params.set("hideSoldOut", "1");
  if (query.sort !== "date") params.set("sort", query.sort);
  if (page > 1) params.set("page", String(page));
  const text = params.toString();
  return text ? `${base}?${text}` : base;
}

export function CatalogResults({
  result,
  query,
  basePath,
}: {
  result: CatalogListResult;
  query: CatalogQuery;
  basePath: string;
}) {
  if (result.total === 0) {
    return (
      <div className="rounded-2xl border border-dashed p-8 text-center">
        <p className="font-medium">Nenhum passeio encontrado.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Tente ampliar os filtros ou limpar a busca.
        </p>
      </div>
    );
  }
  const linkClass =
    "inline-flex h-11 items-center gap-1 rounded-full border px-4 text-sm font-medium hover:bg-muted";
  return (
    <section aria-label="Resultados" className="grid gap-4">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {result.total} {result.total === 1 ? "passeio" : "passeios"}
      </p>
      {query.date && (
        <h2 className="font-semibold">
          Saídas em {query.date.split("-").reverse().join("/")}
        </h2>
      )}
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
        {result.items.map((trip, index) => (
          <CatalogCard key={trip.slug} trip={trip} priority={index < 3} />
        ))}
      </div>
      {result.totalPages > 1 ? (
        <nav
          aria-label="Paginação"
          className="flex items-center justify-between gap-2"
        >
          {result.page > 1 ? (
            <Link
              href={pageHref(basePath, query, result.page - 1)}
              className={linkClass}
            >
              <ChevronLeft className="size-4" aria-hidden /> Anterior
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-muted-foreground">
            Página {result.page} de {result.totalPages}
          </span>
          {result.page < result.totalPages ? (
            <Link
              href={pageHref(basePath, query, result.page + 1)}
              className={linkClass}
            >
              Próxima <ChevronRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </section>
  );
}
