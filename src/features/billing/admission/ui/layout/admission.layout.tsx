"use client";

import { useEffect, useMemo, useState } from "react";
import { DotGridBackground } from "../components/DotGridBackground";
import { AdmissionStepper } from "../components/AdmissionStepper";
import { StepBusqueda } from "../components/step/busqueda/busqueda.display";
import { StepDatosPersonales } from "../components/step/datos-personales/datos-personales.display";
import { StepRequisitosMedicos } from "../components/step/requisitos-medicos/requisitos-medicos.display";
import { StepFirma } from "../components/step/firma/firma.display";
import { StepRecaudo } from "../components/step/recaudo/recaudo.display";
import { StepResumen } from "../components/step/resumen/resumen.display";
import { AdmissionBottomBar } from "../components/AdmissionBottomBar";
import { toast } from "@/components/ui/sonner";
import { getZodStepValidationErrors } from "../../utils/validations/admission.validations";
import { useAdmissionStore } from "../../store/admission.store";
import type { AdmissionFormData } from "../../types/admission-context.types";
import { admissionService } from "@/shared/services/admissionService";
import { invoiceService } from "@/shared/services/invoiceService";

const TOTAL_STEPS = 6;

function canAdvanceStep(step: number, formData: AdmissionFormData, isReuse?: boolean): boolean {
  switch (step) {
    case 0:
      return (
        formData.estadoBusqueda === "found" ||
        formData.estadoBusqueda === "not-found"
      );
    case 1:
      return (
        Boolean(formData.documento) &&
        getZodStepValidationErrors(1, formData).length === 0
      );
    case 2:
      return getZodStepValidationErrors(2, formData).length === 0;
    case 3:
      return getZodStepValidationErrors(3, formData, isReuse).length === 0;
    case 4:
      return getZodStepValidationErrors(4, formData).length === 0;
    default:
      return true;
  }
}

