"use client";

import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller, type Resolver } from "react-hook-form";
import type { Role } from "@/generated/prisma/enums";
import { TagInput } from "@/components/forms/tag-input";
import { TextFormField } from "@/components/forms/text-form-field";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ItineraryOrganizerOption } from "@/features/itinerary/itinerary.query";
import type {
  TripItem,
  TripItineraryOption,
  TripSuggestions,
} from "./trip.query";
import { tripFormSchemas, type TripFormInput } from "./trip.schema";

type Mode = "existing" | "new";
export type TripSubmission = Record<string, unknown>;

const selectClass = "w-full rounded-md border bg-background px-3 py-2 text-sm";

const difficultyOptions = [
  ["UNCLASSIFIED", "Não classificada"],
  ["EASY", "Fácil"],
  ["MODERATE", "Moderada"],
  ["HARD", "Difícil"],
] as const;

const tripKeys = [
  "startDate",
  "endDate",
  "format",
  "basePrice",
  "priceDetails",
  "paymentConditions",
  "includedItems",
  "excludedItems",
  "logisticsDetails",
  "availabilityStatus",
  "remainingSpots",
] as const;

const textAreas = [
  ["priceDetails", "Detalhes de preço"],
  ["paymentConditions", "Condições de pagamento"],
  ["logisticsDetails", "Logística"],
] as const;

