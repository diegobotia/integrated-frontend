import type { ProcessingInvoice, StepDetail } from "@/features/billing/medical-accounts/types/attentions.types";
import type { FacturaListItem } from "@/shared/services/invoiceService";

const pendingStep = (): StepDetail => ({
  status: "pending",
  elapsed: null,
  startedAt: null,
  finishedAt: null,
});

const completedStep = (): StepDetail => ({
  status: "completed",
  elapsed: null,
  startedAt: null,
  finishedAt: null,
});

const errorStep = (msg?: string): StepDetail => ({
  status: "error",
  elapsed: null,
  startedAt: null,
  finishedAt: null,
  errorMsg: msg,
});

export function facturaListItemToProcessingInvoice(item: FacturaListItem): ProcessingInvoice {
  const steps = mapEstadoToSteps(item.estado);

  return {
    id: item.cufe,
    attentionId: item.numeroFactura,
    patientName: "",
    patientId: "",
    entidadName: "",
    amount: Number(item.valorTotal) || 0,
    createdAt: item.fechaRecibo,
    estado: item.estado,
    adquirenteNombre: item.adquirenteNombre ?? "",
    adquirenteNumIdentificacion: item.adquirenteNumIdentificacion ?? "",
    steps,
  };
}

function mapEstadoToSteps(estado: string): ProcessingInvoice["steps"] {
  switch (estado) {
    case "FACTURADA":
      return {
        dian: completedStep(),
        minsalud: pendingStep(),
        porRadicar: pendingStep(),
      };
    case "VALIDADA_MINSALUD":
      return {
        dian: completedStep(),
        minsalud: completedStep(),
        porRadicar: pendingStep(),
      };
    case "POR_RADICAR":
    case "RADICADA":
      return {
        dian: completedStep(),
        minsalud: completedStep(),
        porRadicar: completedStep(),
      };
    case "ANULADA":
      return {
        dian: errorStep("Factura anulada mediante nota crédito"),
        minsalud: pendingStep(),
        porRadicar: pendingStep(),
      };
    default:
      return {
        dian: pendingStep(),
        minsalud: pendingStep(),
        porRadicar: pendingStep(),
      };
  }
}
