"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { CatalogImage } from "./catalog-image";

interface GalleryImage {
  id: string;
  alt: string | null;
}

const arrow =
  "absolute top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white outline-none hover:bg-black/75 focus-visible:ring-3 focus-visible:ring-ring/60";

function useIndex(count: number) {
  const [index, setIndex] = useState(0);
  const go = (delta: number) =>
    setIndex((value) => (value + delta + count) % count);
  return { index, setIndex, go };
}

function Arrows({
  onPrev,
  onNext,
}: {
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-label="Foto anterior"
        onClick={onPrev}
        className={cn(arrow, "left-2")}
      >
        <ChevronLeft className="size-5" aria-hidden />
      </button>
      <button
        type="button"
        aria-label="Próxima foto"
        onClick={onNext}
        className={cn(arrow, "right-2")}
      >
        <ChevronRight className="size-5" aria-hidden />
      </button>
    </>
  );
}

// Carrossel do card: o card inteiro é um link, então as setas ficam acima dele.
export function CardCarousel({
  images,
  title,
  priority,
  grayscale,
}: {
  images: GalleryImage[];
  title: string;
  priority?: boolean;
  grayscale?: boolean;
}) {
  const { index, go } = useIndex(Math.max(images.length, 1));
  const current = images[index] ?? null;
  return (
    <>
      <CatalogImage
        imageId={current?.id ?? null}
        alt={current?.alt ?? `Foto de ${title}`}
        priority={priority}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className={grayscale ? "grayscale" : undefined}
      />
      {images.length > 1 ? (
        <>
          <Arrows onPrev={() => go(-1)} onNext={() => go(1)} />
          <span className="absolute right-3 bottom-3 z-10 rounded-full bg-black/55 px-2 py-0.5 text-xs text-white">
            {index + 1}/{images.length}
          </span>
        </>
      ) : null}
    </>
  );
}

export function DetailGallery({
  images,
  title,
  badge,
  grayscale,
}: {
  images: GalleryImage[];
  title: string;
  badge?: React.ReactNode;
  grayscale?: boolean;
}) {
  const { index, setIndex, go } = useIndex(Math.max(images.length, 1));
  const [open, setOpen] = useState(false);
  const touchX = useRef<number | null>(null);
  const current = images[index] ?? null;
  const alt = current?.alt ?? `Foto de ${title}`;
  const many = images.length > 1;

  function onTouchEnd(x: number) {
    if (touchX.current === null || !many) return;
    const delta = x - touchX.current;
    touchX.current = null;
    if (Math.abs(delta) > 40) go(delta < 0 ? 1 : -1);
  }

  return (
    <div className="grid gap-2">
      <div
        className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-muted"
        onTouchStart={(event) => (touchX.current = event.touches[0].clientX)}
        onTouchEnd={(event) => onTouchEnd(event.changedTouches[0].clientX)}
      >
        <CatalogImage
          imageId={current?.id ?? null}
          alt={alt}
          priority
          sizes="(min-width: 1024px) 700px, 100vw"
          className={grayscale ? "grayscale" : undefined}
        />
        {current ? (
          <button
            type="button"
            aria-label="Ampliar foto"
            onClick={() => setOpen(true)}
            className="absolute inset-0 cursor-zoom-in outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
          />
        ) : null}
        <div className="pointer-events-none absolute top-3 left-3 z-10">
          {badge}
        </div>
        {current ? (
          <span className="pointer-events-none absolute right-3 bottom-3 z-10 flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-xs text-white">
            <Expand className="size-3" aria-hidden />
            {many ? `${index + 1}/${images.length}` : "Ampliar"}
          </span>
        ) : null}
        {many ? <Arrows onPrev={() => go(-1)} onNext={() => go(1)} /> : null}
      </div>

      {many ? (
        <ul className="flex snap-x gap-2 overflow-x-auto pb-1">
          {images.map((image, position) => (
            <li
              key={image.id}
              className={cn(
                "relative aspect-[4/3] w-24 shrink-0 snap-start overflow-hidden rounded-lg bg-muted sm:w-32",
                position === index && "ring-2 ring-primary",
              )}
            >
              <CatalogImage
                imageId={image.id}
                alt={image.alt ?? `Foto ${position + 1} de ${title}`}
                sizes="128px"
              />
              <button
                type="button"
                aria-label={`Ver foto ${position + 1}`}
                aria-current={position === index}
                onClick={() => setIndex(position)}
                className="absolute inset-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
              />
            </li>
          ))}
        </ul>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-w-[calc(100%-1rem)] gap-2 p-2 sm:max-w-4xl"
          onKeyDown={(event) => {
            if (!many) return;
            if (event.key === "ArrowLeft") go(-1);
            if (event.key === "ArrowRight") go(1);
          }}
        >
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <DialogDescription className="sr-only">
            Galeria de fotos. Use as setas para navegar.
          </DialogDescription>
          <div
            className="relative aspect-[4/3] overflow-hidden rounded-lg bg-black sm:aspect-[16/10]"
            onTouchStart={(event) =>
              (touchX.current = event.touches[0].clientX)
            }
            onTouchEnd={(event) => onTouchEnd(event.changedTouches[0].clientX)}
          >
            <CatalogImage
              imageId={current?.id ?? null}
              alt={alt}
              sizes="(min-width: 896px) 880px, 100vw"
              className="object-contain"
            />
            {many ? (
              <Arrows onPrev={() => go(-1)} onNext={() => go(1)} />
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
