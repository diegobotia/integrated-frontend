import { useMemo, useCallback } from "react";
import { admissionService } from "@/shared/services/admissionService";
import { emptyPatientMap } from "@/features/billing/admission/types/patient-constants";
import { useOptions } from "@/shared/hooks/useOptions";
import { mapPacienteToPersonalData } from "@/features/billing/admission/types/patient-mappers";
import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";
import type { PacienteFull } from "@/features/billing/admission/types/patient-types";
import type { MedicalAccount } from "@/features/billing/admission/types/admission-context.types";

/**
 * Encapsulates all logic for the búsqueda (search) section
 *
 * Handles:
 * - Fetching tipos de identificación from service
 * - Search/lookup patient by documento
 * - Managing search status
 */
export function useBusquedaLogic() {
  const options = useOptions();
  const tiposIdentificacion = options.tiposIdentificacion;

  const tipoIdentificacion = useAdmissionStore((s) => s.formData.tipoIdentificacion);
  const documento = useAdmissionStore((s) => s.formData.documento);
  const estadoBusqueda = useAdmissionStore((s) => s.formData.estadoBusqueda);
  const formularioPacienteData = useAdmissionStore((s) => s.formData.formularioPacienteData);
  const openMedicalAccounts = useAdmissionStore((s) => s.openMedicalAccounts);
  const accountDecision = useAdmissionStore((s) => s.accountDecision);
  const selectedMedicalAccountId = useAdmissionStore((s) => s.selectedMedicalAccountId);
  const accountLookupStatus = useAdmissionStore((s) => s.accountLookupStatus);

  const setTipoIdentificacionStore = useAdmissionStore((s) => s.setTipoIdentificacion);
  const setDocumentoStore = useAdmissionStore((s) => s.setDocumento);
  const setEstadoBusquedaStore = useAdmissionStore((s) => s.setEstadoBusqueda);
  const setPacienteStore = useAdmissionStore((s) => s.setFormularioPacienteData);
  const setPacienteIdStore = useAdmissionStore((s) => s.setPacienteId);
  const setOpenMedicalAccounts = useAdmissionStore((s) => s.setOpenMedicalAccounts);
  const setAccountDecision = useAdmissionStore((s) => s.setAccountDecision);
  const setSelectedMedicalAccountId = useAdmissionStore((s) => s.setSelectedMedicalAccountId);
  const setAccountLookupStatus = useAdmissionStore((s) => s.setAccountLookupStatus);

  const isIdentityLocked = estadoBusqueda === "loading";
  const isSearching = estadoBusqueda === "loading";

  const tipoIdentificacionLabel = useMemo(() => {
    const tipo = tiposIdentificacion.find((item) => item.codigo === tipoIdentificacion);
    return tipo?.descripcion ?? tipoIdentificacion;
  }, [tipoIdentificacion, tiposIdentificacion]);

  /**
   * Lookup patient by documento
   */
  const busquedaPaciente = useCallback(
    async (doc: string): Promise<boolean> => {
      try {
        if (!(doc.trim().length > 0)) {
          setEstadoBusquedaStore("idle");
          return false;
        }

        setEstadoBusquedaStore("loading");
        const pacientes = await admissionService.getPatientByDocument(doc, tipoIdentificacion);
        const paciente = Array.isArray(pacientes) && pacientes.length > 0 ? pacientes[0] : null; // El servicio devuelve un array, se toma el primer elemento

        /* 
          Si el paciente fue encontrado, se mapean los datos del paciente al formulario 
          sino se setea un paciente vacío con el número y tipo de identificación para que el usuario pueda completar los datos personales en el siguiente paso
        */
        if (paciente) {
          const personal = mapPacienteToPersonalData(paciente as PacienteFull);
          
          setDocumentoStore(personal.documento);
          setTipoIdentificacionStore(personal.tipoIdentificacion);
          setPacienteStore(personal);
          setPacienteIdStore(paciente.id ?? "");
          setEstadoBusquedaStore("found");

          setAccountLookupStatus("loading");
          const accounts = await admissionService.getOpenMedicalAccounts({
            patientId: paciente.id,
          });
          setOpenMedicalAccounts(accounts as MedicalAccount[]);
          setAccountDecision(null);
          setSelectedMedicalAccountId(null);
          setAccountLookupStatus("success");

          return accounts.length === 0;

        } else {
          setPacienteStore({
            ...emptyPatientMap,
            documento: doc,
            tipoIdentificacion: tipoIdentificacion,
            descTipoIdentificacion: tipoIdentificacionLabel,
          });
          setPacienteIdStore("");
          setOpenMedicalAccounts([]);
          setAccountDecision(null);
          setSelectedMedicalAccountId(null);
          setAccountLookupStatus("idle");
          setEstadoBusquedaStore("not-found");
          return true;
        }
      } catch (error) {
        console.error("Error looking up patient:", error);
        setAccountLookupStatus("error");
        setEstadoBusquedaStore("error");
        return false;
      }
    },
    [
      setDocumentoStore,
      setEstadoBusquedaStore,
      setPacienteStore,
      setTipoIdentificacionStore,
      setPacienteIdStore,
      setOpenMedicalAccounts,
      setAccountDecision,
      setSelectedMedicalAccountId,
      setAccountLookupStatus,
      tipoIdentificacion,
      tipoIdentificacionLabel,
    ]
  );

  /**
   * Set tipo identificación
   */
  const setTipoIdentificacion = useCallback(
    (value: string) => {
      setTipoIdentificacionStore(value);
      setEstadoBusquedaStore("idle");
      setOpenMedicalAccounts([]);
      setAccountDecision(null);
      setSelectedMedicalAccountId(null);
      setAccountLookupStatus("idle");
    },
    [
      setTipoIdentificacionStore,
      setEstadoBusquedaStore,
      setOpenMedicalAccounts,
      setAccountDecision,
      setSelectedMedicalAccountId,
      setAccountLookupStatus,
    ]
  );

  /**
   * Set documento
   */
  const setDocumento = useCallback(
    (value: string) => {
      setDocumentoStore(value);
      setEstadoBusquedaStore("idle");
      setOpenMedicalAccounts([]);
      setAccountDecision(null);
      setSelectedMedicalAccountId(null);
      setAccountLookupStatus("idle");
    },
    [
      setDocumentoStore,
      setEstadoBusquedaStore,
      setOpenMedicalAccounts,
      setAccountDecision,
      setSelectedMedicalAccountId,
      setAccountLookupStatus,
    ]
  );

  /**
   * Compute options for tipo identificación select
   */
  const tiposOptions = useMemo(() => {
    return tiposIdentificacion.map((tipo) => ({
      value: tipo.codigo,
      label: tipo.descripcion,
    }));
  }, [tiposIdentificacion]);

  const performSearch = useCallback(async () => {
    return await busquedaPaciente(documento);
  }, [busquedaPaciente, documento]);

  return {
    // Form state
    tipoIdentificacion,
    tipoIdentificacionLabel,
    documento,
    estadoBusqueda,
    formularioPacienteData,

    // Actions
    setTipoIdentificacion,
    setDocumento,
    busquedaPaciente,
    performSearch,
    setAccountDecision,
    setSelectedMedicalAccountId,

    // Loading states
    isIdentityLocked,
    isSearching,

    // Computed
    tiposOptions,
    openMedicalAccounts,
    accountDecision,
    selectedMedicalAccountId,
    accountLookupStatus,
    // hasError: formData.estadoBusqueda === "error",
    // notFound: formData.estadoBusqueda === "not-found",
    // patientFound: formData.estadoBusqueda === "found",
  };
}
