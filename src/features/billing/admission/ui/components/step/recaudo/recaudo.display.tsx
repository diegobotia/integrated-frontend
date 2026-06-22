"use client";

import { useRecaudoLogic } from "@/features/billing/admission/hooks/step/recaudo/useRecaudoLogic";
import { RecaudoSection } from "@/features/billing/admission/ui/components/step/recaudo/recaudo.section";

type StepRecaudoProps = {
  validationErrors?: string[];
};

/**
 * Step 3: Payment Collection (Recaudo)
 * Specify payment method, amount, and proof of payment
 */
export function StepRecaudo({ validationErrors = [] }: StepRecaudoProps) {
  const logica = useRecaudoLogic();

  return (
    <div className="flex h-full w-full min-h-0 items-start justify-center">
      <RecaudoSection
        data={logica.recaudoData}
        pagoData={logica.generalData}
        constants={{ bancos: logica.bancos, mediosPago: logica.mediosPago }}
        onChange={logica.updateField}
        onPagoChange={logica.updatePagoField}
        showMetodoPagoError={validationErrors.includes("metodoPago")}
        showBancoNombreError={validationErrors.includes("bancoNombre")}
        showCodigoTransferenciaError={validationErrors.includes("codigoTransferencia")}
        showTieneComprobanteError={validationErrors.includes("tieneComprobante")}
      />
    </div>
  );
}
