import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Globe, MessageCircle } from "lucide-react";
import { CatalogFilters } from "@/features/catalog/catalog-filters";
import { CatalogCalendar } from "@/features/catalog/catalog-calendar";
import { CatalogResults } from "@/features/catalog/catalog-results";
import * as catalog from "@/features/catalog/catalog.service";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

const isHttpUrl = (value: string | null): value is string =>
  value !== null && /^https?:\/\//i.test(value);

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const organizer = await catalog.getOrganizer((await params).slug);
  return organizer
    ? { title: organizer.name, description: organizer.description ?? undefined }
    : {};
}

export default async function OrganizerPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const organizer = await catalog.getOrganizer(slug);
  if (!organizer) notFound();

  const query = catalog.parseCatalogQuery(await searchParams);
  const basePath = `/organizadores/${organizer.slug}`;
  const month =
    query.date?.slice(0, 7) ??
    query.calendarMonth ??
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" })
      .format(new Date())
      .slice(0, 7);
  const [result, options, days] = await Promise.all([
    catalog.listTrips(query, organizer.slug),
    catalog.getFilterOptions(organizer.slug),
    catalog.getCalendarDays(query, month, organizer.slug),
  ]);
  const link =
    "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium hover:bg-muted";

  return (
    <div className="grid gap-6">
      <section className="grid gap-3 rounded-3xl border bg-card p-5 sm:p-8">
        <h1 className="text-2xl font-bold text-balance sm:text-3xl">
          {organizer.name}
        </h1>
        {organizer.description ? (
          <p className="max-w-3xl whitespace-pre-line text-muted-foreground">
            {organizer.description}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {isHttpUrl(organizer.instagramUrl) ? (
            <a
              href={organizer.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              <MessageCircle className="size-4" aria-hidden /> Instagram
            </a>
          ) : null}
          {isHttpUrl(organizer.websiteUrl) ? (
            <a
              href={organizer.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              <Globe className="size-4" aria-hidden /> Site
            </a>
          ) : null}
        </div>
      </section>
      <CatalogFilters
        key={JSON.stringify(query)}
        query={query}
        action={basePath}
        options={options}
        showOrganizer={false}
      />
      <div className="grid gap-6">
        <CatalogCalendar month={month} selected={query.date} days={days} />
        <CatalogResults result={result} query={query} basePath={basePath} />
      </div>
    </div>
  );
}
