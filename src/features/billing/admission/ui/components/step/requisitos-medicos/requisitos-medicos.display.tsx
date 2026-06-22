"use client";

import { useRequisitosMedicosLogic } from "@/features/billing/admission/hooks/step/requisitos-medicos/useRequisitosMedicosLogic";
import { MedicalRequirementsSection } from "./requisitos-medicos.section";
import { ReuseAccountSection } from "./reuse-account.section";
import { Badge, Button, Card, CardContent } from "@/components/ui";
import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";
import { useState, useEffect } from "react";

type StepRequisitosMedicosProps = {
  validationErrors?: string[];
};

export function StepRequisitosMedicos({ validationErrors = [] }: StepRequisitosMedicosProps) {
  const logica = useRequisitosMedicosLogic();
  const [localSelectedId, setLocalSelectedId] = useState<string | null>(null);

  const isReuse = useAdmissionStore(
    (s) => s.accountDecision === "reuse" && Boolean(s.selectedMedicalAccountId),
  );

  // Keep localSelectedId in sync with the accounts list
  useEffect(() => {
    if (logica.openAccountsForEntity.length > 0) {
      const exists = logica.openAccountsForEntity.some(acc => acc.id === localSelectedId);
      if (!exists) {
        setLocalSelectedId(logica.openAccountsForEntity[0].id);
      }
    } else {
      setLocalSelectedId(null);
    }
  }, [logica.openAccountsForEntity, localSelectedId]);

  const reuseAccountCard = isReuse && logica.accountReuseData.data ? (
    <div className="flex flex-col gap-3 w-full">
      <ReuseAccountSection
        accountData={logica.accountReuseData.data}
        tarifasPorEntidad={logica.tarifasPorEntidad.data ?? []}
        onChange={logica.updateField}
      />
      <div className="flex justify-end pt-1">
        <Button
          type="button"
          variant="outline"
          className="h-9 text-xs border-dashed border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-600 hover:text-slate-900"
          onClick={logica.onResetDecision}
        >
          Cambiar cuenta médica o Crear nueva
        </Button>
      </div>
    </div>
  ) : undefined;

  if (isReuse && logica.accountReuseData.isLoading) {
    return (
      <div className="flex h-full w-full min-h-0 items-center justify-center">
        <p className="text-sm text-slate-400">Cargando datos de la cuenta...</p>
      </div>
    );
  }

  if (isReuse && logica.accountReuseData.isError) {
    return (
      <div className="flex h-full w-full min-h-0 items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-center max-w-sm">
          <p className="text-sm text-slate-600">
            No se pudieron cargar los datos de la cuenta médica.
          </p>
          <Button
            type="button"
            variant="outline"
            className="h-9"
            onClick={logica.onNewAccount}
          >
            Crear nueva cuenta
          </Button>
        </div>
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
        reuseAccountCard={reuseAccountCard}
        accountReusePrompt={
          logica.showAccountReusePrompt && logica.openAccountsForEntity.length > 0 ? (
            <Card className="w-full border-sky-200 bg-sky-50/50">
              <CardContent className="flex flex-col gap-3 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      Cuenta médica existente
                    </h4>
                    <p className="text-xs text-slate-500">
                      Ya existe una cuenta abierta con{" "}
                      {logica.openAccountsForEntity[0]?.entidad?.razon_social ?? "esta entidad"}.
                    </p>
                  </div>
                  <Badge className="rounded-md !uppercase !font-mono text-[0.7rem]" variant="outline">
                    {logica.openAccountsForEntity.length} {logica.openAccountsForEntity.length === 1 ? "cuenta" : "cuentas"}
                  </Badge>
                </div>

                <div className="grid gap-2">
                  {logica.openAccountsForEntity.map((account) => {
                    const isSelected = account.id === localSelectedId;
                    return (
                      <button
                        key={account.id}
                        type="button"
                        onClick={() => setLocalSelectedId(account.id)}
                        className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition-all ${
                          isSelected
                            ? "border-sky-400 bg-sky-50 ring-1 ring-sky-400"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex flex-col gap-0.5">
                          <p className="text-sm font-medium text-slate-900">
                            Autorización: {account.autorizacion?.num_autorizacion ?? "Sin autorización"}
                          </p>
                          <p className="text-xs text-slate-500">
                            Abierta desde: {account.fecha_apertura}
                            {account.autorizacion ? (
                              <> · {account.autorizacion.cantidad_utilizada}/{account.autorizacion.cantidad_autorizada} sesiones</>
                            ) : null}
                          </p>
                        </div>
                        {isSelected && (
                          <div className="h-2 w-2 rounded-full bg-sky-500" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex w-full justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9"
                    onClick={logica.onNewAccount}
                  >
                    Crear nueva cuenta
                  </Button>
                  <Button
                    type="button"
                    className="h-9"
                    disabled={!localSelectedId}
                    onClick={() => {
                      if (localSelectedId) {
                        logica.onReuseAccount(localSelectedId);
                      }
                    }}
                  >
                    Acumular en esta cuenta
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : undefined
        }
        hideFormFields={logica.isLookingUp || logica.showAccountReusePrompt || isReuse}
      />
    </div>
  );
}

