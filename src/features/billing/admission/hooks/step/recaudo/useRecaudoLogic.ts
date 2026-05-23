import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";
import { admissionService } from "@/shared/services/admissionService";
import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";

/**
 * Encapsulates all logic for the recaudo (payment) section
 */
export function useRecaudoLogic() {
  const recaudoData = useAdmissionStore(
    (s) => s.formData.formularioRecaudoData,
  );

  const generalData = useAdmissionStore(
    (s) => s.formData.formularioPacienteRequisitosMedicosData,
  );

  const setFormularioRecaudoData = useAdmissionStore(
    (s) => s.setFormularioRecaudoData,
  );
  const setFormularioPacienteRequisitosMedicosData = useAdmissionStore(
    (s) => s.setFormularioPacienteRequisitosMedicosData,
  );

  const bancosQuery = useQuery({
    queryKey: ["bancos"],
    queryFn: () => admissionService.getBancos(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const mediosPagoQuery = useQuery({
    queryKey: ["medios-pago"],
    queryFn: () => admissionService.getMediosPago(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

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
    bancos: bancosQuery.data ?? [],
    bancosLoading: bancosQuery.isLoading,
    mediosPago: mediosPagoQuery.data ?? [],
    recaudoData,
    updateField,
    updatePagoField,
    generalData,
  };
}
