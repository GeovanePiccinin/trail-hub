import Image from "next/image";
import { Mountain } from "lucide-react";
import { cn } from "@/lib/utils";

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
