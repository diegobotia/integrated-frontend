import { axiosClient } from "@/shared/services/httpClient";
import { ENDPOINTS } from "@/shared/lib/api/config";

export type MedicalAccountServicio = {
  codigo: string;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  cups_codigo: string | null;
  cups_descripcion: string | null;
};

export type MedicalAccountRow = {
  id: string;
  fecha_apertura: string;
  estado: string;
  paciente_num_identificacion: string;
  paciente_nombre_completo: string;
  entidad_razon_social: string;
  servicios: MedicalAccountServicio[];
  cod_medio_pago: number | null;
  id_banco: string | null;
  referencia: string | null;
  url_comprobante: string | null;
  nota: string | null;
  totalAmount: number;
  num_autorizacion: string | null;
  autorizacion_archivo_id: string | null;
  tipo_recaudo_descripcion: string | null;
  valor_recaudo: number | null;
};

export type PaginatedMedicalAccounts = {
  content: MedicalAccountRow[];
  totalPages: number;
  totalElements: number;
  pageNumber: number;
  pageSize: number;
};

export const billingService = {
  async getMedicalAccounts(page = 0, size = 10): Promise<PaginatedMedicalAccounts> {
    try {
      const response = await axiosClient.get<any>(
        `${ENDPOINTS.cuentasMedicas.list}?page=${page}&size=${size}&sort=fechaApertura,desc&noFacturadas=true`
      );

      const data = response.data;
      const content = (data?.content ?? []).map((row: any) => ({
        id: row.id,
        fecha_apertura: row.fechaApertura,
        estado: row.estado,
        paciente_num_identificacion: row.pacienteNumIdentificacion,
        paciente_nombre_completo: row.pacienteNombreCompleto,
        entidad_razon_social: row.entidadRazonSocial,
        servicios: (row.servicios ?? []).map((s: any) => ({
          codigo: s.codigo,
          descripcion: s.descripcion,
          cantidad: s.cantidad,
          precio_unitario: Number(s.precioUnitario ?? 0),
          cups_codigo: s.cupsCodigo ?? null,
          cups_descripcion: s.cupsDescripcion ?? null,
        })),
        cod_medio_pago: row.codMedioPago ?? null,
        id_banco: row.idBanco ?? null,
        referencia: row.referencia ?? null,
        url_comprobante: row.comprobanteArchivoId ?? null,
        nota: row.nota ?? null,
        totalAmount: row.total ? Number(row.total) : 0,
        num_autorizacion: row.numAutorizacion ?? null,
        autorizacion_archivo_id: row.autorizacionArchivoId ?? null,
        tipo_recaudo_descripcion: row.tipoRecaudoDescripcion ?? null,
        valor_recaudo: row.valorRecaudo ? Number(row.valorRecaudo) : null,
      }));

      return {
        content,
        totalPages: data?.totalPages ?? 0,
        totalElements: data?.totalElements ?? 0,
        pageNumber: data?.number ?? 0,
        pageSize: data?.size ?? size,
      };
    } catch (error) {
      console.error("Error fetching medical accounts:", error);
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        pageNumber: 0,
        pageSize: size,
      };
    }
  },

  async closeAccount(accountId: string, motivo: string): Promise<void> {
    await axiosClient.put(ENDPOINTS.cuentasMedicas.cerrar(accountId), { motivo });
  },
};
