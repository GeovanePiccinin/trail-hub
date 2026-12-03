"use client";

import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { FieldHint } from "./field-hint";

interface TextFormFieldProps<TFieldValues extends FieldValues> {
  form: UseFormReturn<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label: string;
  hint?: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "number" | "datetime-local";
  disabled?: boolean;
}

export function TextFormField<TFieldValues extends FieldValues>({
  form,
  name,
  label,
  hint,
  placeholder,
  type = "text",
  disabled = false,
}: TextFormFieldProps<TFieldValues>) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FieldHint hint={hint}>
            <FormLabel>{label}</FormLabel>
          </FieldHint>

          <FormControl>
            <Input
              {...field}
              type={type}
              placeholder={placeholder}
              disabled={disabled}
            />
          </FormControl>

          <FormMessage />
        </FormItem>
      )}
    />
  );
}
