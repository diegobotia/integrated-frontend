import { z } from "zod";

const identificacionSchema = z
  .string()
  .trim()
  .min(1, "Requerido")
  .max(20, "Máximo 20 caracteres");

const razonSocialSchema = z
  .string()
  .trim()
  .min(2, "Mínimo 2 caracteres")
  .max(255, "Máximo 255 caracteres");

const emailSchema = z
  .string()
  .email("Email inválido")
  .optional()
  .or(z.literal(""));

const telefonoSchema = z
  .string()
  .regex(/^[+]?[0-9\s\-()]*$/, "Teléfono inválido")
  .optional()
  .or(z.literal(""));

// ─── Crear Entidad ─────────────────────────────────────────────────────

export const entidadFormSchema = z.object({
  num_identificacion: identificacionSchema,
  digito_verificacion: z.string().trim().min(1, "Requerido").max(5, "Máximo 5 caracteres"),
  razon_social: razonSocialSchema,
  id_tipo_usuario: z.string().min(1, "Requerido"),
  cod_responsabilidad_tributaria: z.string().min(1, "Requerido"),
  tipo_facturacion: z.string().min(1, "Requerido"),

  cod_departamento: z.string().min(1, "Requerido"),
  cod_municipio: z.string().min(1, "Requerido"),
  cod_zona_territorial: z.string().min(1, "Requerido"),
  detalle: z.string().trim().min(1, "Requerido").max(200, "Máximo 200 caracteres"),
  barrio: z.string().trim().min(1, "Requerido").max(100, "Máximo 100 caracteres"),

  email: z.string().min(1, "Requerido").email("Email inválido"),
  telefono: z.string().min(1, "Requerido").regex(/^[+]?[0-9\s\-()]*$/, "Teléfono inválido"),
});

// ─── Editar Entidad ────────────────────────────────────────────────────

export const entidadEditFormSchema = z.object({
  num_identificacion: identificacionSchema,
  digito_verificacion: z
    .string()
    .trim()
    .max(5, "Máximo 5 caracteres")
    .optional()
    .or(z.literal("")),
  razon_social: razonSocialSchema,
  id_tipo_usuario: z.string().optional().or(z.literal("")),
  cod_responsabilidad_tributaria: z.string().optional().or(z.literal("")),
  tipo_facturacion: z.enum(["POR_SESION", "ACUMULADO"]),

  // Dirección
  cod_departamento: z.string().optional().or(z.literal("")),
  cod_municipio: z.string().optional().or(z.literal("")),
  cod_zona_territorial: z.string().optional().or(z.literal("")),
  detalle: z
    .string()
    .trim()
    .max(200, "Máximo 200 caracteres")
    .optional()
    .or(z.literal("")),
  barrio: z
    .string()
    .trim()
    .max(100, "Máximo 100 caracteres")
    .optional()
    .or(z.literal("")),

  // Contacto
  email: emailSchema,
  telefono: telefonoSchema,
});

export type EntidadFormSchema = z.infer<typeof entidadFormSchema>;
export type EntidadEditFormSchema = z.infer<typeof entidadEditFormSchema>;
