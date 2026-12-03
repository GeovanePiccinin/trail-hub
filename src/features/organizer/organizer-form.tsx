"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { TextFormField } from "@/components/forms/text-form-field";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import {
  createOrganizerSchema,
  type OrganizerData,
  type OrganizerInput,
} from "./organizer.schema";
import type { OrganizerItem } from "./organizer.query";

export function OrganizerForm({
  organizer,
  pending,
  onSubmit,
  onCancel,
}: {
  organizer?: OrganizerItem;
  pending: boolean;
  onSubmit: (data: OrganizerData) => void;
  onCancel: () => void;
}) {
  const form = useForm<OrganizerInput, undefined, OrganizerData>({
    resolver: zodResolver(createOrganizerSchema),
    defaultValues: {
      name: organizer?.name ?? "",
      description: organizer?.description ?? "",
      whatsapp: organizer?.whatsapp ?? "",
      instagramUrl: organizer?.instagramUrl ?? "",
      websiteUrl: organizer?.websiteUrl ?? "",
    },
  });
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <TextFormField
          form={form}
          name="name"
          label="Nome comercial"
          disabled={pending}
        />
        <div className="space-y-2">
          <label
            htmlFor="organizer-description"
            className="text-sm font-medium"
          >
            Descrição
          </label>
          <Textarea
            id="organizer-description"
            disabled={pending}
            {...form.register("description")}
          />
          {form.formState.errors.description && (
            <p className="text-sm text-destructive">
              {form.formState.errors.description.message}
            </p>
          )}
        </div>
        <TextFormField
          form={form}
          name="whatsapp"
          label="WhatsApp"
          placeholder="+5531999999999"
          disabled={pending}
        />
        <TextFormField
          form={form}
          name="instagramUrl"
          label="Instagram"
          placeholder="https://instagram.com/perfil"
          disabled={pending}
        />
        <TextFormField
          form={form}
          name="websiteUrl"
          label="Site"
          placeholder="https://exemplo.com"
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
          <Button type="submit" disabled={pending}>
            {pending ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
