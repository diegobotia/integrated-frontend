import { supabase } from "@/shared/lib/supabase/client";
import type { MedicoSesion } from "@/features/hce/lib/auth";

let cachedProfile: MedicoSesion | null = null;
let cachedUserId: string | null = null;

export async function getMedicoProfile(userId: string): Promise<MedicoSesion | null> {
  if (cachedUserId === userId && cachedProfile) {
    return cachedProfile;
  }

  const { data, error } = await supabase
    .schema("core")
    .from("profiles")
    .select("nombre, apellido, tipo_doc, num_doc, registro_hash, especialidad, role")
    .eq("id", userId)
    .single();

  if (error || !data) {
    cachedUserId = null;
    cachedProfile = null;
    return null;
  }

  const profile: MedicoSesion = {
    medicoId: userId,
    nombre: data.nombre ?? "",
    apellido: data.apellido ?? "",
    tipoDoc: data.tipo_doc ?? "",
    numDoc: data.num_doc ?? "",
    registroHash: data.registro_hash ?? "",
    especialidad: data.especialidad ?? "",
    admin: data.role === "administracion",
  };

  cachedUserId = userId;
  cachedProfile = profile;
  return profile;
}

export function clearMedicoProfileCache(): void {
  cachedUserId = null;
  cachedProfile = null;
}
