import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, MessageCircle } from "lucide-react";
import {
  AvailabilityBadge,
  CatalogImage,
  DifficultyBadge,
} from "@/features/catalog/catalog-card";
import {
  buildWhatsAppLink,
  formatDeparture,
  formatDuration,
  formatFormat,
  formatPrice,
} from "@/features/catalog/catalog.format";
import * as catalog from "@/features/catalog/catalog.service";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

const STOP_LABEL = {
  BOARDING: "Embarque",
  DROPOFF: "Desembarque",
  STOP: "Parada",
} as const;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const trip = await catalog.getTrip((await params).slug);
  if (!trip) return {};
  const description =
    trip.description?.slice(0, 160) ??
    `Passeio com ${trip.organizer.name}${trip.destination ? ` em ${trip.destination}` : ""}.`;
  return {
    title: trip.title,
    description,
    openGraph: {
      title: trip.title,
      description,
      images: trip.coverImageId
        ? [`/api/public/trip-images/${trip.coverImageId}`]
        : undefined,
    },
  };
}

function ListSection({
  title,
  items,
  mark,
}: {
  title: string;
  items: string[];
  mark: string;
}) {
  if (items.length === 0) return null;
  return (
    <section className="grid gap-2">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="grid gap-1 text-sm sm:grid-cols-2">
        {items.map((item) => (
          <li key={item}>
            {mark} {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function TripPage({ params }: { params: Params }) {
  const trip = await catalog.getTrip((await params).slug);
  if (!trip) notFound();

  const soldOut = trip.availability === "SOLD_OUT";
  const when = formatDeparture(trip, true);
  const duration = formatDuration(trip);
  const whatsapp = soldOut
    ? null
    : buildWhatsAppLink(trip.organizer.whatsapp, trip.title, when);
  const cta = whatsapp ? (
    <a
      href={whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 font-semibold text-white outline-none hover:bg-emerald-700 focus-visible:ring-3 focus-visible:ring-emerald-600/40"
    >
      <MessageCircle className="size-5" aria-hidden /> Falar no WhatsApp
    </a>
  ) : (
    <p className="rounded-full bg-muted px-5 py-3 text-center text-sm font-medium text-muted-foreground">
      {soldOut ? "Passeio esgotado" : "Contato indisponível"}
    </p>
  );

  const priceBlock = (
    <div>
      <p className="text-xs text-muted-foreground">
        {trip.basePrice !== null ? "a partir de" : "Preço"}
      </p>
      <p className="text-2xl font-bold">{formatPrice(trip.basePrice)}</p>
    </div>
  );

  return (
    <article className="grid gap-6 pb-24 lg:pb-0">
      <Link
        href="/"
        className="inline-flex h-10 w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden /> Todos os passeios
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
        <div className="grid min-w-0 gap-6">
          <div className="grid gap-2">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-muted">
              <CatalogImage
                imageId={trip.images[0]?.id ?? null}
                alt={trip.images[0]?.alt ?? `Foto de ${trip.title}`}
                priority
                sizes="(min-width: 1024px) 700px, 100vw"
                className={soldOut ? "grayscale" : undefined}
              />
              <div className="absolute top-3 left-3">
                <AvailabilityBadge availability={trip.availability} />
              </div>
            </div>
            {trip.images.length > 1 ? (
              <ul className="flex snap-x gap-2 overflow-x-auto pb-1">
                {trip.images.slice(1).map((image) => (
                  <li
                    key={image.id}
                    className="relative aspect-[4/3] w-28 shrink-0 snap-start overflow-hidden rounded-lg bg-muted sm:w-36"
                  >
                    <CatalogImage
                      imageId={image.id}
                      alt={image.alt ?? `Foto de ${trip.title}`}
                      sizes="144px"
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <header className="grid gap-2">
            {trip.destination ? (
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {trip.destination}
              </p>
            ) : null}
            <h1 className="text-2xl font-bold text-balance sm:text-3xl">
              {trip.title}
            </h1>
            <p className="text-sm text-muted-foreground">
              por{" "}
              <Link
                href={`/organizadores/${trip.organizer.slug}`}
                className="font-medium text-foreground underline underline-offset-4"
              >
                {trip.organizer.name}
              </Link>
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-sm">
              <DifficultyBadge trip={trip} />
              {when ? (
                <span className="inline-flex items-center gap-1.5 capitalize">
                  <CalendarDays className="size-4" aria-hidden /> {when}
                </span>
              ) : null}
              {duration ? (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-4" aria-hidden /> {duration}
                </span>
              ) : null}
              {formatFormat(trip.format) &&
              formatFormat(trip.format) !== duration ? (
                <span>{formatFormat(trip.format)}</span>
              ) : null}
              {trip.elevationGainM !== null ? (
                <span>Ganho de elevação: {trip.elevationGainM} m</span>
              ) : null}
            </div>
          </header>

          {trip.description ? (
            <p className="whitespace-pre-line text-muted-foreground">
              {trip.description}
            </p>
          ) : null}

          <ListSection title="Atrativos" items={trip.attractions} mark="•" />
          <ListSection title="Incluso" items={trip.includedItems} mark="✓" />
          <ListSection
            title="Não incluso"
            items={trip.excludedItems}
            mark="✗"
          />

          {trip.stops.length > 0 ? (
            <section className="grid gap-2">
              <h2 className="text-lg font-semibold">Paradas e embarque</h2>
              <ol className="grid gap-2 text-sm">
                {trip.stops.map((stop, index) => (
                  <li
                    key={index}
                    className="rounded-xl border bg-card p-3 break-words"
                  >
                    <span className="font-medium">
                      {STOP_LABEL[stop.type]}: {stop.name}
                    </span>
                    {stop.time ? ` — ${stop.time}` : ""}
                    {stop.notes ? (
                      <span className="block text-muted-foreground">
                        {stop.notes}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {trip.logisticsDetails ? (
            <section className="grid gap-2">
              <h2 className="text-lg font-semibold">Logística</h2>
              <p className="text-sm whitespace-pre-line text-muted-foreground">
                {trip.logisticsDetails}
              </p>
            </section>
          ) : null}

          {trip.paymentConditions.length > 0 || trip.priceDetails ? (
            <section className="grid gap-2">
              <h2 className="text-lg font-semibold">Valores e pagamento</h2>
              {trip.priceDetails ? (
                <p className="text-sm whitespace-pre-line text-muted-foreground">
                  {trip.priceDetails}
                </p>
              ) : null}
              <ul className="grid gap-1 text-sm sm:grid-cols-2">
                {trip.paymentConditions.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-20 grid gap-4 rounded-2xl border bg-card p-5 shadow-sm">
            {priceBlock}
            {cta}
            <p className="text-xs text-muted-foreground">
              Reservas e pagamento são combinados diretamente com o organizador.
            </p>
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <div className="shrink-0">{priceBlock}</div>
          <div className="min-w-0 flex-1">{cta}</div>
        </div>
      </div>
    </article>
  );
}
