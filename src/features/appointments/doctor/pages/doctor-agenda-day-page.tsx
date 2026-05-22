import { useEffect, useMemo, useState } from 'react'
import { DoctorPageHeader } from '@/features/appointments/doctor/components/doctor-page-header'
import { AppointmentsTable } from '@/features/appointments/doctor/components/appointments-table'
import { mockDoctorService } from '@/features/appointments/services/adapters/mock/doctor-service.mock'
import type { AgendaDay } from '@/features/appointments/types/domain'
import { useSearchParams, useRouter } from 'next/navigation'

type AgendaAppointment =
  | AgendaDay['appointments'][number]
  | AgendaDay['therapyAppointments'][number]

export function DoctorAgendaDayPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [appointments, setAppointments] = useState<AgendaAppointment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const selectedDate = searchParams.get('date') ?? undefined
  const selectedAppointmentId = searchParams.get('appointmentId') ?? ''

  useEffect(() => {
    const loadAgenda = async () => {
      setIsLoading(true)
      const agenda = await mockDoctorService.getAgendaDay(selectedDate)
      setAppointments([...agenda.appointments, ...agenda.therapyAppointments])
      setIsLoading(false)
    }

    void loadAgenda()
  }, [selectedDate])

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

  return (
    <section>
      <DoctorPageHeader title="Mi Agenda" showAgendaTabs />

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

        {isLoading ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            Cargando agenda del dia...
          </div>
        ) : (
          <AppointmentsTable appointments={filteredAppointments} />
        )}
      </div>
    </section>
  )
}
