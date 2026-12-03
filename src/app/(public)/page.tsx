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
  const result = await catalog.listTrips(query);

  return (
    <div className="grid gap-6">
      <section className="rounded-3xl bg-slate-900 px-5 py-8 text-white sm:px-10 sm:py-12">
        <h1 className="text-2xl font-bold text-balance sm:text-4xl">
          Encontre sua próxima trilha
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
          Passeios de organizadores verificados. Veja os detalhes e fale direto
          pelo WhatsApp.
        </p>
      </section>
      <CatalogFilters query={query} action="/" />
      <CatalogResults result={result} query={query} basePath="/" />
    </div>
  );
}
