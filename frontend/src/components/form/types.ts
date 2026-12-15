import type { FieldValues, Path } from "react-hook-form";

export type FieldType =
  | "text"
  | "email"
  | "password"
  | "number"
  | "textarea"
  | "radio"
  | "date"
  | "select"
  | "multi-select"
  | "checkbox-single"
  | "checkbox-group";

export interface FieldOption {
  label: string;
  value: string;
}

export interface FieldConfig<T extends FieldValues = FieldValues> {
  name: Path<T>;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  options?: FieldOption[];
  colSpan?: 1 | 2 | 3 | 4 | 5 | 6;
  disable?: boolean;
  hidden?: boolean;
}
