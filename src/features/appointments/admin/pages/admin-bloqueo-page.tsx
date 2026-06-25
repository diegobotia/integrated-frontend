"use client";

import { useMemo, useState, useCallback } from "react";
import { getAdvisorAppointmentService } from "@/features/appointments/services/factories/advisor-appointment-service.factory";
import { useAdminLookups } from "@/shared/hooks/useAdminLookups";
import type { AdminCreateBloqueoInput } from "@/features/appointments/types/advisor-appointment.model";

const DOCUMENT_TYPES = [
  { value: "CC", label: "Cédula de Ciudadanía" },
  { value: "CE", label: "Cédula de Extranjería" },
  { value: "TI", label: "Tarjeta de Identidad" },
  { value: "PA", label: "Pasaporte" },
  { value: "RC", label: "Registro Civil" },
  { value: "NI", label: "NIT" },
  { value: "CN", label: "Certificado de Nacido Vivo" },
  { value: "DE", label: "Documento Extranjero" },
  { value: "PE", label: "Permiso Especial de Permanencia" },
];

export function AdminBloqueoPage() {
  const service = useMemo(() => getAdvisorAppointmentService(), []);
  const { sedes } = useAdminLookups();

  const [docType, setDocType] = useState("CC");
  const [docNumber, setDocNumber] = useState("");
  const [patientId, setPatientId] = useState<string | null>(null);
  const [patientName, setPatientName] = useState<string | null>(null);
  const [searchingPatient, setSearchingPatient] = useState(false);
  const [patientError, setPatientError] = useState<string | null>(null);

  const [doctorId, setDoctorId] = useState("");
  const [doctorOptions, setDoctorOptions] = useState<Array<{ id: string; fullName: string }>>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  const [sedeId, setSedeId] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [reason, setReason] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSearchPatient = useCallback(async () => {
    if (!docType.trim() || !docNumber.trim()) {
      setPatientError("Debe ingresar tipo y número de documento.");
      return;
    }
    setSearchingPatient(true);
    setPatientError(null);
    setPatientId(null);
    setPatientName(null);
    try {
      const result = await service.findPatientByDocumentBackend({
        codTipoIdentificacion: docType.trim(),
        numIdentificacion: docNumber.trim(),
      });
      if (!result) {
        setPatientError("No se encontró paciente con esos datos.");
        return;
      }
      setPatientId(result.id);
      setPatientName(result.fullName);
    } catch (cause) {
      setPatientError(
        cause instanceof Error ? cause.message : "Error al buscar paciente.",
      );
    } finally {
      setSearchingPatient(false);
    }
  }, [docType, docNumber, service]);

  const handleSedeChange = useCallback(
    async (value: string) => {
      setSedeId(value);
      setDoctorId("");
      setDoctorOptions([]);

      if (!value) return;

      setLoadingDoctors(true);
      try {
        const doctors = await service.listAvailableDoctors({
          sedeId: Number(value),
          specialty: 'Dolor',
        });
        setDoctorOptions(
          doctors.map((d) => ({ id: d.id, fullName: d.fullName })),
        );
      } catch {
        setDoctorOptions([]);
      } finally {
        setLoadingDoctors(false);
      }
    },
    [service],
  );

  const canSubmit =
    patientId &&
    doctorId &&
    sedeId &&
    appointmentDate &&
    appointmentTime &&
    !submitting;

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!canSubmit || !patientId) return;

      setSubmitting(true);
      setError(null);
      setSuccessMessage(null);

      try {
        const input: AdminCreateBloqueoInput = {
          patientId,
          doctorId,
          sedeId: Number(sedeId),
          appointmentDate,
          appointmentTime,
          reason: reason.trim() || undefined,
        };
        await service.createBloqueo(input);
        setSuccessMessage("Bloqueo creado correctamente.");
        setPatientId(null);
        setPatientName(null);
        setDocNumber("");
        setDoctorId("");
        setAppointmentDate("");
        setAppointmentTime("");
        setReason("");
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "No fue posible crear el bloqueo.",
        );
      } finally {
        setSubmitting(false);
      }
    },
    [
      canSubmit,
      patientId,
      doctorId,
      sedeId,
      appointmentDate,
      appointmentTime,
      reason,
      service,
    ],
  );

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">
          Bloqueo de agenda
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Asigna un médico del dolor a un paciente sin requerir recurso físico.
        </p>
      </header>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {successMessage ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <fieldset className="space-y-4">
          <legend className="text-base font-semibold text-slate-900">
            Paciente
          </legend>

          <div className="grid gap-3 sm:grid-cols-[180px_1fr_auto]">
            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Tipo de documento
              </span>
              <select
                value={docType}
                onChange={(event) => setDocType(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
              >
                {DOCUMENT_TYPES.map((dt) => (
                  <option key={dt.value} value={dt.value}>
                    {dt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Número de documento
              </span>
              <input
                type="text"
                value={docNumber}
                onChange={(event) => setDocNumber(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void handleSearchPatient();
                  }
                }}
                placeholder="Ingrese el número"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
              />
            </label>

            <div className="flex items-end">
              <button
                type="button"
                onClick={handleSearchPatient}
                disabled={searchingPatient || !docType || !docNumber}
                className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
              >
                {searchingPatient ? "Buscando..." : "Buscar"}
              </button>
            </div>
          </div>

          {patientError ? (
            <p className="text-sm text-rose-600">{patientError}</p>
          ) : null}

          {patientName ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              Paciente seleccionado:{" "}
              <span className="font-semibold">{patientName}</span>
            </div>
          ) : null}
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-base font-semibold text-slate-900">
            Cita
          </legend>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">Sede</span>
              <select
                value={sedeId}
                onChange={(event) => void handleSedeChange(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
              >
                <option value="">-- Seleccione sede --</option>
                {sedes.map((sede) => (
                  <option key={sede.id} value={String(sede.id)}>
                    {sede.nombre}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Médico
              </span>
              <select
                value={doctorId}
                onChange={(event) => setDoctorId(event.target.value)}
                disabled={loadingDoctors || doctorOptions.length === 0}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2 disabled:bg-slate-100"
              >
                <option value="">
                  {loadingDoctors
                    ? "Cargando médicos..."
                    : sedeId
                      ? "-- Seleccione médico --"
                      : "-- Seleccione sede primero --"}
                </option>
                {doctorOptions.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.fullName}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">Fecha</span>
              <input
                type="date"
                value={appointmentDate}
                onChange={(event) => setAppointmentDate(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">Hora</span>
              <input
                type="time"
                value={appointmentTime}
                onChange={(event) => setAppointmentTime(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
              />
            </label>
          </div>

          <label className="space-y-1">
            <span className="text-sm font-medium text-slate-700">
              Motivo{" "}
              <span className="font-normal text-slate-400">(opcional)</span>
            </span>
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
              placeholder="Describa el motivo del bloqueo"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
            />
          </label>
        </fieldset>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
          <button
            type="submit"
            disabled={!canSubmit}
            className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
          >
            {submitting ? "Creando bloqueo..." : "Crear bloqueo"}
          </button>
        </div>
      </form>
    </section>
  );
}
