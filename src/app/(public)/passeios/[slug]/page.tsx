import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Backpack,
  CalendarDays,
  Check,
  CircleX,
  Clock,
  Compass,
  MapPin,
  MessageCircle,
  Mountain,
  Route,
  Sparkles,
  TrendingUp,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import {
  AvailabilityBadge,
  DifficultyBadge,
} from "@/features/catalog/catalog-card";
import { DetailGallery } from "@/features/catalog/image-carousel";
import { ShareTrip } from "@/features/catalog/share-trip";
import {
  buildWhatsAppLink,
  formatDeparture,
  formatDuration,
  formatFormat,
  formatPrice,
} from "@/features/catalog/catalog.format";
import * as catalog from "@/features/catalog/catalog.service";
import type { StructuredContent } from "@/lib/structured-content";
import type { CatalogTripDetail } from "@/features/catalog/catalog.query";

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
  icon: Icon,
}: {
  title: string;
  items: string[];
  icon: LucideIcon;
}) {
  if (items.length === 0) return null;
  return (
    <section className="grid gap-2">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="grid gap-1 text-sm sm:grid-cols-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <Icon
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              aria-hidden
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ContentSection({
  title,
  items,
  ordered = false,
  itemIcon: Icon,
}: {
  title: string;
  items: StructuredContent;
  ordered?: boolean;
  itemIcon?: LucideIcon;
}) {
  if (!items.length) return null;
  const List = ordered ? "ol" : "ul";
  return (
    <section className="grid gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <List className="grid gap-3">
        {items.map((item, index) => (
          <li
            key={`${item.title}-${index}`}
            className="rounded-xl border bg-card p-4"
          >
            <h3 className="flex items-start gap-2 font-semibold">
              {ordered ? <span>{index + 1}.</span> : null}
              {Icon ? (
                <Icon
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  aria-hidden
                />
              ) : null}
              <span>{item.title}</span>
            </h3>
            <p className="mt-1 whitespace-pre-line break-words text-sm text-muted-foreground">
              {item.text}
            </p>
          </li>
        ))}
      </List>
    </section>
  );
}

function InclusionSection({
  title,
  items,
  details,
  icon,
}: {
  title: string;
  items: string[];
  details: StructuredContent;
  icon: LucideIcon;
}) {
  const names = new Set(
    details.map((item) => item.title.toLocaleLowerCase("pt-BR")),
  );
  const combined = [
    ...items
      .filter((item) => !names.has(item.toLocaleLowerCase("pt-BR")))
      .map((item) => ({ title: item, text: "" })),
    ...details,
  ];
  return <ContentSection title={title} items={combined} itemIcon={icon} />;
}

function StopSection({
  title,
  stops,
}: {
  title: string;
  stops: CatalogTripDetail["stops"];
}) {
  if (!stops.length) return null;
  return (
    <section className="grid gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ol className="grid gap-2 text-sm sm:grid-cols-2">
        {stops.map((stop, index) => (
          <li
            key={`${stop.type}-${stop.name}-${index}`}
            className="flex gap-2 rounded-xl border bg-card p-4 break-words"
          >
            <MapPin
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              aria-hidden
            />
            <div>
              <p className="font-medium">
                {STOP_LABEL[stop.type]}: {stop.name}
              </p>
              {stop.time && <p className="mt-1">Horário: {stop.time}</p>}
              {stop.notes && (
                <p className="mt-1 whitespace-pre-line text-muted-foreground">
                  {stop.notes}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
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
          <DetailGallery
            images={trip.images}
            title={trip.title}
            grayscale={soldOut}
            badge={<AvailabilityBadge availability={trip.availability} />}
          />

          <header className="grid gap-2">
            {trip.destination ? (
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {trip.destination}
              </p>
            ) : null}
            <h1 className="text-2xl font-bold text-balance sm:text-3xl">
              {trip.title}
            </h1>
            <ShareTrip />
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
                <span className="inline-flex items-center gap-1.5">
                  <TrendingUp className="size-4" aria-hidden />
                  Ganho de elevação: {trip.elevationGainM} m
                </span>
              ) : null}
            </div>
          </header>

          {trip.description ? (
            <p className="whitespace-pre-line text-muted-foreground">
              {trip.description}
            </p>
          ) : null}
          <ContentSection
            title="Sobre o passeio"
            items={trip.descriptionBlocks}
          />
          <section className="grid gap-2 rounded-2xl border bg-card p-4">
            <h2 className="text-lg font-semibold">Ficha técnica</h2>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Mountain className="size-4" aria-hidden /> Nível
                </dt>
                <dd>
                  <DifficultyBadge trip={trip} />
                </dd>
              </div>
              {trip.distanceKm !== null && (
                <div>
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <Route className="size-4" aria-hidden /> Distância
                  </dt>
                  <dd>{trip.distanceKm} km</dd>
                </div>
              )}
              {trip.elevationGainM !== null && (
                <div>
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <TrendingUp className="size-4" aria-hidden />
                    Ganho de elevação
                  </dt>
                  <dd>{trip.elevationGainM} m</dd>
                </div>
              )}
              {duration && (
                <div>
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="size-4" aria-hidden /> Duração
                  </dt>
                  <dd>{duration}</dd>
                </div>
              )}
              {trip.format && (
                <div>
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <Compass className="size-4" aria-hidden /> Formato
                  </dt>
                  <dd>{formatFormat(trip.format)}</dd>
                </div>
              )}
            </dl>
          </section>

          <ListSection
            title="Atrativos"
            items={trip.attractions}
            icon={Sparkles}
          />
          <ContentSection title="Roteiro" items={trip.itinerarySteps} ordered />
          <InclusionSection
            title="Incluso"
            items={trip.includedItems}
            details={trip.includedDetails}
            icon={Check}
          />
          <InclusionSection
            title="Não incluso"
            items={trip.excludedItems}
            details={trip.excludedDetails}
            icon={CircleX}
          />
          <ContentSection
            title="Checklist pré-embarque"
            items={trip.packingChecklist}
            itemIcon={Backpack}
          />
          {trip.warnings && (
            <section className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
              <h2 className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="size-4" aria-hidden />
                Observações e atenção
              </h2>
              <p className="mt-2 whitespace-pre-line break-words text-sm">
                {trip.warnings}
              </p>
            </section>
          )}

          <StopSection
            title="Locais e horários de embarque"
            stops={trip.stops.filter((stop) => stop.type === "BOARDING")}
          />
          <StopSection
            title="Paradas e desembarque"
            stops={trip.stops.filter((stop) => stop.type !== "BOARDING")}
          />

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
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <WalletCards className="size-5" aria-hidden />
                Valores e pagamento
              </h2>
              {trip.priceDetails ? (
                <p className="text-sm whitespace-pre-line text-muted-foreground">
                  {trip.priceDetails}
                </p>
              ) : null}
              <ul className="grid gap-1 text-sm sm:grid-cols-2">
                {trip.paymentConditions.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      aria-hidden
                    />
                    <span>{item}</span>
                  </li>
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
