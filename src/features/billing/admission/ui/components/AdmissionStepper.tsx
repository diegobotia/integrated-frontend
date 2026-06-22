import React from "react";

const steps = [
  { label: "Búsqueda", subtitle: "Documento" },
  { label: "Datos personales", subtitle: "Paciente" },
  { label: "Requisitos médicos", subtitle: "Servicio" },
  { label: "Firma", subtitle: "Paciente / Asistencia" },
  { label: "Recaudo", subtitle: "Pago y comprobante" },
  { label: "Resumen", subtitle: "Verificación final" },
];

type AdmissionStepperProps = {
  activeStep: number;
  completed: boolean[];
  disabledSteps?: number[];
  onStepClick: (step: number) => void;
};

export function AdmissionStepper({ activeStep, completed, disabledSteps = [], onStepClick }: AdmissionStepperProps) {
  const active = steps[activeStep];

  return (
    <>
      <div className="flex w-full shrink-0 items-center justify-between border-b border-slate-200/80 px-3 py-3 md:hidden" aria-label="Paso activo">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-primary text-sm font-semibold text-primary">
            {completed[activeStep] ? <span className="text-base">✓</span> : activeStep + 1}
          </span>
          <div className="flex flex-col">
            <span className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-primary">
              Paso activo
            </span>
            <span className="text-sm font-medium text-slate-950">{active.label}</span>
            <span className="text-[0.72rem] text-slate-600">{active.subtitle}</span>
          </div>
        </div>
      </div>

      <nav className="hidden w-full shrink-0 flex-wrap items-center justify-center gap-x-1 gap-y-2 border-b border-slate-200/80 px-2 py-3 md:flex md:gap-x-2" aria-label="Stepper">
      {steps.map((step, idx) => {
        const isDone = completed[idx];
        const isActive = idx === activeStep;
        const isDisabled = disabledSteps.includes(idx);
        return (
          <React.Fragment key={step.label}>
            <button
              type="button"
              className={`flex min-w-[92px] flex-col items-center justify-center rounded-full px-3 py-1.5 text-center group focus:outline-none ${isActive || isDisabled ? "cursor-default" : "hover:bg-transparent"}`}
              disabled={isActive || isDisabled}
              onClick={() => onStepClick(idx)}
            >
              <span
                className={`flex items-center justify-center w-8 h-8 rounded-full border text-base font-semibold mb-1 transition-all
                  ${isDisabled ? "border-dashed border-slate-300 text-slate-300" : isDone ? "border-primary text-primary" :
                    isActive ? "border-primary text-primary" :
                    "border-slate-300 text-slate-500"}
                `}
              >
                {isDisabled ? <span className="text-lg">∅</span> : isDone ? <span className="text-lg">✓</span> : idx + 1}
              </span>
              <span className={`text-[0.72rem] font-medium leading-tight ${isDisabled ? "text-slate-300" : "text-slate-900"}`}>{step.label}</span>
              <span className={`text-[0.66rem] leading-tight ${isDisabled ? "text-slate-300" : "text-slate-800"}`}>{isDisabled ? "Omitido" : step.subtitle}</span>
            </button>
            {idx < steps.length - 1 && (
              <span className={`hidden self-center mx-1 h-0.5 w-8 rounded-full transition-colors md:inline-block ${isDisabled ? "bg-primary" : isDone ? "bg-primary" : "bg-slate-200"}`}></span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
    </>
  );
}