export function AdmissionConceptLayout() {
  const formData = useAdmissionStore((s) => s.formData);
  const completedSteps = useAdmissionStore((s) => s.completedSteps);
  const resetForm = useAdmissionStore((s) => s.reset);

  const currentStep = useAdmissionStore((s) => s.currentStep);
  const nextStep = useAdmissionStore((s) => s.nextStep);
  const prevStep = useAdmissionStore((s) => s.prevStep);
  const goToStep = useAdmissionStore((s) => s.goToStep);
  const selectedMedicalAccountId = useAdmissionStore(
    (s) => s.selectedMedicalAccountId,
  );
  const accountDecision = useAdmissionStore((s) => s.accountDecision);
  const selectedAppointmentId = useAdmissionStore(
    (s) => s.selectedAppointmentId,
  );

  const [maxReachedStep, setMaxReachedStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedAdmissionId, setSubmittedAdmissionId] = useState<string | null>(null);
  const [touchedValidationSteps, setTouchedValidationSteps] = useState<
    Set<number>
  >(new Set());

  const completed = useMemo(
    () =>
      Array.from({ length: TOTAL_STEPS }, (_, step) =>
         completedSteps.has(step),
      ),
    [completedSteps],
  );

  const isReuse =
    accountDecision === "reuse" && Boolean(selectedMedicalAccountId);

  const showConsentField =
    isReuse ||
    formData.formularioPacienteRequisitosMedicosData.esTerapias ||
    formData.formularioPacienteRequisitosMedicosData.requiereConsentimiento;

  const shouldSkipFirma = !showConsentField;

  const shouldSkipRecaudo =
    accountDecision === "reuse" ||
    (formData.formularioPacienteRequisitosMedicosData.esParticular === false &&
      formData.formularioPacienteRequisitosMedicosData.tipoRecaudo === "05");

  useEffect(() => {
    if (shouldSkipFirma && currentStep === 3) {
      useAdmissionStore.getState().goToStep(4);
    }
  }, [shouldSkipFirma, currentStep]);

  useEffect(() => {
    if (shouldSkipRecaudo && currentStep === 4) {
      useAdmissionStore.getState().goToStep(5);
    }
  }, [shouldSkipRecaudo, currentStep]);

  const handleResetAdmission = () => {
    resetForm();
    setSubmittedAdmissionId(null);
    goToStep(0);
    setMaxReachedStep(0);
    setTouchedValidationSteps(new Set());
  };

  useEffect(() => {
    setTouchedValidationSteps((current) => {
      if (!current.has(currentStep)) {
        return current;
      }

      const next = new Set(current);
      next.delete(currentStep);
      return next;
    });
  }, [currentStep]);

  useEffect(() => {
    useAdmissionStore.getState().reset();
  }, []);

  // Limpia el estado al salir del flujo de admisión
  // useEffect(() => {
  //   return () => {
  //     // Al desmontar (salir del flujo) limpia todo
  //     useAdmissionStore.getState().reset();
  //   };
  // }, []);

  const handleNext = async () => {
    if (!canAdvanceStep(currentStep, formData, isReuse)) {
      setTouchedValidationSteps((prev) => {
        const next = new Set(prev);
        next.add(currentStep);
        return next;
      });

      toast.warning("Validación incompleta", {
        description: "Completa los campos requeridos.",
      });

      return;
    }

    if (currentStep === TOTAL_STEPS - 1) {
      setIsSubmitting(true);

      try {
        const result = await admissionService.submitAdmission({
          formData,
          selectedMedicalAccountId,
          accountDecision,
          selectedAppointmentId,
        });
        toast.success("Admisión guardada", {
          description: "La admisión se registró correctamente.",
        });

        const requisitos = formData.formularioPacienteRequisitosMedicosData;
        const recaudoData = formData.formularioRecaudoData;
        const esRecaudoAplicable =
          accountDecision !== "reuse" &&
          !requisitos.esParticular &&
          requisitos.tipoRecaudo !== "05" &&
          result.cuentaMedicaId;

        if (esRecaudoAplicable) {
          try {
            await invoiceService.emitirFacturaRecaudo({
              cuentaMedicaId: result.cuentaMedicaId!,
              nota: `Recaudo ${requisitos.tipoRecaudo} - Admisión ${result.admissionId}`,
              pago: {
                cod_medio_pago: recaudoData.metodoPago || "10",
                id_banco: recaudoData.bancoNombre || null,
                referencia: recaudoData.codigoTransferencia || null,
                valor: requisitos.valorCopago,
                comprobanteArchivoId: recaudoData.comprobanteArchivoId || null,
              },
            });
            toast.success("Factura de recaudo emitida automáticamente");
          } catch {
            toast.warning("La factura de recaudo no se pudo emitir automáticamente", {
              description: "Se deberá emitir manualmente desde el área de facturación.",
            });
          }
        }

        if (result.invoiceError) {
          toast.warning("La factura no se pudo emitir", {
            description: "Avisar al área de facturación.",
          });
        }
        setSubmittedAdmissionId(result.admissionId);
      } catch {
        toast.error("Error al guardar");
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    const next = currentStep + 1;
    nextStep();
    setMaxReachedStep((prev) => Math.max(prev, next));
  };

  const handlePrev = () => {
    if (shouldSkipRecaudo && currentStep === 5) {
      if (shouldSkipFirma) {
        goToStep(2);
      } else {
        goToStep(3);
      }
    } else if (shouldSkipFirma && currentStep === 4) {
      goToStep(2);
    } else {
      prevStep();
    }
  };

  const handleSearchResolved = () => {
    nextStep();
    setMaxReachedStep((prev) => Math.max(prev, 1));
  };

  const handleStepClick = (step: number) => {
    if (step <= maxReachedStep) {
      goToStep(step);
    }
  };

  const disabledSteps = useMemo(() => {
    const list: number[] = [];
    if (shouldSkipFirma) list.push(3);
    if (shouldSkipRecaudo) list.push(4);
    return list;
  }, [shouldSkipFirma, shouldSkipRecaudo]);

  const renderStepContent = (step: number) => {
    const validationErrors = touchedValidationSteps.has(step)
      ? getZodStepValidationErrors(step, formData, isReuse)
      : [];

    switch (step) {
      case 0:
        return <StepBusqueda onSearchResolved={handleSearchResolved} />;
      case 1:
        return <StepDatosPersonales validationErrors={validationErrors} />;
      case 2:
        return <StepRequisitosMedicos validationErrors={validationErrors} />;
      case 3:
        return <StepFirma validationErrors={validationErrors} />;
      case 4:
        return <StepRecaudo validationErrors={validationErrors} />;
      case 5:
        if (submittedAdmissionId) {
          return (
            <div className="flex h-full w-full min-h-0 items-center justify-center">
              <div className="flex flex-col items-center gap-4 text-center max-w-md">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
                  <svg className="h-7 w-7 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Admisión registrada</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    La admisión se creó correctamente.
                  </p>
                  <p className="mt-3 text-xs font-mono text-slate-400 bg-slate-100 rounded px-3 py-1.5 inline-block">
                    ID: {submittedAdmissionId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetAdmission}
                  className="mt-2 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  Nueva admisión
                </button>
              </div>
            </div>
          );
        }
        return <StepResumen shouldSkipRecaudo={shouldSkipRecaudo} />;
      default:
        return null;
    }
  };

  return (
    <div className="relative flex h-[100dvh] min-h-0 w-full items-stretch justify-center overflow-hidden rounded-lg p-2 md:p-4">
      <DotGridBackground />

      <div className="bg-white bg-opacity-75 relative z-10 flex h-full min-h-0 w-full max-w-5xl flex-col gap-2 overflow-hidden rounded-lg border border-slate-300/80">
        <AdmissionStepper
          activeStep={currentStep}
          completed={completed}
          disabledSteps={disabledSteps}
          onStepClick={handleStepClick}
        />

        <div className="min-h-0 flex-1 overflow-hidden px-2 md:px-3">
          {renderStepContent(currentStep)}
        </div>

        {currentStep > 0 && !submittedAdmissionId ? (
          <AdmissionBottomBar
            activeStep={currentStep}
            isFinalStep={currentStep === TOTAL_STEPS - 1}
            isNextDisabled={false}
            isPrevDisabled={currentStep === 0}
            onNext={handleNext}
            onPrev={handlePrev}
            hideNext={currentStep === 0}
            isSubmitting={isSubmitting}
            onNewAdmission={handleResetAdmission}
            key={"bottom-bar-" + currentStep}
          />
        ) : null}
      </div>
    </div>
  );
}
