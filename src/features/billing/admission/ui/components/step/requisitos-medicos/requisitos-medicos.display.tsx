"use client";

import { useRequisitosMedicosLogic } from "@/features/billing/admission/hooks/step/requisitos-medicos/useRequisitosMedicosLogic";
import { MedicalRequirementsSection } from "./requisitos-medicos.section";
import { ReuseAccountSection } from "./reuse-account.section";
import { Badge, Button, Card, CardContent } from "@/components/ui";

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
                  {logica.openAccountsForEntity.map((account, idx) => {
                    const isSelected = idx === 0;
                    return (
                      <div
                        key={account.id}
                        className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left ${
                          isSelected
                            ? "border-sky-400 bg-sky-50"
                            : "border-slate-200 bg-white"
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
                      </div>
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
                    onClick={() => logica.onReuseAccount(logica.openAccountsForEntity[0].id)}
                  >
                    Acumular en esta cuenta
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : undefined
        }
      />
    </div>
  );
}
