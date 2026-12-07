"use client";

import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, Controller, type Resolver } from "react-hook-form";
import type { Role } from "@/generated/prisma/enums";
import { TagInput } from "@/components/forms/tag-input";
import { StructuredContentField } from "@/components/forms/structured-content-field";
import { FieldHint } from "@/components/forms/field-hint";
import { itineraryHints } from "@/features/itinerary/itinerary.hints";
import { TextFormField } from "@/components/forms/text-form-field";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ItineraryOrganizerOption } from "@/features/itinerary/itinerary.query";
import type {
  TripItem,
  TripItineraryOption,
  TripSuggestions,
} from "./trip.query";
import { TripStopsField } from "./trip-stops-field";
import { TripImagesField } from "./trip-images-field";
import { TripImageSelection } from "./trip-image-selection";
import { GuidePicker, type NewGuideInput } from "./guide-picker";
import type { GuideOption } from "@/features/guide/guide.query";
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
  "departureAt",
  "returnAt",
  "stops",
  "guideIds",
  "format",
  "basePrice",
  "priceDetails",
  "paymentConditions",
  "includedItems",
  "excludedItems",
  "includedDetails",
  "excludedDetails",
  "warnings",
  "logisticsDetails",
  "availabilityStatus",
  "remainingSpots",
] as const;

const tripHints = {
  startDate: "Data em que o passeio começa.",
  endDate: "Data em que o passeio termina. Em bate-volta, igual à de início.",
  format: "Bate-volta (no mesmo dia) ou vários dias.",
  departureAt: "Horário de saída na data de início (horário de Brasília).",
  returnAt: "Horário de retorno na data final (horário de Brasília).",
  stops:
    "Locais de embarque, desembarque e paradas no caminho, com horário previsto.",
  guides: "Guias que conduzem este passeio. Cadastre novos em Guias.",
  images: "Fotos do passeio. A capa aparece primeiro no catálogo.",
  basePrice: "Valor de referência por pessoa, em reais.",
  priceDetails:
    "Variações de preço, como camping, hospedagem ou desconto promocional.",
  paymentConditions: "Formas e condições para pagar e garantir a vaga.",
  includedItems: "O que já está no preço do passeio.",
  excludedItems: "O que o participante paga à parte ou precisa levar.",
  logisticsDetails:
    "Observações de horários e deslocamento, por exemplo 'retorno sujeito a imprevistos'.",
  warnings: "Avisos importantes sobre regras, clima ou segurança.",
  availabilityStatus: "Situação atual das vagas para o público.",
  remainingSpots: "Quantidade de vagas ainda disponíveis, se souber.",
  itinerary: "Percurso do passeio. Todo passeio tem um roteiro.",
  organizer: "Organização responsável pelo roteiro.",
} as const;

const textAreas = [
  ["priceDetails", "Detalhes de preço"],
  ["logisticsDetails", "Logística"],
  ["warnings", "Observações e atenção"],
] as const;

