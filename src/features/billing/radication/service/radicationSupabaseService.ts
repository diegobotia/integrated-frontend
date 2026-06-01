import { supabase } from "@/shared/lib/supabase/client";
import type { ERP, FacturaRadicacion } from "@/features/billing/radication/types/radication.types";

const ENTIDAD_COLORS: Record<string, string> = {
  "860002503": "hsl(50, 70%, 50%)",
  "860002183": "hsl(210, 60%, 45%)",
  "800226175": "hsl(35, 80%, 50%)",
  "860011153": "hsl(145, 60%, 40%)",
};

const NITS_HABILITADOS = ["860002503"];

export async function getErpsForRadicacion(): Promise<ERP[]> {
  const { data, error } = await supabase
    .schema("core")
    .from("entidades")
    .select("num_identificacion, razon_social, esta_activo")
    .eq("esta_activo", true)
    .in("num_identificacion", NITS_HABILITADOS);

  if (error) {
    console.error("Error fetching entidades:", error);
    return [];
  }

  return (data || []).map((entidad) => ({
    id: entidad.num_identificacion,
    nombre: entidad.razon_social,
    tipo: "ARL" as const,
    color: ENTIDAD_COLORS[entidad.num_identificacion] || "hsl(0, 0%, 50%)",
  }));
}

export async function getFacturasForEntidad(nit: string): Promise<FacturaRadicacion[]> {
  const { data: entidad } = await supabase
    .schema("core")
    .from("entidades")
    .select("id")
    .eq("num_identificacion", nit)
    .single();

  if (!entidad) return [];

  const { data: cuentas } = await supabase
    .schema("core")
    .from("cuentas_medicas")
    .select("id, id_paciente, fecha_apertura, estado")
    .eq("id_entidad", entidad.id)
    .eq("estado", "facturada");

  if (!cuentas || cuentas.length === 0) return [];

  const cuentaIds = cuentas.map((c) => c.id);

  const { data: facturas, error } = await supabase
    .schema("facturacion")
    .from("facturas")
    .select("cufe, num_factura, valor_total, id_paciente, id_cuenta_medica, estado_radicacion")
    .in("id_cuenta_medica", cuentaIds)
    .eq("estado_radicacion", "SIN_RADICAR");

  if (error || !facturas || facturas.length === 0) return [];

  const pacienteIds = [...new Set(facturas.map((f) => f.id_paciente).filter(Boolean))];
  const { data: pacientes } = await supabase
    .schema("core")
    .from("pacientes")
      .select("id, num_identificacion, nombres, apellidos, cod_tipo_identificacion")
    .in("id", pacienteIds);

  const pacienteMap = new Map((pacientes || []).map((p) => [p.id, p]));

  const numerosFormateados = await Promise.all(
    facturas.map(async (f) => {
      const { data } = await supabase.schema("facturacion").rpc("formatear_numero_factura", { p_cufe: f.cufe });
      return (data as string) || String(f.num_factura);
    })
  );

  return facturas.map((f, i) => {
    const paciente = f.id_paciente ? pacienteMap.get(f.id_paciente) : null;
    const nombre = paciente
      ? [paciente.nombres, paciente.apellidos].filter(Boolean).join(" ")
      : "Sin nombre";

    const cuenta = cuentas.find((c) => c.id === f.id_cuenta_medica);

    return {
      id: f.cufe,
      erpId: nit,
      paciente: nombre,
      documento: paciente?.num_identificacion || "",
      tipoDocumento: (paciente?.cod_tipo_identificacion as "CC" | "TI" | "CE" | "PA") || "CC",
      monto: f.valor_total || 0,
      fecha: cuenta?.fecha_apertura || "",
      cufe: f.cufe,
      cuv: "",
      numFacturaDisplay: numerosFormateados[i],
      estadoCufe: "validado" as const,
      estadoCuv: "validado" as const,
      estadoRadicacion: (f.estado_radicacion === "RADICADO" ? "radicada" : "pendiente") as "pendiente" | "radicada",
    };
  });
}
