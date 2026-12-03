import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Clock, MapPin, Mountain } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDeparture, formatDuration, formatPrice } from "./catalog.format";
import { DIFFICULTY_LABEL, type CatalogTripCard } from "./catalog.query";

const DIFFICULTY_STYLE = {
  EASY: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  MODERATE: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  HARD: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  UNCLASSIFIED: "bg-muted text-muted-foreground",
} as const;

export function CatalogImage({
  imageId,
  alt,
  priority,
  sizes,
  className,
}: {
  imageId: string | null;
  alt: string;
  priority?: boolean;
  sizes: string;
  className?: string;
}) {
  if (!imageId) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex size-full items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300 text-slate-500 dark:from-slate-800 dark:to-slate-700",
          className,
        )}
      >
        <Mountain className="size-10" aria-hidden />
      </div>
    );
  }
  return (
    <Image
      unoptimized
      fill
      priority={priority}
      sizes={sizes}
      src={`/api/public/trip-images/${imageId}`}
      alt={alt}
      className={cn("object-cover", className)}
    />
  );
}

export function AvailabilityBadge({
  availability,
}: {
  availability: CatalogTripCard["availability"];
}) {
  if (availability === "SOLD_OUT") {
    return (
      <span className="rounded-full bg-slate-900/85 px-2.5 py-1 text-xs font-semibold text-white">
        Esgotado
      </span>
    );
  }
  if (availability === "LAST_SPOTS") {
    return (
      <span className="rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white">
        Últimas vagas
      </span>
    );
  }
  return null;
}

export function DifficultyBadge({
  trip,
}: {
  trip: Pick<CatalogTripCard, "difficulty" | "distanceKm">;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        DIFFICULTY_STYLE[trip.difficulty],
      )}
    >
      {DIFFICULTY_LABEL[trip.difficulty]}
      {trip.distanceKm !== null ? ` • ${trip.distanceKm} km` : ""}
    </span>
  );
}

export function CatalogCard({
  trip,
  priority,
}: {
  trip: CatalogTripCard;
  priority?: boolean;
}) {
  const soldOut = trip.availability === "SOLD_OUT";
  const departure = formatDeparture(trip);
  const duration = formatDuration(trip);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow focus-within:ring-3 focus-within:ring-ring/50 hover:shadow-md">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <CatalogImage
          imageId={trip.coverImageId}
          alt={trip.coverAlt ?? `Foto de ${trip.title}`}
          priority={priority}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={cn(
            "transition-transform duration-300 group-hover:scale-105",
            soldOut && "grayscale",
          )}
        />
        <div className="absolute top-3 left-3">
          <AvailabilityBadge availability={trip.availability} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          {trip.destination ? (
            <p className="flex items-center gap-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <MapPin className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">{trip.destination}</span>
            </p>
          ) : null}
          <h3 className="text-lg leading-snug font-semibold text-balance">
            <Link
              href={`/passeios/${trip.slug}`}
              className="outline-none after:absolute after:inset-0"
            >
              {trip.title}
            </Link>
          </h3>
          <p className="text-sm text-muted-foreground">{trip.organizer.name}</p>
        </div>
        <div>
          <DifficultyBadge trip={trip} />
        </div>
        {trip.highlights.length > 0 || trip.boarding ? (
          <ul className="space-y-0.5 text-sm text-muted-foreground">
            {trip.highlights.map((item) => (
              <li key={item} className="truncate">
                ✓ {item}
              </li>
            ))}
            {trip.boarding ? (
              <li className="truncate">📍 Embarque: {trip.boarding}</li>
            ) : null}
          </ul>
        ) : null}
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {departure ? (
            <div className="flex items-center gap-1.5">
              <CalendarDays className="size-4" aria-hidden />
              <dt className="sr-only">Saída</dt>
              <dd className="capitalize">{departure}</dd>
            </div>
          ) : null}
          {duration ? (
            <div className="flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden />
              <dt className="sr-only">Duração</dt>
              <dd>{duration}</dd>
            </div>
          ) : null}
        </dl>
        <div className="mt-auto flex items-end justify-between gap-3 border-t pt-3">
          <div>
            <p className="text-xs text-muted-foreground">
              {trip.basePrice !== null ? "a partir de" : "Preço"}
            </p>
            <p className="text-lg font-bold">{formatPrice(trip.basePrice)}</p>
          </div>
          <span className="inline-flex h-10 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground">
            Ver detalhes
          </span>
        </div>
      </div>
    </article>
  );
}
