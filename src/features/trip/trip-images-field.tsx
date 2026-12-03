"use client";

import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { StarIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { FieldHint } from "@/components/forms/field-hint";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  deleteTripImageAction,
  getTripImagesAction,
  setTripImageCoverAction,
  updateTripImageAltAction,
} from "./trip-image.actions";

const MAX_BYTES = 5 * 1024 * 1024;

export function TripImagesField({
  tripId,
  hint,
}: {
  tripId: string;
  hint: string;
}) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const queryKey = ["trip-images", tripId];

  const images = useQuery({
    queryKey,
    queryFn: () => getTripImagesAction({ tripId }),
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey });
  const onError = (error: Error) => toast.error(error.message);

  const remove = useMutation({
    mutationFn: (id: string) => deleteTripImageAction({ id }),
    onSuccess: refresh,
    onError,
  });
  const cover = useMutation({
    mutationFn: (id: string) => setTripImageCoverAction({ id }),
    onSuccess: refresh,
    onError,
  });
  const alt = useMutation({
    mutationFn: (input: { id: string; alt: string }) =>
      updateTripImageAltAction(input),
    onSuccess: refresh,
    onError,
  });

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      if (file.size > MAX_BYTES) {
        toast.error(`${file.name}: a imagem deve ter até 5 MB.`);
        continue;
      }
      const body = new FormData();
      body.append("file", file);
      const response = await fetch(`/api/trips/${tripId}/images`, {
        method: "POST",
        body,
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        toast.error(data?.error ?? "Não foi possível enviar a imagem.");
        break;
      }
    }
    if (inputRef.current) inputRef.current.value = "";
    setUploading(false);
    await refresh();
  }

  const items = images.data ?? [];

  return (
    <div className="space-y-3 rounded-md border p-5">
      <FieldHint hint={hint}>
        <Label>Imagens</Label>
      </FieldHint>
      <p className="text-muted-foreground text-xs">
        JPEG, PNG ou WebP, até 5 MB cada, no máximo 10 por passeio. A imagem com
        estrela é a capa.
      </p>
      {items.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map((image) => (
            <li key={image.id} className="space-y-2 rounded-md border p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/trip-images/${image.id}`}
                alt={image.alt ?? ""}
                className="h-36 w-full rounded object-cover"
              />
              <Input
                defaultValue={image.alt ?? ""}
                placeholder="Descrição da imagem (acessibilidade)"
                maxLength={160}
                aria-label="Descrição da imagem"
                onBlur={(event) => {
                  const value = event.target.value.trim();
                  if (value !== (image.alt ?? "")) {
                    alt.mutate({ id: image.id, alt: value });
                  }
                }}
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={image.isCover ? "default" : "outline"}
                  disabled={image.isCover || cover.isPending}
                  onClick={() => cover.mutate(image.id)}
                >
                  <StarIcon className="size-4" />
                  {image.isCover ? "Capa" : "Definir capa"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={remove.isPending}
                  onClick={() => remove.mutate(image.id)}
                >
                  <Trash2Icon className="size-4" />
                  Remover
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(event) => void upload(event.target.files)}
      />
      <Button
        type="button"
        variant="outline"
        disabled={uploading || items.length >= 10}
        onClick={() => inputRef.current?.click()}
      >
        {uploading ? "Enviando..." : "Adicionar imagens"}
      </Button>
    </div>
  );
}
