import { supabase } from "@/shared/lib/supabase/client";

export type ClosedAccountServicio = {
  codigo: string;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
};

export type ClosedAccountRow = {
  id: string;
  fecha_apertura: string;
  estado: string;
  paciente_num_identificacion: string;
  paciente_nombre_completo: string;
  entidad_razon_social: string;
  servicios: ClosedAccountServicio[];
};

export const billingService = {
  async getClosedAccounts(): Promise<ClosedAccountRow[]> {
    const { data, error } = await supabase
      .schema("facturacion")
      .rpc("get_closed_medical_accounts");

    if (error) {
      console.error("Error fetching closed medical accounts:", error);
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
};
