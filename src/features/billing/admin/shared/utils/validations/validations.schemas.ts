import { z } from "zod";

export const codigoInternoSchema = z
  .string()
  .trim()
  .min(1, "Requerido")
  .max(30, "Máximo 30 caracteres")
  .regex(/^[A-Za-z0-9\-_.]+$/, "Solo se permiten letras, números y - _ .");

export const nombreInternoSchema = z
  .string()
  .trim()
  .min(1, "Requerido")
  .max(160, "Máximo 160 caracteres");

export const detalleSchema = z
  .string()
  .trim()
  .max(500, "Máximo 500 caracteres")
  .optional()
  .default("");

export const servicioHabilitadoSchema = z
  .string()
  .min(1, "Requerido");

export const cupsSchema = z
  .string()
  .min(1, "Requerido");

export const tarifaEntidadSchema = z
  .string()
  .min(1, "Requerido");

export const tarifaPrecioSchema = z
  .number({ invalid_type_error: "Requerido" })
  .positive("Debe ser mayor a cero");

export const tarifaDraftSchema = z.object({
  tempId: z.string().min(1),
  entidadId: tarifaEntidadSchema,
  entidadSigla: z.string().min(1),
  entidadNombre: z.string().min(1),
  precio: tarifaPrecioSchema,
  nota: z.string().trim().max(250, "Máximo 250 caracteres").optional().default(""),
});

export const procedimientoFormSchema = z
  .object({
    codigo_interno: codigoInternoSchema,
    nombre_interno: nombreInternoSchema,
    detalle: detalleSchema,
    cod_servicio: servicioHabilitadoSchema,
    cups: cupsSchema,
    activo: z.boolean(),
    tarifas: z.array(tarifaDraftSchema),
  })
  .superRefine((data, ctx) => {
    const entityIds = new Set<string>();
    data.tarifas.forEach((tarifa, index) => {
      if (entityIds.has(tarifa.entidadId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tarifas", index, "entidadId"],
          message: "La entidad ya fue agregada",
        });
        return;
      }

      entityIds.add(tarifa.entidadId);
    });
  });

export type ProcedimientoFormSchema = z.infer<typeof procedimientoFormSchema>;
export type TarifaDraftSchema = z.infer<typeof tarifaDraftSchema>;
