"use client";

import { useState } from "react";
import { useBillingAccounts } from "@/features/billing/medical-accounts/hooks/useBillingAccounts";
import type { MedicalAccountRow } from "@/features/billing/medical-accounts/service/billing.service";
import { MedicalAttentionsClassicView } from "@/features/billing/medical-accounts/components";
import type { MedicalAttention } from "@/features/billing/medical-accounts/types/attentions.types";

function mapAccountToAttention(row: MedicalAccountRow): MedicalAttention {
  const totalAmount = row.totalAmount ?? 0;

  return {
    id: row.id,
    patientName: row.paciente_nombre_completo,
    patientId: row.paciente_num_identificacion ?? "",
    entidadName: row.entidad_razon_social,
    date: row.fecha_apertura,
    totalAmount,
    status: row.estado,
    services: (row.servicios ?? []).map((s) => ({
      code: s.codigo,
      description: s.descripcion,
      quantity: s.cantidad,
      unitPrice: s.precio_unitario,
      cupsCode: s.cups_codigo,
      cupsDescription: s.cups_descripcion,
    })),
    codMedioPago: row.cod_medio_pago,
    idBanco: row.id_banco,
    referencia: row.referencia,
    urlComprobante: row.url_comprobante,
    nota: row.nota,
    numAutorizacion: row.num_autorizacion,
    autorizacionArchivoId: row.autorizacion_archivo_id,
    firmaAsistenciaArchivoId: row.firmaAsistenciaArchivoId,
    consentimientoArchivoId: row.consentimientoArchivoId,
    tipoRecaudoDescripcion: row.tipo_recaudo_descripcion,
    valorRecaudo: row.valor_recaudo,
  };
}

export default function BillingPage() {
  const [page, setPage] = useState(0);
  const { accounts, totalPages, isLoading, isFetching, refetch } = useBillingAccounts({ page, size: 10 });

  const attentions: MedicalAttention[] = accounts.map(mapAccountToAttention);

  return (
    <MedicalAttentionsClassicView
      attentions={attentions}
      isLoading={isLoading || isFetching}
      onRefresh={async () => {
        await refetch();
      }}
      onBilled={refetch}
      page={page}
      pageCount={totalPages}
      onPageChange={setPage}
    />
  );
}
