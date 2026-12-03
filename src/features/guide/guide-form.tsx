"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { Role } from "@/generated/prisma/enums";
import { FieldHint } from "@/components/forms/field-hint";
import { TextFormField } from "@/components/forms/text-form-field";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import type { ItineraryOrganizerOption } from "@/features/itinerary/itinerary.query";
import type { GuideItem } from "./guide.query";
import {
  guideFormSchema,
  type AdminGuideData,
  type GuideData,
  type GuideFormInput,
} from "./guide.schema";

const hints = {
  organizer: "Organização à qual o guia pertence.",
  name: "Nome completo do guia ou condutor.",
  email: "Uso interno. Não é exibido ao público.",
  cadastur: "Número do registro no Cadastur, se houver. Uso interno.",
} as const;

export function GuideForm({
  role,
  guide,
  organizers,
  organizersPending,
  organizersError,
  onRetryOrganizers,
  pending,
  onSubmit,
  onCancel,
}: {
  role: Role;
  guide?: GuideItem;
  organizers: ItineraryOrganizerOption[];
  organizersPending: boolean;
  organizersError: boolean;
  onRetryOrganizers: () => void;
  pending: boolean;
  onSubmit: (data: GuideData | AdminGuideData) => void;
  onCancel: () => void;
}) {
  const form = useForm<GuideFormInput>({
    resolver: zodResolver(guideFormSchema),
    defaultValues: {
      name: guide?.name ?? "",
      email: guide?.email ?? "",
      cadastur: guide?.cadastur ?? "",
      ...(!guide && role === "ADMIN" ? { organizerId: "" } : {}),
    },
  });
  const needsOrganizer = role === "ADMIN" && !guide;
  const canSave =
    !pending &&
    (!needsOrganizer ||
      (!organizersPending && !organizersError && organizers.length > 0));

  function submit(values: GuideFormInput): void {
    const { organizerId, ...data } = values;
    const payload = {
      name: data.name,
      email: data.email ?? null,
      cadastur: data.cadastur ?? null,
    };
    if (needsOrganizer) {
      if (!organizerId) {
        form.setError("organizerId", {
          type: "required",
          message: "Selecione uma organização.",
        });
        return;
      }
      onSubmit({ ...payload, organizerId });
      return;
    }
    onSubmit(payload);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-6">
        {needsOrganizer && (
          <div className="space-y-3">
            <FieldHint hint={hints.organizer}>
              <Label htmlFor="guide-organizer">Organização</Label>
            </FieldHint>
            <select
              id="guide-organizer"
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
          </div>
        )}
        {role === "ADMIN" && guide && (
          <p className="text-sm">Organização: {guide.organizer.name}</p>
        )}
        <TextFormField
          form={form}
          name="name"
          label="Nome"
          hint={hints.name}
          disabled={pending}
        />
        <TextFormField
          form={form}
          name="email"
          label="E-mail (opcional)"
          hint={hints.email}
          type="email"
          disabled={pending}
        />
        <TextFormField
          form={form}
          name="cadastur"
          label="Cadastur (opcional)"
          hint={hints.cadastur}
          disabled={pending}
        />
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
