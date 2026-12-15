import * as React from "react";
import { type FieldValues, type UseFormReturn } from "react-hook-form";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { FieldConfig } from "./types";
import { FormFieldsRenderer } from "./FieldRenderer";

interface DynamicFormProps<T extends FieldValues> {
  // Use the same form type to validate field names.
  config: FieldConfig<T>[];
  form: UseFormReturn<T>;
  onSubmit: (data: T) => void | Promise<void>;
  submitButtonText?: string;
  cancelButtonText?: string;
  btnclass?: string;
  loading?: boolean;
  btnVariant?: ButtonProps["variant"];
  onCancel?: () => void;

  disabled?: boolean;
}

const COL_SPAN_CLASSES: Record<number, string> = {
  1: "lg:col-span-1",
  2: "lg:col-span-2",
  3: "lg:col-span-3",
  4: "lg:col-span-3",
  5: "lg:col-span-3",
  6: "lg:col-span-3",
};

const FULL_WIDTH_TYPES = new Set(["textarea", "checkbox-group"]);

export function DynamicForm<T extends FieldValues>({
  config,
  form,
  onSubmit,
  submitButtonText = "Submit",
  cancelButtonText = "Cancel",
  btnclass,
  loading = false,
  btnVariant,
  disabled,
  onCancel,
}: DynamicFormProps<T>) {
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-6 w-full mx-auto"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-5">
          {config
            .filter((feild) => !feild.hidden)
            .map((field, index) => {
              const spanClass = FULL_WIDTH_TYPES.has(field.type)
                ? "sm:col-span-2 lg:col-span-3"
                : COL_SPAN_CLASSES[field.colSpan ?? 1];

              return (
                <FormField
                  key={`${field.name}-${index}`}
                  control={form.control}
                  name={field.name}
                  disabled={field.disable}
                  render={({ field: renderProps }) => (
                    <FormItem
                      className={cn("flex flex-col gap-1.5", spanClass)}
                    >
                      <FormLabel className="text-xs font-normal">
                        {field.label}
                      </FormLabel>

                      <FormControl>
                        <FormFieldsRenderer<T>
                          config={field}
                          fieldProps={renderProps}
                        />
                      </FormControl>

                      <FormMessage />
                    </FormItem>
                  )}
                />
              );
            })}
        </div>

        <div className="flex justify-end items-center gap-3 w-full pt-2">
          {onCancel && (
            <Button
              type="button"
              variant="secondary"
              onClick={onCancel}
              disabled={loading}
              className="px-5"
            >
              {cancelButtonText}
            </Button>
          )}

          <Button
            type="submit"
            className={cn("px-5 w-full", btnclass)}
            loading={loading}
            variant={btnVariant}
            disabled={loading || disabled}
          >
            {submitButtonText}
          </Button>
        </div>
      </form>
    </Form>
  );
}
