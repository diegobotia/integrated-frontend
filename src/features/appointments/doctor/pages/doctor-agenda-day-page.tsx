import { useEffect, useMemo, useState } from 'react'
import { DoctorPageHeader } from '@/features/appointments/doctor/components/doctor-page-header'
import { AppointmentsTable } from '@/features/appointments/doctor/components/appointments-table'
import { useDoctorScheduleStore } from '@/features/appointments/doctor/store/use-doctor-schedule-store'
import type { AgendaDay, Appointment } from '@/features/appointments/types/domain'
import { useSearchParams, useRouter } from 'next/navigation'

type AgendaAppointment =
  | AgendaDay['appointments'][number]
  | AgendaDay['therapyAppointments'][number]

function toIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function toAgendaAppointment(input: {
  id: string
  doctorId: string
  patientId: string
  appointmentDate: string
  appointmentTime: string
  durationMinutes: number
  appointmentType: string
  status: string
}): Appointment {
  const [hour, minute] = input.appointmentTime.split(':').map(Number)
  const start = new Date(2000, 0, 1, hour, minute, 0)
  const end = new Date(start)
  end.setMinutes(end.getMinutes() + input.durationMinutes)

  return {
    id: input.id,
    doctorId: input.doctorId,
    patient: {
      id: input.patientId,
      fullName: `Paciente ${input.patientId.slice(0, 8)}`,
      document: input.patientId,
    },
    date: input.appointmentDate,
    startTime: `${String(start.getHours()).padStart(2, '0')}:${String(
      start.getMinutes(),
    ).padStart(2, '0')}`,
    endTime: `${String(end.getHours()).padStart(2, '0')}:${String(
      end.getMinutes(),
    ).padStart(2, '0')}`,
    appointmentType: input.appointmentType,
    status: input.status as Appointment['status'],
  }
}

export function DoctorAgendaDayPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const today = useMemo(() => toIsoDate(new Date()), [])
  const {
    loading,
    error,
    ownSchedule,
    loadOwnSchedule,
  } = useDoctorScheduleStore()
  const [appointments, setAppointments] = useState<AgendaAppointment[]>([])
  const [search, setSearch] = useState('')
  const selectedDate = searchParams.get('date') ?? undefined
  const selectedAppointmentId = searchParams.get('appointmentId') ?? ''
  const [sedeId, setSedeId] = useState(1)

  useEffect(() => {
    const loadAgenda = async () => {
      const queryDate = selectedDate ?? today
      await loadOwnSchedule({
        sedeId,
        from: queryDate,
        to: queryDate,
      })
    }
    void loadAgenda()
  }, [loadOwnSchedule, selectedDate, sedeId, today])

  useEffect(() => {
    const normalized = (ownSchedule?.appointments ?? [])
      .filter((item) => item.appointmentDate === (selectedDate ?? today))
      .map((item) =>
        toAgendaAppointment({
          id: item.id,
          doctorId: item.doctorId,
          patientId: item.patientId,
          appointmentDate: item.appointmentDate,
          appointmentTime: item.appointmentTime,
          durationMinutes: item.durationMinutes,
          appointmentType: item.appointmentType,
          status: item.status,
        }),
      )
    setAppointments(normalized)
  }, [ownSchedule?.appointments, selectedDate, today])

  const filteredAppointments = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return appointments
      .filter((appointment) =>
        selectedAppointmentId ? appointment.id === selectedAppointmentId : true,
      )
      .filter((appointment) =>
        normalizedSearch
          ? Array.isArray(appointment.patient)
            ? `grupo de (${appointment.patient.length} pacientes)`
                .toLowerCase()
                .includes(normalizedSearch)
            : appointment.patient.fullName.toLowerCase().includes(normalizedSearch)
          : true,
      )
  }, [appointments, search, selectedAppointmentId])

  const clearAppointmentFilter = () => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete('appointmentId')
    router.replace(`?${nextParams.toString()}`)
  }

  const handleViewDetails = (appointment: AgendaAppointment) => {
    const params = new URLSearchParams()
    params.set('date', selectedDate ?? today)
    params.set('sedeId', String(sedeId))
    router.push(
      `/appointments/doctor/agenda/day/${appointment.id}?${params.toString()}`,
    )
  }

  return (
    <section>
      <DoctorPageHeader
        title="Mi Agenda"
        showAgendaTabs
        rightSlot={
          <label className="text-xs text-slate-500">
            Sede ID
            <input
              type="number"
              min={1}
              value={sedeId}
              onChange={(event) => setSedeId(Number(event.target.value) || 1)}
              className="mt-1 w-28 rounded-lg border border-slate-300 px-2 py-2 text-sm text-slate-800"
            />
          </label>
        }
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-6">
        <div className="mb-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2 lg:max-w-xs"
            placeholder="Buscar paciente"
          />
        </div>

        {selectedAppointmentId ? (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-100 bg-brand-50 px-3 py-2 text-xs text-brand-700">
            <span>Filtrando por consulta seleccionada desde agenda mensual.</span>
            <button
              type="button"
              onClick={clearAppointmentFilter}
              className="rounded-lg border border-brand-200 px-2.5 py-1 font-semibold transition hover:bg-white"
            >
              Limpiar filtro
            </button>
          </div>
        ) : null}

        {error ? (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            Cargando agenda del dia...
          </div>
        ) : (
          <AppointmentsTable
            appointments={filteredAppointments}
            onViewDetails={handleViewDetails}
          />
        )}
      </div>
    </section>
  )
}
