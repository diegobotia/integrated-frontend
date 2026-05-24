import { supabase } from "@/shared/lib/supabase/client";

export type MedicalAccountServicio = {
  codigo: string;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
};

export type MedicalAccountRow = {
  id: string;
  fecha_apertura: string;
  estado: string;
  paciente_num_identificacion: string;
  paciente_nombre_completo: string;
  entidad_razon_social: string;
  servicios: MedicalAccountServicio[];
};

export const billingService = {
  async getMedicalAccounts(): Promise<MedicalAccountRow[]> {
    const { data, error } = await supabase
      .schema("facturacion")
      .rpc("get_medical_accounts");

    if (error) {
      console.error("Error fetching medical accounts:", error);
      return [];
    }

    return ((data ?? []) as any[]).map((row: any) => ({
      id: row.id,
      fecha_apertura: row.fecha_apertura,
      estado: row.estado,
      paciente_num_identificacion: row.paciente_num_identificacion,
      paciente_nombre_completo: row.paciente_nombre_completo,
      entidad_razon_social: row.entidad_razon_social,
      servicios: Array.isArray(row.servicios) ? row.servicios : [],
    }));
  },

  async closeAccount(accountId: string): Promise<void> {
    const { error } = await supabase
      .schema("core")
      .from("cuentas_medicas")
      .update({ estado: "cerrada" })
      .eq("id", accountId);

    if (error) {
      throw new Error("No se pudo cerrar la cuenta médica.");
    }
  },
};
