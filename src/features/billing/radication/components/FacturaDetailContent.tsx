import React from "react";
import { ScrollArea } from "@/components/ui";
import { DollarSign } from "lucide-react";
import { formatCOP } from "@/shared/lib/utils";
import { FacturaDetailContentProps } from "@/features/billing/radication/types/radication.types";
import { PatientAttentionDetail } from "@/components/shared/detail/PatientAttentionDetail";
import { ElectronicValidationDetail } from "@/components/shared/detail/ElectronicValidationDetail";

const FacturaDetailContent = React.memo(function FacturaDetailContent({ factura }: FacturaDetailContentProps) {
  const documento = `${factura.tipoDocumento}-${factura.documento}`;

  return (
    <ScrollArea className="flex-1 min-h-0">
      <div className="px-5 py-4 flex flex-col gap-5">

        {/* Paciente + Atención */}
        <PatientAttentionDetail
          patientRows={[
            { label: "Nombre", value: factura.paciente, copyValue: factura.paciente },
            { label: "Documento", value: documento, mono: true, copyValue: documento },
            { label: "Entidad (ARL)", value: factura.entidad, copyValue: factura.entidad },
          ]}
          attentionRows={[
            { label: "Fecha", value: factura.fechaAtencion, copyValue: factura.fechaAtencion },
            { label: "Cód. autorización", value: factura.codigoAutorizacion, mono: true, copyValue: factura.codigoAutorizacion },
            {
              label: "Monto facturado",
              value: <span className="flex items-center gap-1.5"><DollarSign className="h-3 w-3 shrink-0" />{formatCOP(factura.monto)}</span>,
              valueClassName: "font-bold text-primary",
            },
          ]}
        />

        <ElectronicValidationDetail cufe={factura.cufe} cuv={factura.cuv} />

      </div>
    </ScrollArea>
  );
});

export { FacturaDetailContent };