export function TripForm({
  role,
  trip,
  itineraries,
  itinerariesPending,
  itinerariesError,
  onRetryItineraries,
  organizers,
  suggestions,
  pending,
  onSubmit,
  onCancel,
}: {
  role: Role;
  trip?: TripItem;
  itineraries: TripItineraryOption[];
  itinerariesPending: boolean;
  itinerariesError: boolean;
  onRetryItineraries: () => void;
  organizers: ItineraryOrganizerOption[];
  suggestions: TripSuggestions;
  pending: boolean;
  onSubmit: (data: TripSubmission) => void;
  onCancel: () => void;
}) {
  const [chosenMode, setMode] = useState<Mode>("existing");
  const noItineraries =
    !itinerariesPending && !itinerariesError && itineraries.length === 0;
  const mode: Mode = noItineraries ? "new" : chosenMode;
  const resolver = useMemo(
    () =>
      zodResolver(
        trip ? tripFormSchemas.edit : tripFormSchemas[mode],
      ) as unknown as Resolver<TripFormInput>,
    [mode, trip],
  );
  const form = useForm<TripFormInput>({
    resolver,
    defaultValues: {
      startDate: trip?.startDate ?? "",
      endDate: trip?.endDate ?? "",
      format: trip?.format ?? "",
      basePrice: trip?.basePrice?.toString() ?? "",
      priceDetails: trip?.priceDetails ?? "",
      paymentConditions: trip?.paymentConditions ?? "",
      includedItems: trip?.includedItems ?? [],
      excludedItems: trip?.excludedItems ?? [],
      logisticsDetails: trip?.logisticsDetails ?? "",
      availabilityStatus: trip?.availabilityStatus ?? "UNKNOWN",
      remainingSpots: trip?.remainingSpots?.toString() ?? "",
      itineraryId: "",
      newItinerary: {
        title: "",
        description: "",
        mainDestination: "",
        additionalDestinations: "",
        attractions: [],
        activityType: "",
        difficulty: "UNCLASSIFIED",
        difficultyOriginal: "",
        distanceKm: "",
        elevationGainM: "",
        ...(role === "ADMIN" ? { organizerId: "" } : {}),
      },
    },
  });

  const needsOrganizer = role === "ADMIN" && !trip && mode === "new";
  const canSave =
    !pending && (trip || (!itinerariesPending && !itinerariesError));

  function submit(): void {
    const values = form.getValues();
    const payload: TripSubmission = {};
    for (const key of tripKeys) payload[key] = values[key];
    if (trip) {
      onSubmit(payload);
      return;
    }

    if (mode === "existing") {
      onSubmit({ ...payload, itineraryId: values.itineraryId });
      return;
    }

    if (needsOrganizer && !values.newItinerary?.organizerId) {
      form.setError("newItinerary.organizerId", {
        type: "required",
        message: "Selecione uma organização.",
      });
      return;
    }
    onSubmit({ ...payload, newItinerary: values.newItinerary });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
        {trip ? (
          <p className="text-sm">
            Roteiro: {trip.itinerary.title} ({trip.itinerary.organizer.name})
          </p>
        ) : (
          <fieldset className="space-y-3 rounded-md border p-3">
            <legend className="px-1 text-sm font-medium">Roteiro</legend>
            {itinerariesPending && (
              <p className="text-sm text-muted-foreground">
                Carregando roteiros...
              </p>
            )}
            {itinerariesError && (
              <div className="flex items-center gap-2 text-sm">
                <p role="alert" className="text-destructive">
                  Não foi possível carregar os roteiros.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onRetryItineraries}
                >
                  Tentar novamente
                </Button>
              </div>
            )}
            {!itinerariesPending && !itinerariesError && (
              <>
                {noItineraries ? (
                  <p className="text-sm text-muted-foreground">
                    Nenhum roteiro cadastrado. Informe os dados do novo roteiro.
                  </p>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={mode === "existing" ? "default" : "outline"}
                      aria-pressed={mode === "existing"}
                      onClick={() => setMode("existing")}
                    >
                      Roteiro existente
                    </Button>
                    <Button
                      type="button"
                      variant={mode === "new" ? "default" : "outline"}
                      aria-pressed={mode === "new"}
                      onClick={() => setMode("new")}
                    >
                      Novo roteiro
                    </Button>
                  </div>
                )}

                {mode === "existing" && (
                  <div className="space-y-2">
                    <Label htmlFor="trip-itinerary">Roteiro</Label>
                    <select
                      id="trip-itinerary"
                      className={selectClass}
                      disabled={pending}
                      {...form.register("itineraryId")}
                    >
                      <option value="">Selecione um roteiro</option>
                      {itineraries.map((itinerary) => (
                        <option key={itinerary.id} value={itinerary.id}>
                          {role === "ADMIN"
                            ? `${itinerary.title} — ${itinerary.organizer.name}`
                            : itinerary.title}
                        </option>
                      ))}
                    </select>
                    {form.formState.errors.itineraryId && (
                      <p className="text-sm text-destructive" role="alert">
                        Selecione um roteiro.
                      </p>
                    )}
                  </div>
                )}

                {mode === "new" && (
                  <div className="space-y-4">
                    {needsOrganizer && (
                      <div className="space-y-2">
                        <Label htmlFor="trip-organizer">Organização</Label>
                        <select
                          id="trip-organizer"
                          className={selectClass}
                          disabled={pending}
                          {...form.register("newItinerary.organizerId")}
                        >
                          <option value="">Selecione uma organização</option>
                          {organizers.map((organizer) => (
                            <option key={organizer.id} value={organizer.id}>
                              {organizer.name}
                            </option>
                          ))}
                        </select>
                        {form.formState.errors.newItinerary?.organizerId && (
                          <p className="text-sm text-destructive" role="alert">
                            Selecione uma organização.
                          </p>
                        )}
                      </div>
                    )}
                    <TextFormField
                      form={form}
                      name="newItinerary.title"
                      label="Título do roteiro"
                      disabled={pending}
                    />
                    <TextFormField
                      form={form}
                      name="newItinerary.mainDestination"
                      label="Destino principal"
                      disabled={pending}
                    />
                    <div className="space-y-2">
                      <Label htmlFor="trip-new-description">
                        Descrição do roteiro
                      </Label>
                      <Textarea
                        id="trip-new-description"
                        disabled={pending}
                        {...form.register("newItinerary.description")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="trip-new-additional">
                        Destinos adicionais (um por linha)
                      </Label>
                      <Textarea
                        id="trip-new-additional"
                        disabled={pending}
                        {...form.register(
                          "newItinerary.additionalDestinations",
                        )}
                      />
                    </div>
                    <Controller
                      control={form.control}
                      name="newItinerary.attractions"
                      render={({ field }) => (
                        <TagInput
                          id="trip-new-attractions"
                          label="Atrativos"
                          value={Array.isArray(field.value) ? field.value : []}
                          onChange={field.onChange}
                          disabled={pending}
                        />
                      )}
                    />
                    <TextFormField
                      form={form}
                      name="newItinerary.activityType"
                      label="Modalidade"
                      disabled={pending}
                    />
                    <div className="space-y-2">
                      <Label htmlFor="trip-new-difficulty">Dificuldade</Label>
                      <select
                        id="trip-new-difficulty"
                        className={selectClass}
                        disabled={pending}
                        {...form.register("newItinerary.difficulty")}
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
                      name="newItinerary.difficultyOriginal"
                      label="Dificuldade informada na origem"
                      disabled={pending}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <TextFormField
                        form={form}
                        name="newItinerary.distanceKm"
                        label="Distância (km)"
                        type="number"
                        disabled={pending}
                      />
                      <TextFormField
                        form={form}
                        name="newItinerary.elevationGainM"
                        label="Ganho de elevação (m)"
                        type="number"
                        disabled={pending}
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </fieldset>
        )}

        <fieldset className="space-y-4 rounded-md border p-3">
          <legend className="px-1 text-sm font-medium">Passeio</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextFormField
              form={form}
              name="startDate"
              label="Data de início"
              placeholder="AAAA-MM-DD"
              disabled={pending}
            />
            <TextFormField
              form={form}
              name="endDate"
              label="Data final"
              placeholder="AAAA-MM-DD"
              disabled={pending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="trip-format">Formato</Label>
            <select
              id="trip-format"
              className={selectClass}
              disabled={pending}
              {...form.register("format")}
            >
              <option value="">Não informado</option>
              <option value="DAY_TRIP">Bate-volta</option>
              <option value="MULTI_DAY">Vários dias</option>
            </select>
          </div>
          <TextFormField
            form={form}
            name="basePrice"
            label="Preço base (R$)"
            type="number"
            disabled={pending}
          />
          {textAreas.map(([name, label]) => (
            <div key={name} className="space-y-2">
              <Label htmlFor={`trip-${name}`}>{label}</Label>
              <Textarea
                id={`trip-${name}`}
                disabled={pending}
                {...form.register(name)}
              />
              {form.formState.errors[name] && (
                <p className="text-sm text-destructive" role="alert">
                  {form.formState.errors[name]?.message}
                </p>
              )}
            </div>
          ))}
          <Controller
            control={form.control}
            name="includedItems"
            render={({ field }) => (
              <TagInput
                id="trip-includedItems"
                label="Itens inclusos"
                value={Array.isArray(field.value) ? field.value : []}
                onChange={field.onChange}
                suggestions={suggestions.includedItems}
                disabled={pending}
              />
            )}
          />
          <Controller
            control={form.control}
            name="excludedItems"
            render={({ field }) => (
              <TagInput
                id="trip-excludedItems"
                label="Itens não inclusos"
                value={Array.isArray(field.value) ? field.value : []}
                onChange={field.onChange}
                suggestions={suggestions.excludedItems}
                disabled={pending}
              />
            )}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="trip-availability">Disponibilidade</Label>
              <select
                id="trip-availability"
                className={selectClass}
                disabled={pending}
                {...form.register("availabilityStatus")}
              >
                <option value="UNKNOWN">Desconhecida</option>
                <option value="AVAILABLE">Disponível</option>
                <option value="LAST_SPOTS">Últimas vagas</option>
                <option value="SOLD_OUT">Esgotado</option>
              </select>
            </div>
            <TextFormField
              form={form}
              name="remainingSpots"
              label="Vagas restantes"
              type="number"
              disabled={pending}
            />
          </div>
        </fieldset>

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
