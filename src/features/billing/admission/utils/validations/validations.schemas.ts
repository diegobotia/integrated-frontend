import { z } from "zod";

/**
 * ── Shared Validators ──────────────────────────────────────────────────────────
 *
 * Reusable Zod schemas for common field validations across admission sections
 */

/**
 * Documento (ID number) - accepts various Colombian ID formats
 */
export const documentoSchema = z
  .string()
  .min(5, "El documento debe tener al menos 5 caracteres")
  .max(20, "El documento no puede exceder 20 caracteres")
  .regex(/^[0-9a-zA-Z]+$/, "El documento solo puede contener números y letras");

/**
 * Email validation
 */
export const emailSchema = z
  .string()
  .email("Correo inválido")
  .max(100, "El correo no puede exceder 100 caracteres");

/**
 * Teléfono - Colombian phone format
 */
export const telefonoSchema = z
  .string()
  .min(7, "El teléfono debe tener al menos 7 dígitos")
  .max(15, "El teléfono no puede exceder 15 caracteres")
  .regex(/^[+]?[0-9\s\-()]*$/, "Formato de teléfono inválido");

/**
 * Nombre/Apellido
 */
export const nombreSchema = z
  .string()
  .min(2, "Debe tener al menos 2 caracteres")
  .max(100, "No puede exceder 100 caracteres")
  .regex(/^[a-zA-ZáéíóúñÁÉÍÓÚÑ\s]+$/, "Solo se permiten letras y espacios");

/**
 * Dirección
 */
export const direccionSchema = z
  .string()
  .min(1, "La dirección debe tener al menos 1 caracteres")
  .max(200, "La dirección no puede exceder 200 caracteres");

/**
 * Sangre (blood type)
 */
export const sangreSchema = z
  .string()
  .regex(/^(O|A|B|AB)[+-]$/, "Tipo de sangre inválido")
  .optional();

/**
 * Escolaridad (education level)
 */
export const escolaridadSchema = z
  .string()
  .min(1, "Selecciona un nivel de escolaridad")
  .optional();

/**
 * Fecha nacimiento - must be valid date and in the past
 */
export const fechaNacimientoSchema = z
  .date()
  .max(new Date(), "La fecha de nacimiento no puede ser en el futuro")
  .refine((date) => {
    const age = new Date().getFullYear() - date.getFullYear();
    return age >= 18;
  }, "Debes tener al menos 18 años");

/**
 * CUPS Code (procedimiento code)
 */
export const cupsCodeSchema = z
  .string()
  .min(1, "Selecciona un código CUPS")
  .regex(/^[0-9]{6}$/, "El código CUPS debe tener 6 dígitos");

/**
 * Required select field
 */
export const requiredSelectSchema = z.string().min(1, "Este campo es requerido");

/**
 * Monto (amount) - can be raw string or number
 */
export const montoSchema = z
  .string()
  .regex(/^[0-9]+$/, "Solo se permiten números")
  .refine((val) => parseInt(val, 10) > 0, "El monto debe ser mayor a 0")
  .transform((val) => parseInt(val, 10));

/**
 * File validation - check size and optional type
 */
export const fileSchema = (maxSizeInMB: number = 10, allowedTypes?: string[]) =>
  z
    .instanceof(File)
    .refine((file) => file.size <= maxSizeInMB * 1024 * 1024, `El archivo no puede exceder ${maxSizeInMB}MB`)
    .refine(
      (file) => !allowedTypes || allowedTypes.includes(file.type),
      `Tipo de archivo no permitido. Permitidos: ${allowedTypes?.join(", ")}`
    )
    .nullable();

/**
 * Código de transferencia (transaction code)
 */
export const codigoTransferenciaSchema = z
  .string()
  .min(5, "El código debe tener al menos 5 caracteres")
  .max(50, "El código no puede exceder 50 caracteres");

/**
 * Municipio selection
 */
export const municipioSchema = z.object({
  codigo: z.string().min(1, "Selecciona un municipio"),
  nombre: z.string(),
  cod_departamento: z.string(),
});

/**
 * Barrio
 */
export const barrioSchema = z.string().min(1, "Requerido");

/**
 * Estrato
 */
export const estratoSchema = z.string().min(1, "Requerido");

/**
 * Sexo
 */
export const sexoSchema = z.string().min(1, "Requerido");

/**
 * Estado Civil
 */
export const estadoCivilSchema = z.string().min(1, "Requerido");

/**
 * Ocupación
 */
export const ocupacionSchema = z.string().min(1, "Requerido");

/**
 * País Origen
 */
export const paisOrigenSchema = z.string().min(1, "Requerido");

/**
 * User Type (Tipo de usuario)
 */
export const userTypeSchema = z.string().min(1, "Requerido");

/**
 * Service Type (Tipo de servicio)
 */
export const serviceTypeSchema = z.string().min(1, "Requerido");

/**
 * Payment Method (Método de pago)
 */
export const paymentMethodSchema = z.string().min(1, "Requerido");

