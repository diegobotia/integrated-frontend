import { procedimientoFormSchema } from "./validations.schemas";
import type { ProcedimientoFormValues } from "../../types/procedimientos.types";

export function getProcedimientoValidationErrors(
  values: ProcedimientoFormValues,
): string[] {
  const result = procedimientoFormSchema.safeParse(values);

  if (result.success) {
    return [];
  }

  return result.error.issues.map((issue) => issue.path.join("."));
}
