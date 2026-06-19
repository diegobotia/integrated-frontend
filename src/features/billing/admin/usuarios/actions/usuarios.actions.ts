"use server";

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function getAdminClient() {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Faltan variables de entorno de Supabase");
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function resetPasswordAction(userId: string, tempPassword: string): Promise<void> {
  const supabaseAdmin = getAdminClient();

  const trimmedUserId = userId.trim();
  const trimmedPassword = tempPassword.trim();

  if (!trimmedUserId) throw new Error("userId es requerido");
  if (!trimmedPassword) throw new Error("tempPassword es requerido");

  const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(
    trimmedUserId,
    { password: trimmedPassword }
  );

  if (authError) {
    throw new Error(`No se pudo actualizar la contraseña en Auth: ${authError.message}`);
  }

  const { error: profileError } = await supabaseAdmin
    .schema("core")
    .from("profiles")
    .update({ password_change_required: true })
    .eq("id", trimmedUserId);

  if (profileError) {
    throw new Error(`No se pudo marcar el profile: ${profileError.message}`);
  }
}

export async function createUsuarioAction(params: {
  email: string;
  password: string;
  name: string;
  roleId: string;
  nombre?: string;
  apellido?: string;
  numDoc?: string;
  tipoDoc?: string;
  registro?: string;
  especialidad?: string;
}): Promise<string> {
  const supabaseAdmin = getAdminClient();

  const email = params.email.trim();
  const password = params.password.trim();
  const name = params.nombre && params.apellido
    ? `${params.nombre.trim()} ${params.apellido.trim()}`
    : params.name.trim();
  const roleId = params.roleId.trim();

  if (!email) throw new Error("email es requerido");
  if (!password) throw new Error("password es requerido");
  if (!roleId) throw new Error("roleId es requerido");

  const { data, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (authError) {
    throw new Error(`No se pudo crear el usuario en Auth: ${authError.message}`);
  }

  const userId = data.user?.id;
  if (!userId) {
    throw new Error("No se obtuvo el id del usuario creado");
  }

  let medicoId: string | null = null;

  if (params.nombre && params.apellido && params.numDoc) {
    const { data: medicoData, error: medicoError } = await supabaseAdmin
      .schema("hc")
      .from("medicos")
      .insert({
        nombre: params.nombre.trim(),
        apellido: params.apellido.trim(),
        tipo_doc: params.tipoDoc || "13",
        num_doc: params.numDoc.trim(),
        registro: params.registro?.trim() || null,
        especialidad: params.especialidad?.trim() || null,
        activo: true,
      })
      .select("id")
      .single();

    if (medicoError) {
      throw new Error(`No se pudo crear el médico: ${medicoError.message}`);
    }

    medicoId = medicoData?.id ?? null;
  }

  const { error: profileError } = await supabaseAdmin
    .schema("core")
    .from("profiles")
    .upsert({
      id: userId,
      email,
      name,
      role_id: roleId,
      password_change_required: true,
      medico_id: medicoId,
    });

  if (profileError) {
    throw new Error(`No se pudo crear el profile: ${profileError.message}`);
  }

  return userId;
}
