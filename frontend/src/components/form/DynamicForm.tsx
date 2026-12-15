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

type Columns = 1 | 2 | 3 | 4;

interface DynamicFormProps<T extends FieldValues> {
  // Use the same form type to validate field names.
  title?: string;
  description?: string;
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
  /** Number of grid columns on larger screens. Defaults to 3 (previous behaviour). */
  columns?: Columns;
}

/** Grid template per column count. Always 1 column on mobile. */
const GRID_CLASSES: Record<Columns, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-4",
};

/** Existing behaviour for the 3-column layout. */
const COL_SPAN_CLASSES: Record<number, string> = {
  1: "lg:col-span-1",
  2: "lg:col-span-2",
  3: "lg:col-span-3",
  4: "lg:col-span-3",
  5: "lg:col-span-3",
  6: "lg:col-span-3",
};

/** colSpan -> class, per column layout. */
const SPAN_CLASSES: Record<Columns, Record<number, string>> = {
  1: { 1: "", 2: "", 3: "", 4: "", 5: "", 6: "" },
  2: {
    1: "sm:col-span-1",
    2: "sm:col-span-2",
    3: "sm:col-span-2",
    4: "sm:col-span-2",
    5: "sm:col-span-2",
    6: "sm:col-span-2",
  },
  3: COL_SPAN_CLASSES,
  4: {
    1: "sm:col-span-1",
    2: "sm:col-span-2",
    3: "sm:col-span-3",
    4: "sm:col-span-4",
    5: "sm:col-span-4",
    6: "sm:col-span-4",
  },
};

/** Classes for fields that must always take the full row. */
const FULL_WIDTH_CLASSES: Record<Columns, string> = {
  1: "",
  2: "sm:col-span-2",
  3: "sm:col-span-2 lg:col-span-3",
  4: "sm:col-span-4",
};

const FULL_WIDTH_TYPES = new Set(["textarea", "checkbox-group"]);

export function DynamicForm<T extends FieldValues>({
  title,
  description,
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
  columns = 3,
}: DynamicFormProps<T>) {
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-6 w-full mx-auto"
      >
        <div className={cn("grid gap-x-4 gap-y-5", GRID_CLASSES[columns])}>
          {config
            .filter((feild) => !feild.hidden)
            .map((field, index) => {
              const spanClass = FULL_WIDTH_TYPES.has(field.type)
                ? FULL_WIDTH_CLASSES[columns]
                : SPAN_CLASSES[columns][field.colSpan ?? 1];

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
                        {field.label}{" "}
                        {field?.required ? (
                          <span className="text-destructive">*</span>
                        ) : null}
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
