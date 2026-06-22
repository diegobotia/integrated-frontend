import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";
import { useOptions } from "@/shared/hooks/useOptions";
import { admissionService } from "@/shared/services/admissionService";

export type ContactoPacienteOption = {
  id: string;
  nombres: string;
  telefono: string;
  parentescoNombre: string;
  id_parentesco: string;
};

export type Acompañante = {
  nombres: string;
  telefono: string;
  parentesco: string;
  id_parentesco: string;
};

const EMPTY_ACOMPANANTE: Acompañante = {
  nombres: "",
  telefono: "",
  parentesco: "",
  id_parentesco: "",
};

export function useDatosPersonalesLogic() {
  const options = useOptions();

  const personalData = useAdmissionStore(
    (s) => s.formData.formularioPacienteData,
  );

  const pacienteId = useAdmissionStore((s) => s.formData.pacienteId);
  const estadoBusqueda = useAdmissionStore((s) => s.formData.estadoBusqueda);

  const setFormularioPacienteData = useAdmissionStore(
    (s) => s.setFormularioPacienteData,
  );

  const { data: contactosPrevios = [] } = useQuery({
    queryKey: ["contactos-paciente", pacienteId],
    queryFn: () => admissionService.getContactosPaciente(pacienteId),
    enabled: !!pacienteId && estadoBusqueda === "found",
    staleTime: 0,
  });

  const [lastAutoSelectedPacienteId, setLastAutoSelectedPacienteId] = useState<string | null>(null);

  const updateField = useCallback(
    <K extends keyof typeof personalData>(
      field: K,
      value: (typeof personalData)[K],
    ) => {
      setFormularioPacienteData({ [field]: value });
    },
    [setFormularioPacienteData],
  );

  const setAcompañante = useCallback(
    (data: Partial<Acompañante> = {}) => {
      const current =
        useAdmissionStore.getState().formData.formularioPacienteData
          .acompañante ?? EMPTY_ACOMPANANTE;

      setFormularioPacienteData({
        acompañante: {
          nombres: data.nombres ?? current.nombres,
          telefono: data.telefono ?? current.telefono,
          parentesco: data.parentesco ?? current.parentesco,
          id_parentesco: data.id_parentesco ?? current.id_parentesco,
        },
      });
    },
    [setFormularioPacienteData],
  );

  const selectContactoExistente = useCallback(
    (contacto: ContactoPacienteOption | null) => {
      if (!contacto) {
        setFormularioPacienteData({
          acompañanteId: "",
          tieneAcompañante: true,
          acompañante: { ...EMPTY_ACOMPANANTE },
        });
        return;
      }

      setFormularioPacienteData({
        acompañanteId: contacto.id,
        tieneAcompañante: true,
        acompañante: {
          nombres: contacto.nombres,
          telefono: contacto.telefono,
          parentesco: contacto.parentescoNombre,
          id_parentesco: contacto.id_parentesco,
        },
      });
    },
    [setFormularioPacienteData],
  );

  useEffect(() => {
    if (
      pacienteId &&
      pacienteId !== lastAutoSelectedPacienteId &&
      contactosPrevios.length > 0
    ) {
      setLastAutoSelectedPacienteId(pacienteId);
      const first = contactosPrevios[0];
      setFormularioPacienteData({
        acompañanteId: first.id,
        tieneAcompañante: true,
        acompañante: {
          nombres: first.nombres,
          telefono: first.telefono,
          parentesco: first.parentescoNombre,
          id_parentesco: first.id_parentesco,
        },
      });
    }
  }, [pacienteId, contactosPrevios, lastAutoSelectedPacienteId, setFormularioPacienteData]);

  return {
    personalData,
    contactosPrevios: contactosPrevios as ContactoPacienteOption[],
    options,
    updateField,
    setAcompañante,
    selectContactoExistente,
  };
}
