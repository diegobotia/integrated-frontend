import { useMemo, useCallback } from "react";
import { admissionService } from "@/shared/services/admissionService";
import { emptyPatientMap } from "@/features/billing/admission/types/patient-constants";
import { useOptions } from "@/shared/hooks/useOptions";
import { mapPacienteToPersonalData } from "@/features/billing/admission/types/patient-mappers";
import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";
import type { PacienteFull } from "@/features/billing/admission/types/patient-types";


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
  const appointments = useAdmissionStore((s) => s.appointments);
  const appointmentDecision = useAdmissionStore((s) => s.appointmentDecision);
  const selectedAppointmentId = useAdmissionStore((s) => s.selectedAppointmentId);

  const setTipoIdentificacionStore = useAdmissionStore((s) => s.setTipoIdentificacion);
  const setDocumentoStore = useAdmissionStore((s) => s.setDocumento);
  const setEstadoBusquedaStore = useAdmissionStore((s) => s.setEstadoBusqueda);
  const setPacienteStore = useAdmissionStore((s) => s.setFormularioPacienteData);
  const setPacienteIdStore = useAdmissionStore((s) => s.setPacienteId);
  const setAppointments = useAdmissionStore((s) => s.setAppointments);
  const setSelectedAppointmentId = useAdmissionStore((s) => s.setSelectedAppointmentId);
  const setAppointmentDecision = useAdmissionStore((s) => s.setAppointmentDecision);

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
        setAppointments([]);
        setAppointmentDecision(null);
        setSelectedAppointmentId(null);

        const pacientes = await admissionService.getPatientByDocument(doc, tipoIdentificacion);
        const paciente = Array.isArray(pacientes) && pacientes.length > 0 ? pacientes[0] : null;

        if (paciente) {
          const personal = mapPacienteToPersonalData(paciente as PacienteFull);

          setDocumentoStore(personal.documento);
          setTipoIdentificacionStore(personal.tipoIdentificacion);
          setPacienteStore(personal);
          setPacienteIdStore(paciente.id ?? "");
          setEstadoBusquedaStore("found");

          const sedeId = typeof window !== "undefined" ? sessionStorage.getItem("sede") : null;
          const appointments = await admissionService.getConfirmedAppointmentsByPatientId({
            patientId: paciente.id,
            sedeId,
          });
          setAppointments(appointments);

          return false;

        } else {
          setPacienteStore({
            ...emptyPatientMap,
            documento: doc,
            tipoIdentificacion: tipoIdentificacion,
            descTipoIdentificacion: tipoIdentificacionLabel,
          });
          setPacienteIdStore("");
          setEstadoBusquedaStore("not-found");
          return false;
        }
      } catch (error) {
        console.error("Error looking up patient:", error);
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
      setAppointments,
      setAppointmentDecision,
      setSelectedAppointmentId,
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
      setAppointments([]);
      setAppointmentDecision(null);
      setSelectedAppointmentId(null);
    },
    [
      setTipoIdentificacionStore,
      setEstadoBusquedaStore,
      setAppointments,
      setAppointmentDecision,
      setSelectedAppointmentId,
    ]
  );

  /**
   * Set documento
   */
  const setDocumento = useCallback(
    (value: string) => {
      setDocumentoStore(value);
      setEstadoBusquedaStore("idle");
      setAppointments([]);
      setAppointmentDecision(null);
      setSelectedAppointmentId(null);
    },
    [
      setDocumentoStore,
      setEstadoBusquedaStore,
      setAppointments,
      setAppointmentDecision,
      setSelectedAppointmentId,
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
    setAppointments,
    setAppointmentDecision,
    setSelectedAppointmentId,

    // Loading states
    isIdentityLocked,
    isSearching,

    // Computed
    tiposOptions,
    appointments,
    appointmentDecision,
    selectedAppointmentId,
  };
}
