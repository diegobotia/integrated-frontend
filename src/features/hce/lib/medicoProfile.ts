import { supabase } from "@/shared/lib/supabase/client";
import type { MedicoSesion } from "@/features/hce/lib/auth";

let cachedProfile: MedicoSesion | null = null;
let cachedUserId: string | null = null;

export async function getMedicoProfile(userId: string): Promise<MedicoSesion | null> {
  if (cachedUserId === userId && cachedProfile) return cachedProfile;

  const { data: profileData, error } = await supabase
    .schema("core")
    .from("profiles")
    .select("medico_id, medico:medico_id(nombre, apellido, tipo_doc, num_doc, registro, especialidad), role:role_id(nombre)")
    .eq("id", userId)
    .single();

  if (error || !profileData) { cachedUserId = null; cachedProfile = null; return null; }

  const rolNombre = (profileData.roles as any)?.nombre ?? "";
  const esAdmin = ["administracion", "admin"].includes(rolNombre.toLowerCase());

  let medicoData: any = null;
  let especialidades: string[] = [];

  if (profileData.medico_id) {
    const { data: mData } = await supabase
      .schema("hc").from("medicos")
      .select("nombre, apellido, tipo_doc, num_doc, registro")
      .eq("id", profileData.medico_id).single();
    medicoData = mData;

    const { data: espData } = await supabase
      .schema("hc").from("medico_especialidades")
      .select("especialidad")
      .eq("medico_id", profileData.medico_id)
      .eq("activo", true);
    if (espData) especialidades = espData.map((e: any) => e.especialidad);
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