import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { DoctorPageHeader } from '@/features/appointments/doctor/components/doctor-page-header'
import { getDoctorScheduleService } from '@/features/appointments/services/factories/doctor-schedule-service.factory'
import type { DoctorScheduleAppointment } from '@/features/appointments/types/doctor-schedule.model'
import { historiaApi } from '@/features/hce/lib/api'
import type { HistoriaClinica } from '@/features/hce/types/historia'
import { useAuth } from '@/features/login/context/AuthContext'

interface DoctorAppointmentDetailsPageProps {
  appointmentId: string
  date: string
  sedeId: number
}

function buildLoadingAppointmentMock(input: {
  appointmentId: string
  date: string
  sedeId: number
}): DoctorScheduleAppointment {
  return {
    id: input.appointmentId || 'cita-mock',
    patientId: 'paciente-mock',
    doctorId: 'medico-mock',
    sedeId: input.sedeId,
    additionalMedicoIds: [],
    scheduleId: null,
    appointmentDate: input.date,
    appointmentTime: '08:00',
    durationMinutes: 30,
    appointmentType: 'Consulta general',
    status: 'SCHEDULED',
    bookingChannel: 'WEB',
    reason: 'Cargando motivo...',
    medicoDisplayName: null,
    patientDisplayName: null,
    administrative: false,
    notes: 'Cargando notas...',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return '—'
  }
  return date.toLocaleDateString('es-CO')
}

function formatDateTime(value?: string | null): string {
  if (!value) {
    return '—'
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  return date.toLocaleString('es-CO')
}

function DetailRow({
  label,
  value,
}: {
  label: string
  value: string | number | null | undefined
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-900">{value || '—'}</p>
    </div>
  )
}

function AppointmentDetailsGrid({
  appointment,
}: {
  appointment: DoctorScheduleAppointment
}) {
  return (
    <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-2 lg:grid-cols-3">
      <DetailRow label="ID cita" value={appointment.id} />
      <DetailRow label="Estado" value={appointment.status} />
      <DetailRow label="Tipo de cita" value={appointment.appointmentType} />
      <DetailRow label="Fecha" value={formatDate(appointment.appointmentDate)} />
      <DetailRow label="Hora" value={appointment.appointmentTime} />
      <DetailRow label="Duración (min)" value={appointment.durationMinutes} />
      <DetailRow label="Paciente ID" value={appointment.patientId} />
      <DetailRow label="Médico ID" value={appointment.doctorId} />
      <DetailRow label="Sede ID" value={appointment.sedeId} />
      <DetailRow label="Canal de reserva" value={appointment.bookingChannel} />
      <DetailRow label="Motivo" value={appointment.reason} />
      <DetailRow label="Notas" value={appointment.notes} />
      <DetailRow label="Creada" value={formatDateTime(appointment.createdAt)} />
      <DetailRow label="Actualizada" value={formatDateTime(appointment.updatedAt)} />
    </div>
  )
}

export function DoctorAppointmentDetailsPage({
  appointmentId,
  date,
  sedeId,
}: DoctorAppointmentDetailsPageProps) {
  const { sedeId: sessionSedeId } = useAuth()
  const scheduleService = useMemo(() => getDoctorScheduleService(), [])
  const effectiveSedeId = useMemo(() => {
    const parsed = Number(sessionSedeId)
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed
    }
    return sedeId
  }, [sessionSedeId, sedeId])
  const loadingAppointmentMock = useMemo(
    () => buildLoadingAppointmentMock({ appointmentId, date, sedeId: effectiveSedeId }),
    [appointmentId, date, effectiveSedeId],
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [historyError, setHistoryError] = useState<string | null>(null)
  const [appointment, setAppointment] = useState<DoctorScheduleAppointment | null>(null)
  const [historia, setHistoria] = useState<HistoriaClinica | null>(null)

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true)
      setError(null)
      setHistoryError(null)
      setAppointment(null)
      setHistoria(null)
      try {
        const schedule = await scheduleService.getOwnSchedule({
          sedeId: effectiveSedeId,
          from: date,
          to: date,
        })
        const selected =
          schedule.appointments.find((item) => item.id === appointmentId) ?? null
        setAppointment(selected)

        if (!selected) {
          setError('No se encontró la cita para los filtros seleccionados.')
          return
        }

        if (!selected.patientId) {
          setHistoryError('Las citas administrativas no tienen historia clínica.')
          return
        }

        try {
          const historyResponse = await historiaApi.getByPaciente(selected.patientId)
          setHistoria(historyResponse.data)
        } catch (historyError) {
          if (axios.isAxiosError(historyError) && historyError.response?.status === 404) {
            setHistoria(null)
          } else {
            setHistoryError(
              'No fue posible consultar la historia clínica en este momento.',
            )
          }
        }
      } catch (caught) {
        if (caught instanceof Error && caught.message.trim()) {
          setError(caught.message)
        } else {
          setError('No fue posible consultar el detalle de la cita.')
        }
      } finally {
        setLoading(false)
      }
    }

    void loadDetails()
  }, [appointmentId, date, effectiveSedeId, scheduleService])

  return (
    <section>
      <DoctorPageHeader title="Detalle de cita" showAgendaTabs />

      <div className="mb-4">
        <Link
          href={`/appointments/doctor/agenda/day?date=${encodeURIComponent(date)}`}
          className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Volver a agenda diaria
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-xs font-medium uppercase tracking-wide text-slate-500">
            Cargando detalle de la cita...
          </div>
          <div className="opacity-75">
            <AppointmentDetailsGrid appointment={loadingAppointmentMock} />
          </div>
        </div>
      ) : null}

      {!loading && error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {!loading && !error && appointment ? (
        <div className="space-y-5">
          <AppointmentDetailsGrid appointment={appointment} />

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Historia clínica
            </p>
            {historyError ? (
              <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                {historyError}
              </p>
            ) : null}
            {historia?.numeroHC ? (
              <div className="mt-2 space-y-1">
                <p className="text-base font-semibold text-slate-900">
                  Número HC: {historia.numeroHC}
                </p>
                <p className="text-sm text-slate-600">Historia ID: {historia.id || '—'}</p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-600">
                {historyError
                  ? 'Historia clínica no disponible para esta consulta.'
                  : 'El paciente no tiene historia clínica registrada.'}
              </p>
            )}
          </div>
        </div>
      ) : null}
    </section>
  )
}
