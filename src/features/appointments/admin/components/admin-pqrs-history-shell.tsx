import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useAdminPqrsStore } from '@/features/appointments/admin/store/use-admin-pqrs-store'
import {
  PQRS_STATUS_LABELS,
  PQRS_STATUS_OPTIONS,
  PQRS_TYPE_LABELS,
  PQRS_TYPE_OPTIONS,
} from '@/features/appointments/constants/pqrs'
import { PqrsStatusBadge } from '@/features/appointments/components/ui/pqrs-status-badge'
import type {
  AdminPqrsSearchFilters,
  AdminPqrsStatus,
  AdminPqrsType,
} from '@/features/appointments/types/admin-pqrs.model'

function formatDateTime(value: string | null): string {
  if (!value) {
    return 'N/A'
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  return date.toLocaleString('es-CO')
}

export function AdminPqrsHistoryShell() {
  const store = useAdminPqrsStore()

  const [statusFilter, setStatusFilter] = useState<'ALL' | AdminPqrsStatus>('ALL')
  const [typeFilter, setTypeFilter] = useState<'ALL' | AdminPqrsType>('ALL')
  const [sizeFilter, setSizeFilter] = useState('20')
  const [selectedStatus, setSelectedStatus] = useState<AdminPqrsStatus>('CREADO')

  const rows = store.listPage?.content ?? []
  const selectedPqrs = store.selectedPqrs
  const isBusy = store.loadingList || store.loadingDetail || store.updatingStatus

  const currentFilters = useMemo<AdminPqrsSearchFilters>(
    () => ({
      status: statusFilter === 'ALL' ? undefined : statusFilter,
      tipo: typeFilter === 'ALL' ? undefined : typeFilter,
      page: store.filters?.page ?? 0,
      size: Number(sizeFilter) || 20,
    }),
    [sizeFilter, statusFilter, store.filters?.page, typeFilter],
  )

  const hasPreviousPage = (store.listPage?.page ?? 0) > 0
  const hasNextPage =
    (store.listPage?.page ?? 0) + 1 < (store.listPage?.totalPages ?? 0)

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void store.search({ ...currentFilters, page: 0 })
  }

  const goToPage = (page: number) => {
    if (page < 0) {
      return
    }
    void store.search({ ...currentFilters, page })
  }

  const handleSelectRow = async (id: string) => {
    const detail = await store.loadDetail(id)
    if (detail) {
      setSelectedStatus(detail.status)
    }
  }

  const handleStatusChange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedPqrs) {
      return
    }
    const updated = await store.changeStatus(selectedPqrs.id, selectedStatus)
    if (updated) {
      setSelectedStatus(updated.status)
    }
  }

  return (
    <section className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">
          Administracion - Historial de PQRS
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Consulta solicitudes PQRS, revisa su detalle y actualiza el estado
          desde una sola vista.
        </p>
      </header>

      {store.error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {store.error}
        </div>
      ) : null}

      {store.successMessage ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {store.successMessage}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <form
            onSubmit={handleSearch}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h3 className="text-lg font-semibold text-slate-900">Filtros de busqueda</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">Estado</span>
                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value as 'ALL' | AdminPqrsStatus)
                    store.clearMessages()
                  }}
                  disabled={store.loadingList}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
                >
                  <option value="ALL">Todos</option>
                  {PQRS_STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {PQRS_STATUS_LABELS[option]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">Tipo</span>
                <select
                  value={typeFilter}
                  onChange={(event) => {
                    setTypeFilter(event.target.value as 'ALL' | AdminPqrsType)
                    store.clearMessages()
                  }}
                  disabled={store.loadingList}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
                >
                  <option value="ALL">Todos</option>
                  {PQRS_TYPE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {PQRS_TYPE_LABELS[option]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">Tamano de pagina</span>
                <select
                  value={sizeFilter}
                  onChange={(event) => setSizeFilter(event.target.value)}
                  disabled={store.loadingList}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
                >
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                </select>
              </label>
            </div>

            <button
              type="submit"
              disabled={store.loadingList}
              className="mt-4 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
            >
              {store.loadingList ? 'Consultando...' : 'Consultar PQRS'}
            </button>
          </form>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Resultados</h3>
              {store.listPage ? (
                <p className="text-xs text-slate-500">
                  Total: {store.listPage.totalElements} - Pagina {store.listPage.page + 1}{' '}
                  de {Math.max(store.listPage.totalPages, 1)}
                </p>
              ) : null}
            </div>

            {!store.hasSearched ? (
              <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-sm text-slate-600">
                Ejecuta una busqueda para visualizar el historial de PQRS.
              </p>
            ) : null}

            {store.isEmpty ? (
              <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-sm text-slate-600">
                No hay PQRS para los filtros seleccionados.
              </p>
            ) : null}

            {rows.length > 0 ? (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="min-w-full table-auto">
                    <thead>
                      <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                        <th className="px-3 py-2">Radicado</th>
                        <th className="px-3 py-2">Tipo</th>
                        <th className="px-3 py-2">Estado</th>
                        <th className="px-3 py-2">Cedula</th>
                        <th className="px-3 py-2">Correo</th>
                        <th className="px-3 py-2">Creado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((pqrs) => (
                        <tr
                          key={pqrs.id}
                          onClick={() => {
                            if (!isBusy) {
                              void handleSelectRow(pqrs.id)
                            }
                          }}
                          className={`cursor-pointer border-b border-slate-100 transition hover:bg-brand-50 ${
                            selectedPqrs?.id === pqrs.id ? 'bg-brand-50' : ''
                          }`}
                        >
                          <td className="px-3 py-3 text-sm font-semibold text-slate-900">
                            {pqrs.radicado}
                          </td>
                          <td className="px-3 py-3 text-sm text-slate-700">
                            {PQRS_TYPE_LABELS[pqrs.tipo]}
                          </td>
                          <td className="px-3 py-3">
                            <PqrsStatusBadge status={pqrs.status} />
                          </td>
                          <td className="px-3 py-3 text-sm text-slate-700">{pqrs.cedula}</td>
                          <td className="px-3 py-3 text-sm text-slate-700">{pqrs.correo}</td>
                          <td className="px-3 py-3 text-sm text-slate-700">
                            {formatDateTime(pqrs.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-3 lg:hidden">
                  {rows.map((pqrs) => (
                    <button
                      type="button"
                      key={pqrs.id}
                      onClick={() => {
                        if (!isBusy) {
                          void handleSelectRow(pqrs.id)
                        }
                      }}
                      disabled={isBusy}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        selectedPqrs?.id === pqrs.id
                          ? 'border-brand-300 bg-brand-50'
                          : 'border-slate-200 bg-white hover:border-brand-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{pqrs.radicado}</p>
                          <p className="text-xs text-slate-600">
                            {PQRS_TYPE_LABELS[pqrs.tipo]} - {pqrs.cedula}
                          </p>
                        </div>
                        <PqrsStatusBadge status={pqrs.status} />
                      </div>
                      <p className="mt-2 text-xs text-slate-500">{pqrs.correo}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatDateTime(pqrs.createdAt)}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => goToPage((store.listPage?.page ?? 0) - 1)}
                    disabled={!hasPreviousPage || store.loadingList}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => goToPage((store.listPage?.page ?? 0) + 1)}
                    disabled={!hasNextPage || store.loadingList}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Siguiente
                  </button>
                </div>
              </>
            ) : null}

            {store.loadingList && store.hasSearched ? (
              <div className="space-y-3">
                {[1, 2, 3].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="h-14 animate-pulse rounded-lg border border-slate-200 bg-slate-100"
                  />
                ))}
              </div>
            ) : null}
          </section>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Detalle de PQRS</h3>

          {!selectedPqrs && !store.loadingDetail ? (
            <p className="mt-3 text-sm text-slate-500">
              Selecciona una fila o card para ver el detalle completo.
            </p>
          ) : null}

          {store.loadingDetail ? (
            <p className="mt-3 text-sm text-slate-500">Cargando detalle...</p>
          ) : null}

          {selectedPqrs ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                <p>
                  <strong>Radicado:</strong> {selectedPqrs.radicado}
                </p>
                <p>
                  <strong>Tipo:</strong> {PQRS_TYPE_LABELS[selectedPqrs.tipo]}
                </p>
                <p>
                  <strong>Estado actual:</strong>{' '}
                  <span className="inline-block align-middle">
                    <PqrsStatusBadge status={selectedPqrs.status} />
                  </span>
                </p>
                <p>
                  <strong>Cedula:</strong> {selectedPqrs.cedula}
                </p>
                <p>
                  <strong>Nombre:</strong> {selectedPqrs.nombres ?? 'N/A'}
                </p>
                <p>
                  <strong>Telefono:</strong> {selectedPqrs.telefono ?? 'N/A'}
                </p>
                <p>
                  <strong>Correo:</strong> {selectedPqrs.correo}
                </p>
                <p>
                  <strong>Creado:</strong> {formatDateTime(selectedPqrs.createdAt)}
                </p>
                <p>
                  <strong>Actualizado:</strong> {formatDateTime(selectedPqrs.updatedAt)}
                </p>
                <p>
                  <strong>Metadata:</strong> {selectedPqrs.metadata ?? 'N/A'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <h4 className="text-sm font-semibold text-slate-800">Descripcion</h4>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                  {selectedPqrs.descripcion}
                </p>
              </div>

              <form onSubmit={handleStatusChange} className="space-y-3 rounded-xl border border-slate-200 p-4">
                <h4 className="text-sm font-semibold text-slate-800">Actualizar estado</h4>
                <select
                  value={selectedStatus}
                  onChange={(event) =>
                    setSelectedStatus(event.target.value as AdminPqrsStatus)
                  }
                  disabled={store.updatingStatus}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
                >
                  {PQRS_STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {PQRS_STATUS_LABELS[option]}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={
                    store.updatingStatus || selectedStatus === selectedPqrs.status
                  }
                  className="w-full rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
                >
                  {store.updatingStatus ? 'Actualizando...' : 'Cambiar estado'}
                </button>
              </form>
            </div>
          ) : null}
        </aside>
      </div>
    </section>
  )
}
