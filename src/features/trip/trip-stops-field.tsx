"use client";

import {
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { FieldHint } from "@/components/forms/field-hint";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { TripFormInput } from "./trip.schema";

export const stopTypeLabels = {
  BOARDING: "Embarque",
  DROPOFF: "Desembarque",
  STOP: "Parada",
} as const;

const selectClass = "w-full rounded-md border bg-background px-3 py-2 text-sm";

export function TripStopsField({
  control,
  register,
  errors,
  suggestions,
  hint,
  disabled,
}: {
  control: Control<TripFormInput>;
  register: UseFormRegister<TripFormInput>;
  errors: FieldErrors<TripFormInput>;
  suggestions: string[];
  hint: string;
  disabled?: boolean;
}) {
  const { fields, append, remove } = useFieldArray({ control, name: "stops" });

  return (
    <div className="space-y-3 py-2">
      <FieldHint hint={hint}>
        <Label>Embarque, desembarque e paradas</Label>
      </FieldHint>
      <datalist id="trip-stop-suggestions">
        {suggestions.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      {fields.map((field, index) => (
        <div
          key={field.id}
          className="grid gap-2 rounded-md border p-2 sm:grid-cols-[9rem_1fr_7rem_auto]"
        >
          <select
            aria-label="Tipo"
            className={selectClass}
            disabled={disabled}
            {...register(`stops.${index}.type`)}
          >
            {Object.entries(stopTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <Input
            aria-label="Local"
            placeholder="Local"
            list="trip-stop-suggestions"
            disabled={disabled}
            {...register(`stops.${index}.name`)}
          />
          <Input
            aria-label="Horário"
            type="time"
            disabled={disabled}
            {...register(`stops.${index}.time`)}
          />
          <Button
            type="button"
            variant="ghost"
            aria-label="Remover parada"
            disabled={disabled}
            onClick={() => remove(index)}
          >
            <Trash2Icon className="size-4" />
          </Button>
          <Input
            aria-label="Observação"
            placeholder="Observação (opcional)"
            className="sm:col-span-4"
            disabled={disabled}
            {...register(`stops.${index}.notes`)}
          />
          {errors.stops?.[index] && (
            <p className="text-sm text-destructive sm:col-span-4" role="alert">
              {errors.stops[index]?.name?.message ??
                errors.stops[index]?.time?.message ??
                "Verifique os dados da parada."}
            </p>
          )}
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        disabled={disabled || fields.length >= 30}
        onClick={() =>
          append({ type: "BOARDING", name: "", time: "", notes: "" })
        }
      >
        <PlusIcon className="size-4" /> Adicionar local
      </Button>
    </div>
  );
}
