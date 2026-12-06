import { CatalogFilters } from "@/features/catalog/catalog-filters";
import { CatalogResults } from "@/features/catalog/catalog-results";
import * as catalog from "@/features/catalog/catalog.service";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = catalog.parseCatalogQuery(await searchParams);
  const month =
    query.date?.slice(0, 7) ??
    query.calendarMonth ??
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" })
      .format(new Date())
      .slice(0, 7);
  const [result, options, days] = await Promise.all([
    catalog.listTrips(query),
    catalog.getFilterOptions(),
    catalog.getCalendarDays(query, month),
  ]);

  return (
    <div className="grid gap-6">
      <section className="rounded-3xl bg-primary px-5 py-8 text-primary-foreground sm:px-10 sm:py-12">
        <h1 className="text-2xl font-bold text-balance sm:text-4xl">
          Encontre sua próxima trilha
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-primary-foreground/80 sm:text-base">
          Passeios de organizadores verificados. Veja os detalhes e fale direto
          pelo WhatsApp.
        </p>
      </section>
      <nav
        aria-label="Explorar passeios"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {[
          { href: "/?format=DAY_TRIP", label: "Bate-volta", icon: Compass },
          {
            href: "/?category=weekend",
            label: "Fins de semana",
            icon: CalendarDays,
          },
          {
            href: "/?category=expedition",
            label: "Expedições",
            icon: Mountain,
          },
          { href: "/?q=cachoeira", label: "Cachoeiras", icon: Waves },
        ].map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex min-h-14 items-center gap-2 rounded-xl border bg-card px-4 font-medium hover:bg-muted"
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
      <div id="filtros">
        <CatalogFilters
          key={JSON.stringify(query)}
          query={query}
          action="/"
          options={options}
        />
      </div>
      <div className="grid gap-6">
        <CatalogCalendar month={month} selected={query.date} days={days} />
        <CatalogResults result={result} query={query} basePath="/" />
      </div>
    </div>
  );
}
import Link from "next/link";
import { CalendarDays, Compass, Mountain, Waves } from "lucide-react";
import { CatalogCalendar } from "@/features/catalog/catalog-calendar";
