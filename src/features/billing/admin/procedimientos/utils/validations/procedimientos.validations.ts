import { z } from "zod";
import type { ProcedimientosFormData } from "../../types/procedimientos-context.types";

/**
 * Validation schemas for procedimientos wizard steps
 */

// Step 0: Clasificación Normativa
const ClasificacionNormativaSchema = z.object({
  cupsSeleccionado: z
    .object({
      cups: z.string().min(1, "CUPS es requerido"),
      descripcion: z.string(),
      categoria_rips: z.string(),
    })
    .nullable(),
});

// Step 1: Detalles Procedimiento
const DetallesProcedimientoSchema = z.object({
  codigoInterno: z
    .string()
    .min(1, "Código interno es requerido")
    .min(3, "Código debe tener al menos 3 caracteres"),
  nombreInterno: z
    .string()
    .min(1, "Nombre interno es requerido")
    .min(3, "Nombre debe tener al menos 3 caracteres"),
  detalles: z
    .string()
    .min(1, "Detalles son requeridos")
    .min(10, "Detalles deben tener al menos 10 caracteres"),
  tieneSesiones: z.boolean(),
  requiereConsentimiento: z.boolean(),
});

// Step 2: Tarifas por Entidad
const TarifaItemSchema = z.object({
  entidadId: z.string().min(1, "Entidad es requerida"),
  descEntidad: z.string(),
  precio: z.number().min(0, "Precio debe ser mayor a 0"),
  nota: z.string().optional(),
});

const TarifasPorEntidadSchema = z.object({
  tarifas: z
    .array(TarifaItemSchema)
    .min(1, "Al menos una tarifa es requerida"),
});

/**
 * Validate a specific step
 */
export function validateStep(
  step: number,
  formData: ProcedimientosFormData
): { isValid: boolean; errors: Record<string, string> } {
  try {
    switch (step) {
      case 0: {
        const result = ClasificacionNormativaSchema.safeParse(
          formData.clasificacionNormativaData
        );
        if (!result.success) {
          const errors: Record<string, string> = {};
          result.error.errors.forEach((err) => {
            const path = err.path.join(".");
            errors[path] = err.message;
          });
          return { isValid: false, errors };
        }
        return { isValid: true, errors: {} };
      }

      case 1: {
        const result = DetallesProcedimientoSchema.safeParse(
          formData.detallesProcedimientoData
        );
        if (!result.success) {
          const errors: Record<string, string> = {};
          result.error.errors.forEach((err) => {
            const path = err.path.join(".");
            errors[path] = err.message;
          });
          return { isValid: false, errors };
        }
        return { isValid: true, errors: {} };
      }

      case 2: {
        const result = TarifasPorEntidadSchema.safeParse(
          formData.tarifasPorEntidadData
        );
        if (!result.success) {
          const errors: Record<string, string> = {};
          result.error.errors.forEach((err) => {
            const path = err.path.join(".");
            errors[path] = err.message;
          });
          return { isValid: false, errors };
        }
        return { isValid: true, errors: {} };
      }

      default:
        return { isValid: true, errors: {} };
    }
  } catch (error) {
    return {
      isValid: false,
      errors: { general: "Error during validation" },
    };
  }
}

/**
 * Validate all form data
 */
export function validateAllSteps(
  formData: ProcedimientosFormData
): { isValid: boolean; errors: Record<number, Record<string, string>> } {
  const allErrors: Record<number, Record<string, string>> = {};

  for (let step = 0; step < 3; step++) {
    const { isValid, errors } = validateStep(step, formData);
    if (!isValid) {
      allErrors[step] = errors;
    }
  }

  return {
    isValid: Object.keys(allErrors).length === 0,
    errors: allErrors,
  };
}
