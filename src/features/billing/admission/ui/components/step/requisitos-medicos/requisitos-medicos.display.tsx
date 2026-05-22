"use client";

import { useRequisitosMedicosLogic } from "@/features/billing/admission/hooks/step/requisitos-medicos/useRequisitosMedicosLogic";
import { MedicalRequirementsSection } from "./requisitos-medicos.section";
import { ReuseAccountSection } from "./reuse-account.section";

type StepRequisitosMedicosProps = {
  validationErrors?: string[];
};

export function StepRequisitosMedicos({ validationErrors = [] }: StepRequisitosMedicosProps) {
  const logica = useRequisitosMedicosLogic();

  if (logica.isReuse) {
    if (!logica.accountReuseData.data) {
      return (
        <div className="flex h-full w-full min-h-0 items-center justify-center">
          <p className="text-sm text-slate-400">Cargando datos de la cuenta...</p>
        </div>
      );
    }

    return (
      <div className="flex h-full w-full min-h-0 items-start justify-center">
        <ReuseAccountSection
          accountData={logica.accountReuseData.data}
          tarifasPorEntidad={logica.tarifasPorEntidad.data ?? []}
          onChange={logica.updateField}
          sesionesAUtilizar={logica.requisitosMedicosData.sesionesAUtilizar}
          showSesionesErrors={validationErrors.includes("cantidadSesiones") || validationErrors.includes("sesionesAUtilizar")}
        />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full min-h-0 items-start justify-center">
      <MedicalRequirementsSection
        data={logica.requisitosMedicosData}
        onChange={logica.updateField}
        constants={logica.options}
        medicalVariables={{
          tarifasPorEntidad: logica.tarifasPorEntidad,
          categoriasRips: logica.categoriasRips.data,
        }}
        showAuthorizationErrors={validationErrors.includes("numAutorizacion")}
        showSupportErrors={validationErrors.includes("tieneSoporte")}
        showServiceErrors={validationErrors.includes("tipoServicio")}
        showCupErrors={validationErrors.includes("codigo_cups")}
        showSesionesErrors={validationErrors.includes("cantidadSesiones") || validationErrors.includes("sesionesAUtilizar")}
        showConsentErrors={validationErrors.includes("tieneConsentimiento")}
        showEntityErrors={validationErrors.includes("entidad")}
        showRecaudoErrors={validationErrors.includes("tipoRecaudo")}
      />
    </div>
  );
}
