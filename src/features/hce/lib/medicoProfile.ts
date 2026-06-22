import type { MedicoSesion } from "@/features/hce/lib/auth";

export async function getMedicoProfile(userId: string): Promise<MedicoSesion | null> {
  // Retornar perfil mockeado del médico para evitar consultas directas de base de datos a Supabase
  return {
    medicoId: userId,
    nombre: "Médico",
    apellido: "de Planta",
    tipoDoc: "CC",
    numDoc: "12345678",
    registroHash: "REG-994827",
    especialidad: "Medicina General",
    especialidades: ["Medicina General"],
    admin: false,
  };
}
