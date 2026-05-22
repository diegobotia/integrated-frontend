"use server";

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function resetPasswordAction(userId: string, tempPassword: string): Promise<void> {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Faltan variables de entorno de Supabase para resetear contraseñas"
    );
  }

  const trimmedUserId = userId.trim();
  const trimmedPassword = tempPassword.trim();

  if (!trimmedUserId) {
    throw new Error("userId es requerido");
  }

  if (!trimmedPassword) {
    throw new Error("tempPassword es requerido");
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(
    trimmedUserId,
    {
      password: trimmedPassword,
    }
  );

  if (authError) {
    throw new Error(
      `No se pudo actualizar la contraseña en Auth: ${authError.message}`
    );
  }

  const { error: profileError } = await supabaseAdmin
    .schema("core")
    .from("profiles")
    .update({ password_change_required: true })
    .eq("id", trimmedUserId);

  if (profileError) {
    throw new Error(
      `No se pudo marcar el profile: ${profileError.message}`
    );
  }
}

export async function createUsuarioAction(params: {
  email: string;
  password: string;
  name: string;
  roleId: string;
}): Promise<string> {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Faltan variables de entorno de Supabase para crear usuarios");
  }

  const email = params.email.trim();
  const password = params.password.trim();
  const name = params.name.trim();
  const roleId = params.roleId.trim();

  if (!email) {
    throw new Error("email es requerido");
  }

  if (!password) {
    throw new Error("password es requerido");
  }

  if (!roleId) {
    throw new Error("roleId es requerido");
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (authError) {
    throw new Error(
      `No se pudo crear el usuario en Auth: ${authError.message}`,
    );
  }

  const userId = data.user?.id;
  if (!userId) {
    throw new Error("No se obtuvo el id del usuario creado");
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
    });

  if (profileError) {
    throw new Error(
      `No se pudo crear el profile: ${profileError.message}`,
    );
  }

  return userId;
}
