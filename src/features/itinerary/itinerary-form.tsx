"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import type { Role } from "@/generated/prisma/enums";
import { TagInput } from "@/components/forms/tag-input";
import { StructuredContentField } from "@/components/forms/structured-content-field";
import { FieldHint } from "@/components/forms/field-hint";
import { TextFormField } from "@/components/forms/text-form-field";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type {
  ItineraryItem,
  ItineraryOrganizerOption,
} from "./itinerary.query";
import { itineraryHints } from "./itinerary.hints";
import {
  itineraryFormSchema,
  type AdminItineraryData,
  type ItineraryData,
  type ItineraryFormData,
  type ItineraryFormInput,
} from "./itinerary.schema";

const difficultyOptions = [
  ["UNCLASSIFIED", "Não classificada"],
  ["EASY", "Fácil"],
  ["MODERATE", "Moderada"],
  ["HARD", "Difícil"],
] as const;

export function ItineraryForm({
  role,
  itinerary,
  organizers,
  organizersPending,
  organizersError,
  onRetryOrganizers,
  pending,
  onSubmit,
  onCancel,
}: {
  role: Role;
  itinerary?: ItineraryItem;
  organizers: ItineraryOrganizerOption[];
  organizersPending: boolean;
  organizersError: boolean;
  onRetryOrganizers: () => void;
  pending: boolean;
  onSubmit: (data: ItineraryData | AdminItineraryData) => void;
  onCancel: () => void;
}) {
  const form = useForm<ItineraryFormInput, undefined, ItineraryFormData>({
    resolver: zodResolver(itineraryFormSchema),
    defaultValues: {
      title: itinerary?.title ?? "",
      description: itinerary?.description ?? "",
      descriptionBlocks: itinerary?.descriptionBlocks ?? [],
      itinerarySteps: itinerary?.itinerarySteps ?? [],
      packingChecklist: itinerary?.packingChecklist ?? [],
      mainDestination: itinerary?.mainDestination ?? "",
      additionalDestinations:
        itinerary?.additionalDestinations.join("\n") ?? "",
      activityType: itinerary?.activityType ?? "",
      attractions: itinerary?.attractions ?? [],
      difficulty: itinerary?.difficulty ?? "UNCLASSIFIED",
      difficultyOriginal: itinerary?.difficultyOriginal ?? "",
      distanceKm: itinerary?.distanceKm?.toString() ?? "",
      elevationGainM: itinerary?.elevationGainM?.toString() ?? "",
      ...(!itinerary && role === "ADMIN" ? { organizerId: "" } : {}),
    },
  });

  const needsOrganizer = role === "ADMIN" && !itinerary;
  const canSave =
    !pending &&
    (!needsOrganizer ||
      (!organizersPending && !organizersError && organizers.length > 0));

  function submit(data: ItineraryFormData): void {
    const { organizerId, ...itineraryData } = data;
    if (role === "ADMIN" && !itinerary) {
      if (!organizerId) {
        form.setError("organizerId", {
          type: "required",
          message: "Selecione uma organização.",
        });
        return;
      }
      onSubmit({ ...itineraryData, organizerId });
      return;
    }

    onSubmit(itineraryData);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-6">
        {role === "ADMIN" && !itinerary && (
          <div className="space-y-3">
            <Label htmlFor="itinerary-organizer">Organização</Label>
            <select
              id="itinerary-organizer"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              disabled={pending || organizersPending || organizersError}
              {...form.register("organizerId")}
            >
              <option value="">Selecione uma organização</option>
              {organizers.map((organizer) => (
                <option key={organizer.id} value={organizer.id}>
                  {organizer.name}
                </option>
              ))}
            </select>
            {form.formState.errors.organizerId && (
              <p className="text-sm text-destructive" role="alert">
                {form.formState.errors.organizerId.message}
              </p>
            )}
            {organizersPending && (
              <p className="text-sm text-muted-foreground">
                Carregando organizações...
              </p>
            )}
            {organizersError && (
              <div className="flex items-center gap-2 text-sm">
                <p role="alert" className="text-destructive">
                  Não foi possível carregar as organizações.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onRetryOrganizers}
                >
                  Tentar novamente
                </Button>
              </div>
            )}
            {!organizersPending &&
              !organizersError &&
              organizers.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Cadastre uma organização antes de criar um roteiro.
                </p>
              )}
          </div>
        )}

        {role === "ADMIN" && itinerary && (
          <p className="text-sm">Organização: {itinerary.organizer.name}</p>
        )}
        {itinerary && (
          <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
            Salvar remove a aprovação e despublica todos os passeios vinculados
            a este roteiro.
          </p>
        )}

        <TextFormField
          form={form}
          name="title"
          label="Título"
          hint={itineraryHints.title}
          disabled={pending}
        />
        <div className="space-y-3">
          <FieldHint hint={itineraryHints.description}>
            <Label htmlFor="itinerary-description">Descrição</Label>
          </FieldHint>
          <Textarea
            id="itinerary-description"
            disabled={pending}
            {...form.register("description")}
          />
          {form.formState.errors.description && (
            <p className="text-sm text-destructive">
              {form.formState.errors.description.message}
            </p>
          )}
        </div>
        {(
          [
            ["descriptionBlocks", "Blocos de descrição"],
            ["itinerarySteps", "Etapas do roteiro"],
            ["packingChecklist", "Checklist pré-embarque"],
          ] as const
        ).map(([name, label]) => (
          <Controller
            key={name}
            control={form.control}
            name={name}
            render={({ field, fieldState }) => (
              <StructuredContentField
                label={label}
                value={field.value ?? []}
                onChange={field.onChange}
                disabled={pending}
                invalid={fieldState.invalid}
              />
            )}
          />
        ))}
        <TextFormField
          form={form}
          name="mainDestination"
          label="Destino principal"
          hint={itineraryHints.mainDestination}
          disabled={pending}
        />
        <div className="space-y-3">
          <FieldHint hint={itineraryHints.additionalDestinations}>
            <Label htmlFor="itinerary-additional-destinations">
              Destinos adicionais (um por linha)
            </Label>
          </FieldHint>
          <Textarea
            id="itinerary-additional-destinations"
            disabled={pending}
            {...form.register("additionalDestinations")}
          />
          {form.formState.errors.additionalDestinations && (
            <p className="text-sm text-destructive">
              {form.formState.errors.additionalDestinations.message}
            </p>
          )}
        </div>
        <Controller
          control={form.control}
          name="attractions"
          render={({ field }) => (
            <TagInput
              id="itinerary-attractions"
              label="Atrativos"
              hint={itineraryHints.attractions}
              value={Array.isArray(field.value) ? field.value : []}
              onChange={field.onChange}
              disabled={pending}
            />
          )}
        />
        <TextFormField
          form={form}
          name="activityType"
          label="Modalidade"
          hint={itineraryHints.activityType}
          disabled={pending}
        />
        <div className="space-y-3">
          <FieldHint hint={itineraryHints.difficulty}>
            <Label htmlFor="itinerary-difficulty">Dificuldade</Label>
          </FieldHint>
          <select
            id="itinerary-difficulty"
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            disabled={pending}
            {...form.register("difficulty")}
          >
            {difficultyOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <TextFormField
          form={form}
          name="difficultyOriginal"
          label="Detalhe da dificuldade (opcional)"
          hint={itineraryHints.difficultyOriginal}
          disabled={pending}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextFormField
            form={form}
            name="distanceKm"
            label="Distância (km)"
            hint={itineraryHints.distanceKm}
            type="number"
            disabled={pending}
          />
          <TextFormField
            form={form}
            name="elevationGainM"
            label="Ganho de elevação (m)"
            hint={itineraryHints.elevationGainM}
            type="number"
            disabled={pending}
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={pending}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={!canSave}>
            {pending ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
