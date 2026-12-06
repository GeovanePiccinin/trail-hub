import Link from "next/link";
import { Search } from "lucide-react";
import { upcomingMonths } from "./catalog.format";
import { DIFFICULTY_LABEL, type CatalogQuery } from "./catalog.query";
import { FiltersShell } from "./filters-shell";

const field =
  "h-11 w-full rounded-lg border bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm";
const label = "grid gap-1 text-xs font-medium text-muted-foreground";

export function CatalogFilters({
  query,
  action,
  options,
  showOrganizer = true,
}: {
  query: CatalogQuery;
  action: string;
  options: {
    destinations: string[];
    organizers: { slug: string; name: string }[];
  };
  showOrganizer?: boolean;
}) {
  const activeCount = [
    query.month,
    query.destination,
    query.organizer,
    query.date,
    query.period,
    query.category,
    query.format,
    query.difficulty,
    query.maxPrice,
    query.hideSoldOut,
    query.sort !== "date",
  ].filter(Boolean).length;
  const hasFilters = activeCount > 0 || Boolean(query.q);

  return (
    <form
      method="get"
      action={action}
      className="grid gap-3 rounded-2xl border bg-card p-3 shadow-sm sm:p-4"
    >
      {query.calendarMonth && (
        <input type="hidden" name="calendarMonth" value={query.calendarMonth} />
      )}
      {query.category && (
        <input type="hidden" name="category" value={query.category} />
      )}
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="catalog-q">
          Buscar passeio ou destino
        </label>
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            id="catalog-q"
            name="q"
            type="search"
            defaultValue={query.q}
            placeholder="Buscar passeio ou destino"
            maxLength={80}
            className={`${field} rounded-full pl-10`}
          />
        </div>
        <button
          type="submit"
          className="h-11 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Buscar
        </button>
      </div>

      <FiltersShell activeCount={activeCount}>
        <label className={label}>
          Destino
          <select
            name="destination"
            defaultValue={query.destination ?? ""}
            className={field}
          >
            <option value="">Todos</option>
            {options.destinations.map((destination) => (
              <option key={destination} value={destination}>
                {destination}
              </option>
            ))}
          </select>
        </label>
        {showOrganizer && (
          <label className={label}>
            Organizador
            <select
              name="organizer"
              defaultValue={query.organizer ?? ""}
              className={field}
            >
              <option value="">Todos</option>
              {options.organizers.map((organizer) => (
                <option key={organizer.slug} value={organizer.slug}>
                  {organizer.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className={label}>
          Período
          <select
            name="period"
            defaultValue={query.period ?? ""}
            className={field}
          >
            <option value="">Qualquer</option>
            <option value="weekend">Este fim de semana</option>
            <option value="15days">Próximos 15 dias</option>
          </select>
        </label>
        <label className={label}>
          Data específica
          <input
            name="date"
            type="date"
            defaultValue={query.date ?? ""}
            className={field}
          />
        </label>
        <label className={label}>
          Mês
          <select
            name="month"
            defaultValue={query.month ?? ""}
            className={field}
          >
            <option value="">Qualquer</option>
            {upcomingMonths().map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Tipo
          <select
            name="format"
            defaultValue={query.format ?? ""}
            className={field}
          >
            <option value="">Todos</option>
            <option value="DAY_TRIP">Bate-volta</option>
            <option value="MULTI_DAY">Multi-dias</option>
          </select>
        </label>
        <label className={label}>
          Nível
          <select
            name="difficulty"
            defaultValue={query.difficulty ?? ""}
            className={field}
          >
            <option value="">Todos</option>
            {Object.entries(DIFFICULTY_LABEL).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Preço até (R$)
          <input
            name="maxPrice"
            type="number"
            inputMode="decimal"
            min={1}
            step="any"
            defaultValue={query.maxPrice}
            className={field}
          />
        </label>
        <label className={label}>
          Ordenar por
          <select name="sort" defaultValue={query.sort} className={field}>
            <option value="date">Próxima saída</option>
            <option value="price">Menor preço</option>
          </select>
        </label>
        <label className="flex h-11 items-center gap-2 self-end text-sm">
          <input
            type="checkbox"
            name="hideSoldOut"
            value="1"
            defaultChecked={query.hideSoldOut}
            className="size-5"
          />
          Ocultar esgotados
        </label>
      </FiltersShell>

      {hasFilters ? (
        <Link
          href={action}
          className="justify-self-start text-sm text-muted-foreground underline underline-offset-4"
        >
          Limpar filtros
        </Link>
      ) : null}
    </form>
  );
}
