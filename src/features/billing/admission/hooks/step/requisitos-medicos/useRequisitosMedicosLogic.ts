import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";
import { admissionService } from "@/shared/services/admissionService";
import { useOptions } from "@/shared/hooks/useOptions";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useRef, useEffect, useState } from "react";
import type { MedicalAccount } from "@/features/billing/admission/types/admission-context.types";

export function useRequisitosMedicosLogic() {
  const options = useOptions(true);
  const requisitosMedicosData = useAdmissionStore(
    (s) => s.formData.formularioPacienteRequisitosMedicosData,
  );
  const pacienteId = useAdmissionStore((s) => s.formData.pacienteId);
  const accountDecision = useAdmissionStore((s) => s.accountDecision);
  const selectedMedicalAccountId = useAdmissionStore(
    (s) => s.selectedMedicalAccountId,
  );
  const openMedicalAccounts = useAdmissionStore((s) => s.openMedicalAccounts);
  const previousEntidadRef = useRef(requisitosMedicosData.entidad);

  const setOpenMedicalAccounts = useAdmissionStore((s) => s.setOpenMedicalAccounts);
  const setAccountDecision = useAdmissionStore((s) => s.setAccountDecision);
  const setSelectedMedicalAccountId = useAdmissionStore((s) => s.setSelectedMedicalAccountId);
  const setAccountLookupStatus = useAdmissionStore((s) => s.setAccountLookupStatus);

  const [showAccountReusePrompt, setShowAccountReusePrompt] = useState(false);
  const [isLookingUp, setIsLookingUp] = useState(false);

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
    queryKey: ["tarifas-por-entidad", requisitosMedicosData.entidad, requisitosMedicosData.esParticular],
    queryFn: () =>
      admissionService.getTarifasPorEntidad(requisitosMedicosData.entidad),
    enabled: Boolean(requisitosMedicosData.entidad) || requisitosMedicosData.esParticular,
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
      useAdmissionStore.getState().setSelectedMedicalAccountId(null);
      useAdmissionStore.getState().setAccountDecision(null);
      useAdmissionStore.getState().setOpenMedicalAccounts([]);
      setShowAccountReusePrompt(false);
      previousEntidadRef.current = requisitosMedicosData.entidad;
    }
  }, [
    isReuse,
    requisitosMedicosData.entidad,
    setFormularioPacienteRequisitosMedicosData,
  ]);
  useEffect(() => {
    const entidadId = requisitosMedicosData.entidad;

    if (!entidadId || !pacienteId || accountDecision !== null) {
      if (!entidadId) {
        setIsLookingUp(false);
        setShowAccountReusePrompt(false);
      }
      return;
    }

    let cancelled = false;

    const lookup = async () => {
      setAccountLookupStatus("loading");
      setShowAccountReusePrompt(false);
      setOpenMedicalAccounts([]);
      setIsLookingUp(true);

      try {
        const tipo = await admissionService.getEntityTipoFacturacion(entidadId);

        if (tipo === "ACUMULADO") {
          const accounts = await admissionService.getOpenMedicalAccounts({
            patientId: pacienteId,
            entityId: entidadId,
          });

          if (!cancelled) {
            const openAccounts = (accounts as MedicalAccount[]).filter(
              (a) => a.estado === "abierta",
            );

            if (openAccounts.length > 0) {
              setOpenMedicalAccounts(openAccounts);
              setShowAccountReusePrompt(true);
            }

            setAccountLookupStatus("success");
          }
        } else {
          if (!cancelled) {
            setAccountLookupStatus("success");
          }
        }
      } catch {
        if (!cancelled) {
          setAccountLookupStatus("error");
        }
      }

      if (!cancelled) {
        setIsLookingUp(false);
      }
    };

    lookup();

    return () => {
      cancelled = true;
    };
  }, [
    requisitosMedicosData.entidad,
    pacienteId,
    accountDecision,
    setOpenMedicalAccounts,
    setAccountLookupStatus,
    setShowAccountReusePrompt,
  ]);

  const handleReuseAccount = useCallback(
    (accountId: string) => {
      setSelectedMedicalAccountId(accountId);
      setAccountDecision("reuse");
      setShowAccountReusePrompt(false);
    },
    [setSelectedMedicalAccountId, setAccountDecision],
  );

  const handleNewAccount = useCallback(() => {
    setAccountDecision("new");
    setSelectedMedicalAccountId(null);
    setShowAccountReusePrompt(false);
    setOpenMedicalAccounts([]);
  }, [setAccountDecision, setSelectedMedicalAccountId, setOpenMedicalAccounts]);

  const handleResetDecision = useCallback(() => {
    setAccountDecision(null);
    setSelectedMedicalAccountId(null);
  }, [setAccountDecision, setSelectedMedicalAccountId]);

  return {
    requisitosMedicosData,
    updateField,
    tarifasPorEntidad,
    categoriasRips,
    options,
    isReuse,
    accountReuseData,
    showAccountReusePrompt,
    isLookingUp,
    openAccountsForEntity: openMedicalAccounts,
    onReuseAccount: handleReuseAccount,
    onNewAccount: handleNewAccount,
    onResetDecision: handleResetDecision,
  };
}

