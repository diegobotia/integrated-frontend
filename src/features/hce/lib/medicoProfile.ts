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
    .select("medico_id, medico:medico_id(nombre, apellido, tipo_doc, num_doc, registro, especialidad), role:role_id(nombre)")
    .eq("id", userId)
    .single();

  if (error || !data) {
    cachedUserId = null;
    cachedProfile = null;
    return null;
  }

  const medico = Array.isArray(data.medico) ? data.medico[0] : data.medico;
  const role = Array.isArray(data.role) ? data.role[0] : data.role;

  const profile: MedicoSesion = {
    medicoId: userId,
    nombre: medico?.nombre ?? "",
    apellido: medico?.apellido ?? "",
    tipoDoc: medico?.tipo_doc ?? "",
    numDoc: medico?.num_doc ?? "",
    registroHash: medico?.registro ?? "",
    especialidad: medico?.especialidad ?? "",
    admin: role?.nombre === "administracion",
  };

  cachedUserId = userId;
  cachedProfile = profile;
  return profile;
}

export function clearMedicoProfileCache(): void {
  cachedUserId = null;
  cachedProfile = null;
}
