import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";
import { admissionService } from "@/shared/services/admissionService";
import { useOptions } from "@/shared/hooks/useOptions";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useRef, useEffect } from "react";

export function useRequisitosMedicosLogic() {
  const options = useOptions();
  const requisitosMedicosData = useAdmissionStore(
    (s) => s.formData.formularioPacienteRequisitosMedicosData,
  );
  const accountDecision = useAdmissionStore((s) => s.accountDecision);
  const selectedMedicalAccountId = useAdmissionStore(
    (s) => s.selectedMedicalAccountId,
  );
  const previousEntidadRef = useRef(requisitosMedicosData.entidad);

  const isReuse =
    accountDecision === "reuse" && Boolean(selectedMedicalAccountId);

  const accountReuseData = useQuery({
    queryKey: ["medical-account-for-reuse", selectedMedicalAccountId],
    queryFn: () =>
      admissionService.getMedicalAccountForReuse(
        selectedMedicalAccountId as string,
      ),
    enabled: isReuse,
    staleTime: 0,
  });

  const tarifasPorEntidad = useQuery({
    queryKey: ["tarifas-por-entidad", requisitosMedicosData.entidad],
    queryFn: () =>
      admissionService.getTarifasPorEntidad(requisitosMedicosData.entidad),
    enabled: Boolean(requisitosMedicosData.entidad),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const categoriasRips = useQuery({
    queryKey: ["categorias-rips"],
    queryFn: () => admissionService.getCategoriasRips(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const setFormularioPacienteRequisitosMedicosData = useAdmissionStore(
    (s) => s.setFormularioPacienteRequisitosMedicosData,
  );

  const updateField = useCallback(
    <K extends keyof typeof requisitosMedicosData>(
      field: K,
      value: (typeof requisitosMedicosData)[K],
    ) => {
      setFormularioPacienteRequisitosMedicosData({ [field]: value });
    },
    [setFormularioPacienteRequisitosMedicosData],
  );

  useEffect(() => {
    if (isReuse) return;

    const previousEntidad = previousEntidadRef.current;

    if (previousEntidad !== requisitosMedicosData.entidad) {
      setFormularioPacienteRequisitosMedicosData({
        tipoServicio: "",
        descTipoServicio: "",
        codigo_cups: "",
        descCUPS: "",
        valorUnitarioProcedimiento: 0,
        esTerapias: false,
        tieneSesiones: false,
        cantidadSesiones: 0,
        sesionesAUtilizar: 1,
      });
      previousEntidadRef.current = requisitosMedicosData.entidad;
    }
  }, [
    isReuse,
    requisitosMedicosData.entidad,
    setFormularioPacienteRequisitosMedicosData,
  ]);

  return {
    requisitosMedicosData,
    updateField,
    tarifasPorEntidad,
    categoriasRips,
    options,
    isReuse,
    accountReuseData,
  };
}
