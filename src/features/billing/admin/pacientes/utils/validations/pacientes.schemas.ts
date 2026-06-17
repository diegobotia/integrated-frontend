import { z } from "zod";

const nameRegex = /^[a-zA-ZáéíóúñÁÉÍÓÚÑ\s]+$/;
const phoneRegex = /^[+]?[0-9\s\-()]*$/;

export const pacienteFormSchema = z.object({
  nombres: z
    .string()
    .trim()
    .min(2, "Mínimo 2 caracteres")
    .max(100, "Máximo 100 caracteres")
    .regex(nameRegex, "Solo se permiten letras y espacios"),
  apellidos: z
    .string()
    .trim()
    .min(2, "Mínimo 2 caracteres")
    .max(100, "Máximo 100 caracteres")
    .regex(nameRegex, "Solo se permiten letras y espacios"),
  numIdentificacion: z
    .string()
    .trim()
    .min(1, "Mínimo 1 caracteres")
    .max(20, "Máximo 20 caracteres")
    .regex(/^[0-9a-zA-Z]+$/, "Solo se permiten números y letras"),
  codTipoIdentificacion: z.string().min(1, "Requerido"),
  fechaNacimiento: z.union([
    z.date(),
    z.string().refine((val) => {
      const parsed = Date.parse(val);
      return !isNaN(parsed);
    }, "Fecha inválida"),
  ]),
  idGenero: z.string().min(1, "Requerido"),
  idEstadoCivil: z.string().min(1, "Requerido"),
  idOcupacion: z.string().min(1, "Requerido"),
  idGrupoSanguineo: z.string().min(1, "Requerido"),
  idEscolaridad: z.string().min(1, "Requerido"),
  estrato: z.number().min(1, "Requerido"),
  idPaisOrigen: z.number().min(1, "Requerido"),
  idEntidad: z.string().nullable().optional(),
  codDepartamento: z.string().min(1, "Requerido"),
  codMunicipio: z.string().min(1, "Requerido"),
  codZonaTerritorial: z.string().min(1, "Requerido"),
  detalle: z.string().trim().min(1, "Requerido").max(200, "Máximo 200 caracteres"),
  barrio: z.string().trim().min(1, "Requerido").max(100, "Máximo 100 caracteres"),
  email: z.string().trim().email("Correo electrónico inválido").max(100, "Máximo 100 caracteres"),
  telefono: z
    .string()
    .trim()
    .min(7, "Mínimo 7 dígitos")
    .max(15, "Máximo 15 caracteres")
    .regex(phoneRegex, "Formato de teléfono inválido"),
});

export type PacienteFormSchema = z.infer<typeof pacienteFormSchema>;
