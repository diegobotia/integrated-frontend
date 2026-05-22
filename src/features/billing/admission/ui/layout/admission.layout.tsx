"use client";

import { useEffect, useMemo, useState } from "react";
import { DotGridBackground } from "../components/DotGridBackground";
import { AdmissionStepper } from "../components/AdmissionStepper";
import { StepBusqueda } from "../components/step/busqueda/busqueda.display";
import { StepDatosPersonales } from "../components/step/datos-personales/datos-personales.display";
import { StepRequisitosMedicos } from "../components/step/requisitos-medicos/requisitos-medicos.display";
import { StepRecaudo } from "../components/step/recaudo/recaudo.display";
import { StepResumen } from "../components/step/resumen/resumen.display";
import { AdmissionBottomBar } from "../components/AdmissionBottomBar";
import { toast } from "@/components/ui/sonner";
import { getZodStepValidationErrors } from "../../utils/validations/admission.validations";
import { useAdmissionStore } from "../../store/admission.store";
import type { AdmissionFormData } from "../../types/admission-context.types";
import { admissionService } from "@/shared/services/admissionService";

const TOTAL_STEPS = 5;

function canAdvanceStep(step: number, formData: AdmissionFormData): boolean {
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
      return getZodStepValidationErrors(3, formData).length === 0;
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

  const shouldSkipRecaudo =
    accountDecision === "reuse" ||
    (formData.formularioPacienteRequisitosMedicosData.esParticular === false &&
      formData.formularioPacienteRequisitosMedicosData.tipoRecaudo === "05");

  useEffect(() => {
    if (!shouldSkipRecaudo) return;
    if (currentStep === 3) {
      useAdmissionStore.getState().goToStep(4);
    }
  }, [shouldSkipRecaudo, currentStep]);

  const handleResetAdmission = () => {
    resetForm();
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
    if (!canAdvanceStep(currentStep, formData)) {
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
        await admissionService.submitAdmission({
          formData,
          selectedMedicalAccountId,
          accountDecision,
          selectedAppointmentId,
        });
        toast.success("Admisión guardada", {
          description: "La admisión se registró correctamente.",
        });
        handleResetAdmission();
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
    if (shouldSkipRecaudo && currentStep === 4) {
      goToStep(2); // Salta directamente al paso 2 (Requisitos Médicos)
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

  const disabledSteps = shouldSkipRecaudo && currentStep === 4 ? [3] : [];

  const renderStepContent = (step: number) => {
    const validationErrors = touchedValidationSteps.has(step)
      ? getZodStepValidationErrors(step, formData)
      : [];

    switch (step) {
      case 0:
        return <StepBusqueda onSearchResolved={handleSearchResolved} />;
      case 1:
        return <StepDatosPersonales validationErrors={validationErrors} />;
      case 2:
        return <StepRequisitosMedicos validationErrors={validationErrors} />;
      case 3:
        return <StepRecaudo validationErrors={validationErrors} />;
      case 4:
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

        {currentStep > 0 ? (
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