export function TripForm({
  role,
  trip,
  template,
  itineraries,
  itinerariesPending,
  itinerariesError,
  onRetryItineraries,
  organizers,
  suggestions,
  guideOptions,
  onCreateGuide,
  pending,
  onSubmit,
  onCancel,
}: {
  role: Role;
  trip?: TripItem;
  template?: TripItem;
  itineraries: TripItineraryOption[];
  itinerariesPending: boolean;
  itinerariesError: boolean;
  onRetryItineraries: () => void;
  organizers: ItineraryOrganizerOption[];
  suggestions: TripSuggestions;
  guideOptions: GuideOption[];
  onCreateGuide: (
    guide: NewGuideInput & { organizerId?: string },
  ) => Promise<string>;
  pending: boolean;
  onSubmit: (data: TripSubmission, images: File[]) => void;
  onCancel: () => void;
}) {
  const [chosenMode, setMode] = useState<Mode>("existing");
  const [images, setImages] = useState<File[]>([]);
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
  const base = trip ?? template;
  const form = useForm<TripFormInput>({
    resolver,
    defaultValues: {
      startDate: trip?.startDate ?? "",
      endDate: trip?.endDate ?? "",
      departureAt: trip?.departureAt ?? "",
      returnAt: trip?.returnAt ?? "",
      stops:
        base?.stops.map((stop) => ({
          ...stop,
          time: stop.time ?? "",
          notes: stop.notes ?? "",
        })) ?? [],
      guideIds: base?.guides.map((guide) => guide.id) ?? [],
      format: base?.format ?? "",
      basePrice: base?.basePrice?.toString() ?? "",
      priceDetails: base?.priceDetails ?? "",
      paymentConditions: base?.paymentConditions ?? [],
      includedItems: base?.includedItems ?? [],
      excludedItems: base?.excludedItems ?? [],
      includedDetails: base?.includedDetails ?? [],
      excludedDetails: base?.excludedDetails ?? [],
      warnings: base?.warnings ?? "",
      logisticsDetails: base?.logisticsDetails ?? "",
      availabilityStatus: trip?.availabilityStatus ?? "UNKNOWN",
      remainingSpots: trip?.remainingSpots?.toString() ?? "",
      itineraryId: template?.itineraryId ?? "",
      newItinerary: {
        title: "",
        description: "",
        descriptionBlocks: [],
        itinerarySteps: [],
        packingChecklist: [],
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
  const selectedItineraryId = useWatch({
    control: form.control,
    name: "itineraryId",
  });
  const newOrganizerId = useWatch({
    control: form.control,
    name: "newItinerary.organizerId",
  });
  const guideOrganizerId = trip
    ? trip.itinerary.organizerId
    : mode === "existing"
      ? itineraries.find((item) => item.id === selectedItineraryId)?.organizer
          .id
      : role === "ADMIN"
        ? newOrganizerId || undefined
        : undefined;
  const availableGuides = guideOptions.filter(
    (guide) =>
      role !== "ADMIN" ||
      (guideOrganizerId && guide.organizerId === guideOrganizerId),
  );
  const canSave =
    !pending && (trip || (!itinerariesPending && !itinerariesError));
  const startDate = useWatch({ control: form.control, name: "startDate" });
  const endDate = useWatch({ control: form.control, name: "endDate" });

  const dateFields = [
    {
      date: "startDate",
      time: "departureAt",
      dateLabel: "Data de início",
      timeLabel: "Horário de saída",
      value: startDate,
    },
    {
      date: "endDate",
      time: "returnAt",
      dateLabel: "Data final",
      timeLabel: "Horário de retorno",
      value: endDate,
    },
  ] as const;

  function submit(): void {
    const values = form.getValues();
    const payload: TripSubmission = {};
    for (const key of tripKeys) payload[key] = values[key];
    payload.guideIds = (values.guideIds ?? []).filter((id) =>
      availableGuides.some((guide) => guide.id === id),
    );
    if (trip) {
      onSubmit(payload, images);
      return;
    }

    if (mode === "existing") {
      onSubmit({ ...payload, itineraryId: values.itineraryId }, images);
      return;
    }

    if (needsOrganizer && !values.newItinerary?.organizerId) {
      form.setError("newItinerary.organizerId", {
        type: "required",
        message: "Selecione uma organização.",
      });
      return;
    }
    onSubmit({ ...payload, newItinerary: values.newItinerary }, images);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-6">
        {trip ? (
          <p className="text-sm">
            Roteiro: {trip.itinerary.title} ({trip.itinerary.organizer.name})
          </p>
        ) : (
          <fieldset className="space-y-5 rounded-md border p-5">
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
                  <div className="space-y-3">
                    <FieldHint hint={tripHints.itinerary}>
                      <Label htmlFor="trip-itinerary">Roteiro</Label>
                    </FieldHint>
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
                  <div className="space-y-6">
                    {needsOrganizer && (
                      <div className="space-y-3">
                        <FieldHint hint={tripHints.organizer}>
                          <Label htmlFor="trip-organizer">Organização</Label>
                        </FieldHint>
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
                      hint={itineraryHints.title}
                      disabled={pending}
                    />
                    <TextFormField
                      form={form}
                      name="newItinerary.mainDestination"
                      label="Destino principal"
                      hint={itineraryHints.mainDestination}
                      disabled={pending}
                    />
                    <div className="space-y-3">
                      <FieldHint hint={itineraryHints.description}>
                        <Label htmlFor="trip-new-description">
                          Descrição do roteiro
                        </Label>
                      </FieldHint>
                      <Textarea
                        id="trip-new-description"
                        disabled={pending}
                        {...form.register("newItinerary.description")}
                      />
                    </div>
                    {(
                      [
                        [
                          "newItinerary.descriptionBlocks",
                          "Blocos de descrição",
                        ],
                        ["newItinerary.itinerarySteps", "Etapas do roteiro"],
                        [
                          "newItinerary.packingChecklist",
                          "Checklist pré-embarque",
                        ],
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
                    <div className="space-y-3">
                      <FieldHint hint={itineraryHints.additionalDestinations}>
                        <Label htmlFor="trip-new-additional">
                          Destinos adicionais (um por linha)
                        </Label>
                      </FieldHint>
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
                          hint={itineraryHints.attractions}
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
                      hint={itineraryHints.activityType}
                      disabled={pending}
                    />
                    <div className="space-y-3">
                      <FieldHint hint={itineraryHints.difficulty}>
                        <Label htmlFor="trip-new-difficulty">Dificuldade</Label>
                      </FieldHint>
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
                      label="Detalhe da dificuldade (opcional)"
                      hint={itineraryHints.difficultyOriginal}
                      disabled={pending}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <TextFormField
                        form={form}
                        name="newItinerary.distanceKm"
                        label="Distância (km)"
                        hint={itineraryHints.distanceKm}
                        type="number"
                        disabled={pending}
                      />
                      <TextFormField
                        form={form}
                        name="newItinerary.elevationGainM"
                        label="Ganho de elevação (m)"
                        hint={itineraryHints.elevationGainM}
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

        <fieldset className="space-y-6 rounded-md border p-5">
          <legend className="px-1 text-sm font-medium">Passeio</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {dateFields.map(({ date, time, dateLabel, timeLabel, value }) => (
              <div key={date} className="space-y-4 rounded-md border p-4">
                <Controller
                  control={form.control}
                  name={date}
                  render={({ field, fieldState }) => (
                    <div className="space-y-3">
                      <FieldHint hint={tripHints[date]}>
                        <Label htmlFor={`trip-${date}`}>{dateLabel}</Label>
                      </FieldHint>
                      <Input
                        id={`trip-${date}`}
                        type="date"
                        disabled={pending}
                        value={field.value ?? ""}
                        onBlur={field.onBlur}
                        ref={field.ref}
                        onChange={(event) => {
                          const nextDate = event.target.value;
                          const existingTime = form
                            .getValues(time)
                            ?.slice(11, 16);
                          field.onChange(nextDate);
                          if (existingTime) {
                            form.setValue(
                              time,
                              nextDate ? `${nextDate}T${existingTime}` : "",
                              { shouldDirty: true, shouldValidate: true },
                            );
                          }
                        }}
                      />
                      {fieldState.error && (
                        <p className="text-sm text-destructive" role="alert">
                          {fieldState.error.message}
                        </p>
                      )}
                    </div>
                  )}
                />
                <Controller
                  control={form.control}
                  name={time}
                  render={({ field, fieldState }) => (
                    <div className="space-y-3">
                      <FieldHint hint={tripHints[time]}>
                        <Label htmlFor={`trip-${time}`}>
                          {timeLabel} (opcional)
                        </Label>
                      </FieldHint>
                      <Input
                        id={`trip-${time}`}
                        type="time"
                        disabled={pending || !value}
                        value={field.value?.slice(11, 16) ?? ""}
                        onBlur={field.onBlur}
                        ref={field.ref}
                        onChange={(event) =>
                          field.onChange(
                            event.target.value
                              ? `${value}T${event.target.value}`
                              : "",
                          )
                        }
                      />
                      {fieldState.error && (
                        <p className="text-sm text-destructive" role="alert">
                          {fieldState.error.message}
                        </p>
                      )}
                    </div>
                  )}
                />
                {trip?.[time] && trip[time]?.slice(0, 10) !== trip[date] && (
                  <p className="text-xs text-muted-foreground">
                    Registro anterior: {trip[time]?.replace("T", " ")}. Ele será
                    preservado até você alterar esta data ou horário.
                  </p>
                )}
              </div>
            ))}
          </div>
          <TripStopsField
            control={form.control}
            register={form.register}
            errors={form.formState.errors}
            suggestions={suggestions.stops}
            hint={tripHints.stops}
            disabled={pending}
          />
          <Controller
            control={form.control}
            name="guideIds"
            render={({ field }) => (
              <GuidePicker
                guides={availableGuides}
                value={Array.isArray(field.value) ? field.value : []}
                onChange={field.onChange}
                onCreate={(guide) =>
                  onCreateGuide({
                    ...guide,
                    ...(role === "ADMIN"
                      ? { organizerId: guideOrganizerId }
                      : {}),
                  })
                }
                canCreate={role !== "ADMIN" || Boolean(guideOrganizerId)}
                hint={tripHints.guides}
                emptyMessage={
                  role === "ADMIN" && !guideOrganizerId
                    ? "Selecione o roteiro ou a organização para ver os guias."
                    : "Nenhum guia cadastrado. Cadastre em Guias."
                }
                disabled={pending}
              />
            )}
          />
          {trip ? (
            <TripImagesField tripId={trip.id} hint={tripHints.images} />
          ) : (
            <TripImageSelection
              files={images}
              onChange={setImages}
              disabled={pending}
              hint={tripHints.images}
            />
          )}
          <div className="space-y-3">
            <FieldHint hint={tripHints.format}>
              <Label htmlFor="trip-format">Formato</Label>
            </FieldHint>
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
            hint={tripHints.basePrice}
            type="number"
            disabled={pending}
          />
          {textAreas.map(([name, label]) => (
            <div key={name} className="space-y-3">
              <FieldHint hint={tripHints[name]}>
                <Label htmlFor={`trip-${name}`}>{label}</Label>
              </FieldHint>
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
            name="paymentConditions"
            render={({ field }) => (
              <TagInput
                id="trip-paymentConditions"
                label="Condições de pagamento"
                hint={tripHints.paymentConditions}
                value={Array.isArray(field.value) ? field.value : []}
                onChange={field.onChange}
                suggestions={suggestions.paymentConditions}
                disabled={pending}
              />
            )}
          />
          {(
            [
              [
                "includedItems",
                "Itens inclusos",
                "includedDetails",
                "Detalhes dos itens inclusos",
              ],
              [
                "excludedItems",
                "Itens não inclusos",
                "excludedDetails",
                "Detalhes dos itens não inclusos",
              ],
            ] as const
          ).map(([items, label, details, detailsLabel]) => (
            <div key={items} className="space-y-4 rounded-md border p-4">
              <Controller
                control={form.control}
                name={items}
                render={({ field }) => (
                  <TagInput
                    id={`trip-${items}`}
                    label={label}
                    hint={tripHints[items]}
                    value={Array.isArray(field.value) ? field.value : []}
                    onChange={field.onChange}
                    suggestions={suggestions[items]}
                    disabled={pending}
                  />
                )}
              />
              <Controller
                control={form.control}
                name={details}
                render={({ field, fieldState }) => (
                  <StructuredContentField
                    label={detailsLabel}
                    value={field.value ?? []}
                    onChange={field.onChange}
                    disabled={pending}
                    invalid={fieldState.invalid}
                  />
                )}
              />
            </div>
          ))}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3">
              <FieldHint hint={tripHints.availabilityStatus}>
                <Label htmlFor="trip-availability">Disponibilidade</Label>
              </FieldHint>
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
              hint={tripHints.remainingSpots}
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
