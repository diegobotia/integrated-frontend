"use client";

import { useBillingAccounts } from "@/features/billing/medical-accounts/hooks/useBillingAccounts";
import type { ClosedAccountRow } from "@/features/billing/medical-accounts/service/billing.service";
import { MedicalAttentionsClassicView } from "@/features/billing/medical-accounts/components";
import type { MedicalAttention } from "@/features/billing/medical-accounts/types/attentions.types";

function mapAccountToAttention(row: ClosedAccountRow): MedicalAttention {
  const totalAmount = (row.servicios ?? []).reduce(
    (sum, s) => sum + (s.cantidad || 0) * (s.precio_unitario || 0),
    0,
  );

  return {
    id: row.id,
    patientName: row.paciente_nombre_completo,
    patientId: row.paciente_num_identificacion,
    entidadName: row.entidad_razon_social,
    date: row.fecha_apertura,
    totalAmount,
    status: "pending_billing",
    services: (row.servicios ?? []).map((s) => ({
      code: s.codigo,
      description: s.descripcion,
      quantity: s.cantidad,
      unitPrice: s.precio_unitario,
    })),
  };
}

export default function BillingPage() {
  const { accounts, isLoading, isFetching, refetch } = useBillingAccounts();

  const attentions: MedicalAttention[] = accounts.map(mapAccountToAttention);

  return (
    <MedicalAttentionsClassicView
      attentions={attentions}
      isLoading={isLoading || isFetching}
      onRefresh={async () => { await refetch(); }}
    />
  );
}
