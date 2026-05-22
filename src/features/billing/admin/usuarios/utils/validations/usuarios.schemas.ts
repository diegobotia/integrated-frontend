import { z } from "zod";

export const usuarioFormSchema = z.object({
  email: z
    .string()
    .email("Email inválido")
    .min(1, "Email requerido"),
  name: z
    .string()
    .trim()
    .min(1, "Nombre requerido")
    .max(160, "Máximo 160 caracteres"),
  role_id: z
    .string()
    .uuid("Rol inválido")
    .min(1, "Rol requerido"),
  password: z
    .string()
    .min(8, "Mínimo 8 caracteres")
    .min(1, "Contraseña requerida"),
});

export const usuarioEditFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nombre requerido")
    .max(160, "Máximo 160 caracteres"),
  role_id: z
    .string()
    .uuid("Rol inválido")
    .min(1, "Rol requerido"),
});

export type UsuarioFormSchema = z.infer<typeof usuarioFormSchema>;
export type UsuarioEditFormSchema = z.infer<typeof usuarioEditFormSchema>;
