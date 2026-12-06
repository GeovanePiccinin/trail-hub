"use client";

import Image from "next/image";
import { Mountain } from "lucide-react";
import { useState } from "react";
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
  const [failedId, setFailedId] = useState<string | null>(null);
  if (!imageId || failedId === imageId) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex size-full items-center justify-center bg-gradient-to-br from-muted to-card text-muted-foreground",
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
      onError={() => setFailedId(imageId)}
      className={cn("object-cover", className)}
    />
  );
}
