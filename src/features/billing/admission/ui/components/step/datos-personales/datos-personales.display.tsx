"use client";

import { useDatosPersonalesLogic } from "@/features/billing/admission/hooks/step/datos-personales/useDatosPersonalesLogic";
import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";
import { PersonalDataSection } from "./datos-personales.section";
import { Badge } from "@/components/ui";

type StepDatosPersonalesProps = {
  validationErrors?: string[];
};

/**
 * Step 1: Personal Data
 * Edit and confirm patient personal information
 */
export function StepDatosPersonales({ validationErrors = [] }: StepDatosPersonalesProps) {
  const logica = useDatosPersonalesLogic();

  const selectedAppointmentId = useAdmissionStore((s) => s.selectedAppointmentId);
  const appointments = useAdmissionStore((s) => s.appointments);

  const selectedAppointment = selectedAppointmentId
    ? appointments.find((a) => a.id === selectedAppointmentId)
    : null;

  const parseFecha = (fechaStr: string | undefined): Date | undefined => {
    if (!fechaStr) return undefined;
    const [year, month, day] = fechaStr.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  const currentFecha = parseFecha(logica.personalData.fechaNacimiento);

  const handleFechaNacimientoChange = (date: Date | undefined) => {
    if (!date) {
      logica.updateField("fechaNacimiento", "");
      return;
    }

    const formatted = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

    logica.updateField("fechaNacimiento", formatted);
  };

  return (
    <div className="flex h-full w-full min-h-0 items-start justify-center">
      <div className="flex h-full w-full flex-col gap-2">
        {selectedAppointment ? (
          <div className="flex items-center gap-2 px-1 pt-1">
            <span className="text-xs text-slate-500">Cita seleccionada:</span>
            <Badge className="rounded-md !font-mono text-[0.7rem]" variant="outline">
              {selectedAppointment.appointment_type}
              {selectedAppointment.specialty ? ` · ${selectedAppointment.specialty}` : ""}
            </Badge>
            <span className="text-xs text-slate-400">
              {selectedAppointment.appointment_date} · {selectedAppointment.appointment_time}
            </span>
          </div>
        ) : null}
        <PersonalDataSection
          data={logica.personalData}
          onChange={logica.updateField}
          setAcompañante={logica.setAcompañante}
          selectContactoExistente={logica.selectContactoExistente}
          fechaNacimiento={currentFecha}
          onFechaNacimientoChange={handleFechaNacimientoChange}
          locked={false}
          validationErrors={validationErrors}
          constants={logica.options}
          contactosPrevios={logica.contactosPrevios}
        />
      </div>
    </div>
  );
}