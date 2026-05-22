"use client";

import { useBusquedaLogic } from "@/features/billing/admission/hooks/step/busqueda/useBusquedaLogic";
import { AdmissionSearchSection } from "./busqueda.section";
import { getLookupBadge } from "@/features/billing/admission/utils/ui/lookupBadge";
import { Badge, Button, Card, CardContent } from "@/components/ui";

type StepBusquedaProps = {
  onSearchResolved?: () => void;
};

/**
 * Step 0: Patient Search
 * Displays search form for patient lookup by document/ID type
 */
export function StepBusqueda({ onSearchResolved }: StepBusquedaProps) {
  const logica = useBusquedaLogic();

  const lookupBadge = getLookupBadge(logica.estadoBusqueda);
  const isLocked = logica.isIdentityLocked || logica.isSearching;
  const hasOpenAccounts = logica.openMedicalAccounts.length > 0;
  const showAccountPrompt =
    logica.estadoBusqueda === "found" && hasOpenAccounts;
  const canContinue = logica.accountDecision === "reuse";

  const handleSearchResolved = async () => {
    const shouldAutoAdvance = await logica.performSearch();
    if (shouldAutoAdvance) {
      onSearchResolved?.();
    }
  };

  return (
    <div className="flex h-full w-full min-h-0 flex-col items-start gap-3">
      <AdmissionSearchSection
        tipoIdentificacion={logica.tipoIdentificacion}
        onTipoIdentificacionChange={logica.setTipoIdentificacion}
        documento={logica.documento}
        tiposOptions={logica.tiposOptions}
        onDocumentoChange={logica.setDocumento}
        onLookup={handleSearchResolved}
        status={logica.estadoBusqueda}
        isLocked={isLocked}
        badge={lookupBadge}
      />

      {showAccountPrompt ? (
        <Card className="w-full min-h-0 border-none flex flex-col">
          <CardContent className="flex flex-col gap-4 p-6 h-full">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">
                  Cuenta médica existente
                </h4>
                <p className="text-xs text-slate-500">
                  Este paciente tiene cuentas médicas abiertas. Elige cómo continuar.
                </p>
              </div>
              <Badge className="rounded-md !uppercase !font-mono text-[0.7rem]" variant="outline">
                {logica.openMedicalAccounts.length} abiertas
              </Badge>
            </div>

            <div className="grid gap-2 overflow-y-auto">
              {logica.openMedicalAccounts.map((account) => {
                const isSelected = logica.selectedMedicalAccountId === account.id;
                return (
                  <button
                    key={account.id}
                    type="button"
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition-all ${
                      isSelected
                        ? "border-sky-400 bg-sky-50"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                    onClick={() => {
                      logica.setSelectedMedicalAccountId(account.id);
                      logica.setAccountDecision("reuse");
                    }}
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {account.entidad?.razon_social ?? "Entidad sin nombre"}
                      </p>
                      <p className="text-xs text-slate-500">
                        Autorización: {account.autorizacion?.num_autorizacion ?? "Sin autorización"}
                      </p>
                    </div>
                    <span className="text-xs text-slate-500">
                      Apertura: {account.fecha_apertura}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex w-full justify-end gap-2 shrink-0">
              <Button
                type="button"
                variant={logica.accountDecision === "new" ? "default" : "outline"}
                className="h-9"
                onClick={() => {
                  logica.setAccountDecision("new");
                  logica.setSelectedMedicalAccountId(null);
                  onSearchResolved?.();
                }}
              >
                Crear nueva cuenta
              </Button>
              <Button
                type="button"
                className="h-9"
                onClick={() => onSearchResolved?.()}
                disabled={!canContinue}
              >
                Continuar
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
