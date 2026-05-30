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
  const hasAppointments = logica.appointments.length > 0;
  const showAppointmentsPrompt =
    logica.estadoBusqueda === "found" && hasAppointments;
  const showNoAppointmentsPrompt =
    logica.estadoBusqueda === "found" && !hasAppointments;
  const showNotFoundPrompt = logica.estadoBusqueda === "not-found";
  const canContinueWithAppointment =
    Boolean(logica.selectedAppointmentId);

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

      {showAppointmentsPrompt ? (
        <Card className="w-full min-h-0 border-none flex flex-col">
          <CardContent className="flex flex-col gap-4 p-6 h-full">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">
                  Citas confirmadas
                </h4>
                <p className="text-xs text-slate-500">
                  Selecciona una cita para referenciar la admisión o continúa sin cita.
                </p>
              </div>
              <Badge className="rounded-md !uppercase !font-mono text-[0.7rem]" variant="outline">
                {logica.appointments.length} citas
              </Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-wider text-slate-500">
                    <th className="w-8 px-2 py-1.5 text-center"></th>
                    <th className="px-2 py-1.5 text-left font-medium">Tipo</th>
                    <th className="px-2 py-1.5 text-left font-medium">Especialidad</th>
                    <th className="px-2 py-1.5 text-left font-medium">Fecha</th>
                    <th className="px-2 py-1.5 text-left font-medium">Hora</th>
                    <th className="px-2 py-1.5 text-left font-medium">Doctor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logica.appointments.map((appointment) => {
                    const isSelected = logica.selectedAppointmentId === appointment.id;
                    return (
                      <tr
                        key={appointment.id}
                        onClick={() => {
                          logica.setSelectedAppointmentId(appointment.id);
                          logica.setAppointmentDecision("use");
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-sky-50"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="px-2 py-2 text-center">
                          <span className={`text-sm ${isSelected ? "text-sky-600" : "text-slate-300"}`}>
                            {isSelected ? "●" : "○"}
                          </span>
                        </td>
                        <td className="px-2 py-2 text-slate-800">{appointment.appointment_type}</td>
                        <td className="px-2 py-2 text-slate-800">{appointment.specialty || "—"}</td>
                        <td className="px-2 py-2 text-slate-800">{appointment.appointment_date}</td>
                        <td className="px-2 py-2 text-slate-800">{appointment.appointment_time}</td>
                        <td className="px-2 py-2 text-slate-800">{appointment.doctor_name}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex w-full justify-end gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                className="h-9"
                onClick={() => {
                  logica.setAppointmentDecision("skip");
                  logica.setSelectedAppointmentId(null);
                  onSearchResolved?.();
                }}
              >
                Continuar sin cita
              </Button>
              <Button
                type="button"
                className="h-9"
                onClick={() => onSearchResolved?.()}
                disabled={!canContinueWithAppointment}
              >
                Continuar con cita
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {showNoAppointmentsPrompt ? (
        <Card className="w-full min-h-0 border-none flex flex-col">
          <CardContent className="flex flex-col gap-4 p-6">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">
                Paciente encontrado
              </h4>
              <p className="text-xs text-slate-500">
                {logica.formularioPacienteData.nombres} {logica.formularioPacienteData.apellidos}
                {" · "}
                {logica.tipoIdentificacionLabel} {logica.formularioPacienteData.documento}
              </p>
              <p className="mt-3 text-xs text-slate-400">
                Sin citas confirmadas en esta sede. Puedes continuar para crear una admisión sin cita.
              </p>
            </div>

            <div className="flex w-full justify-end gap-2 shrink-0">
              <Button
                type="button"
                className="h-9"
                onClick={() => {
                  logica.setAppointmentDecision("skip");
                  logica.setSelectedAppointmentId(null);
                  onSearchResolved?.();
                }}
              >
                Continuar sin cita
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {showNotFoundPrompt ? (
        <Card className="w-full min-h-0 border-none flex flex-col">
          <CardContent className="flex flex-col gap-4 p-6">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">
                Paciente no encontrado
              </h4>
              <p className="text-xs text-slate-500">
                {logica.tipoIdentificacionLabel} {logica.documento}
              </p>
              <p className="mt-3 text-xs text-slate-400">
                No se encontró un paciente con este documento. Puedes continuar para crear una admisión desde cero.
              </p>
            </div>

            <div className="flex w-full justify-end gap-2 shrink-0">
              <Button
                type="button"
                className="h-9"
                onClick={() => {
                  logica.setAppointmentDecision("skip");
                  logica.setSelectedAppointmentId(null);
                  onSearchResolved?.();
                }}
              >
                Crear admisión
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
