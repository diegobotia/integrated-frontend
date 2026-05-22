import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";
import { useCallback } from "react";

/**
 * Encapsulates all logic for the recaudo (payment) section
 *
 * Handles:
 * - Managing payment form fields
 * - Handling file uploads for payment proof
 * - Managing transfer details
 */
export function useRecaudoLogic() {
  const BANCOS = [
    { id: "banco1", descripcion: "Banco 1" },
    { id: "banco2", descripcion: "Banco 2" },
    { id: "banco3", descripcion: "Banco 3" },
    { id: "otro", descripcion: "Otro" },
  ];

  const recaudoData = useAdmissionStore(
    (s) => s.formData.formularioRecaudoData,
  );

  // TODO: esto es temporal para poder acceder a los datos del pago
  // osea en el step 2 se llena los valores necesarios para saber que
  // valor cobrar o mostrar en el recaudo
  const generalData = useAdmissionStore(
    (s) => s.formData.formularioPacienteRequisitosMedicosData,
  );

  const setFormularioRecaudoData = useAdmissionStore(
    (s) => s.setFormularioRecaudoData,
  );
  const setFormularioPacienteRequisitosMedicosData = useAdmissionStore(
    (s) => s.setFormularioPacienteRequisitosMedicosData,
  );

  const updateField = useCallback(
    <K extends keyof typeof recaudoData>(
      field: K,
      value: (typeof recaudoData)[K],
    ) => {
      setFormularioRecaudoData({ [field]: value });
    },
    [setFormularioRecaudoData],
  );

  const updatePagoField = useCallback(
    <K extends keyof typeof generalData>(
      field: K,
      value: (typeof generalData)[K],
    ) => {
      setFormularioPacienteRequisitosMedicosData({ [field]: value });
    },
    [setFormularioPacienteRequisitosMedicosData],
  );

  return {
    bancos: BANCOS,
    recaudoData,
    updateField,
    updatePagoField,
    generalData
  };
}
