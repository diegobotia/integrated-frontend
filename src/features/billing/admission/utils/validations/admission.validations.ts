import { z } from "zod";
import {
  nombreSchema,
  emailSchema,
  telefonoSchema,
  barrioSchema,
  sexoSchema,
  estadoCivilSchema,
  ocupacionSchema,
} from "./validations.schemas";

// ── Step 1: Datos Personales ────────────────────────────────────────────────

export const Step1Schema = z
  .object({
    nombres: nombreSchema,
    apellidos: nombreSchema,
    telefono: telefonoSchema,
    correo: emailSchema,
    departamento: z.string().min(1, "Requerido"),
    municipio: z.string().min(1, "Requerido"),
    detalles: z.string().min(1, "Requerido"),
    codZonaTerritorial: z.string().min(1, "Requerido"),
    barrio: barrioSchema,
    estrato: z.number().min(1, "Requerido"),
    grupoSanguineo: z.string().min(1, "Requerido"),
    fechaNacimiento: z.union([z.date(), z.string().min(1, "Requerido")]), // It might be a string in formData based on how it's checked
    genero: sexoSchema,
    estadoCivil: estadoCivilSchema,
    escolaridad: z.string().min(1, "Requerido"),
    ocupacion: ocupacionSchema,
    paisOrigen: z.number(),
    tieneAcompañante: z.boolean(),
    acompañante: z
      .object({
        nombres: z.string().optional(),
        telefono: z.string().optional(),
        parentesco: z.string().optional(),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (
      typeof data.fechaNacimiento === "string" &&
      !data.fechaNacimiento.trim()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["fechaNacimiento"],
        message: "Requerido",
      });
    }

    // Companion / contact family details are mandatory
    const acc = data.acompañante;

    if (!acc?.nombres?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["acompañante", "nombres"],
        message: "Requerido",
      });
    }

    if (!acc?.telefono?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["acompañante", "telefono"],
        message: "Requerido",
      });
    }

    if (!acc?.parentesco?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["acompañante", "parentesco"],
        message: "Requerido",
      });
    }
  });

// ── Step 2: Requisitos Médicos ──────────────────────────────────────────────

export const Step2Schema = z
  .object({
    esParticular: z.boolean(),
    esTerapias: z.boolean(),
    entidad: z.string(),
    tieneSesiones: z.boolean(),
    cantidadSesiones: z.number(),
    sesionesAUtilizar: z.number(),
    tieneSoporteFisico: z.boolean(),
    numAutorizacion: z.string(),
    tieneSoporte: z.boolean(),
    tipoServicio: z.string().min(1, "Requerido"),
    codigo_cups: z.string().min(1, "Requerido"),
    tieneConsentimiento: z.boolean(),
    requiereConsentimiento: z.boolean(),
    tipoRecaudo: z.string().min(1, "Requerido"),
    valorUnitarioProcedimiento: z.number(),
    valorCopago: z.number().nullable(),
  })
  .superRefine((data, ctx) => {
    if (!data.esParticular) {
      if (!data.entidad.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["entidad"],
          message: "Requerido",
        });
      }

      if (!data.numAutorizacion.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["numAutorizacion"],
          message: "Requerido",
        });
      }

      if (data.tieneSoporteFisico && !data.tieneSoporte) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tieneSoporte"],
          message: "Requerido",
        });
      }
    }

    if (!data.codigo_cups.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["codigo_cups"],
        message: "Requerido",
      });
    }


    if (data.tieneSesiones) {
      if (!data.esParticular) {
        if (data.cantidadSesiones <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["cantidadSesiones"],
            message: "Requerido",
          });
        }
      }
    }

    if (data.valorUnitarioProcedimiento <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["valorUnitarioProcedimiento"],
        message: "Requerido",
      });
    }
  });

// ── Step 3: Firma ───────────────────────────────────────────────────────────

export const Step3Schema = z
  .object({
    tieneConsentimiento: z.boolean(),
    esTerapias: z.boolean(),
    requiereConsentimiento: z.boolean(),
    isReuse: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if ((data.esTerapias || data.requiereConsentimiento || data.isReuse) && !data.tieneConsentimiento) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["tieneConsentimiento"],
        message: "Requerido",
      });
    }
  });

// ── Step 4: Recaudo ─────────────────────────────────────────────────────────

export const Step4Schema = z
  .object({
    metodoPago: z.string().min(1, "Requerido"),
    bancoNombre: z.string().optional().default(""),
    codigoTransferencia: z.string().optional().default(""),
    tieneComprobante: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.metodoPago === "transferencia") {
      if (!data.bancoNombre?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["bancoNombre"],
          message: "Requerido",
        });
      }
      if (!data.codigoTransferencia?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["codigoTransferencia"],
          message: "Requerido",
        });
      }
      if (!data.tieneComprobante) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tieneComprobante"],
          message: "Requerido",
        });
      }
    }
  });

// ── Helper to format Zod errors for the form components ─────────────────────

export function getZodStepValidationErrors(
  step: number,
  formData: any,
  isReuse?: boolean,
): string[] {
  let result;

  switch (step) {
    case 1:
      result = Step1Schema.safeParse(formData.formularioPacienteData);
      break;
    case 2:
      result = Step2Schema.safeParse(formData.formularioPacienteRequisitosMedicosData);
      break;
    case 3:
      result = Step3Schema.safeParse({
        tieneConsentimiento: formData.formularioPacienteRequisitosMedicosData.tieneConsentimiento,
        esTerapias: formData.formularioPacienteRequisitosMedicosData.esTerapias,
        requiereConsentimiento: formData.formularioPacienteRequisitosMedicosData.requiereConsentimiento,
        isReuse: !!isReuse,
      });
      break;
    case 4:
      result = Step4Schema.safeParse(formData.formularioRecaudoData);
      break;
    default:
      return [];
  }

  if (result.success) return [];

  return result.error.issues.map((issue) => {
    const pathStr = issue.path.join(".");
    // Mapeos especiales para mantener compatibilidad con los componentes actuales
    if (pathStr === "direccion.detalle") return "direccion";
    if (pathStr.startsWith("authorizationDetails."))
      return issue.path[1] as string;
    return pathStr;
  });
}
