"use client";

import {
  Button,
  Alert,
  AlertDescription,
} from "@/components/ui";
import { Plus, AlertCircle, Loader2, RefreshCw } from "lucide-react";

interface ProcedimientosListLayoutSectionProps {
  procedimientos: any[];
  isLoading: boolean;
  error: string | null;
  onCreateClick: () => void;
  onRefresh: () => void;
  // Filters
  filters: { search: string; servicio: string; entidad: string };
  onFiltersChange: (filters: any) => void;
  serviciosHabilitados: any[];
  entidades: any[];
  // Table data
  visibleProcedimientos: any[];
  totalFiltered: number;
  startIdx: number;
  endIdx: number;
  pageCount: number;
  page: number;
  onPageChange: (page: number) => void;
  // Dialogs
  dialogOpen: boolean;
  dialogMode: "edit" | "detail";
  selectedProcedimiento: any;
  tarifasDialogOpen: boolean;
  onDialogOpenChange: (open: boolean) => void;
  onTarifasDialogOpenChange: (open: boolean) => void;
  onDetail: (proc: any) => void;
  onEdit: (proc: any) => void;
  onManageTarifas: (proc: any) => void;
  onToggleActivo?: (procedimientoId: string, activo: boolean) => Promise<void>;
  onSaved: () => void;
  // Components
  FiltersComponent?: any;
  LoadingStateComponent?: any;
  EmptyStateComponent?: any;
  TableComponent?: any;
  FormDialogComponent?: any;
  TarifasDialogComponent?: any;
  isFetching: boolean;
}

export function ProcedimientosListLayoutSection({
  isLoading,
  error,
  onCreateClick,
  onRefresh,
  filters,
  onFiltersChange,
  serviciosHabilitados,
  entidades,
  visibleProcedimientos,
  totalFiltered,
  startIdx,
  endIdx,
  pageCount,
  page,
  onPageChange,
  dialogOpen,
  dialogMode,
  selectedProcedimiento,
  tarifasDialogOpen,
  onDialogOpenChange,
  onTarifasDialogOpenChange,
  onDetail,
  onEdit,
  onManageTarifas,
  onToggleActivo,
  onSaved,
  FiltersComponent,
  LoadingStateComponent,
  EmptyStateComponent,
  TableComponent,
  FormDialogComponent,
  TarifasDialogComponent,
  isFetching,
}: ProcedimientosListLayoutSectionProps) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 p-3 lg:px-6 flex-1">
      <div className="flex justify-between items-end">
        <div className="flex flex-col">
          <h1 className="text-lg font-semibold tracking-tight text-slate-950">
            Listado de Procedimientos
          </h1>
          <p className="max-w-2xl text-sm text-slate-500">
            Administra procedimientos internos, su clasificación normativa y las
            tarifas configuradas por entidad.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onRefresh}
            disabled={isFetching}
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          </Button>
          <Button type="button" onClick={onCreateClick} className="text-sm gap-2">
            <Plus className="h-4 w-4" />
            Nuevo Procedimiento
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {FiltersComponent && (
        <FiltersComponent
          search={filters.search}
          servicio={filters.servicio}
          entidad={filters.entidad}
          onSearchChange={(value: string) =>
            onFiltersChange({ ...filters, search: value })
          }
          onServicioChange={(value: string) =>
            onFiltersChange({ ...filters, servicio: value })
          }
          onEntidadChange={(value: string) =>
            onFiltersChange({ ...filters, entidad: value })
          }
          servicios={serviciosHabilitados}
          entidades={entidades}
        />
      )}

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm flex-1 flex flex-col">
        {isLoading ? (
          LoadingStateComponent ? (
            <LoadingStateComponent />
          ) : (
            <div className="flex items-center justify-center py-12 flex-1">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
              <span className="ml-3 text-slate-600">Cargando procedimientos...</span>
            </div>
          )
        ) : visibleProcedimientos.length === 0 ? (
          EmptyStateComponent ? (
            <EmptyStateComponent onReset={() => onFiltersChange({ search: "", servicio: "__all__", entidad: "__all__" })} />
          ) : (
            <div className="flex flex-col items-center justify-center py-12 flex-1 gap-4">
              <p className="text-slate-500">No hay procedimientos registrados</p>
              <Button onClick={onCreateClick} className="gap-2">
                <Plus className="h-4 w-4" />
                Crear el primer Procedimiento
              </Button>
            </div>
          )
        ) : TableComponent ? (
          <TableComponent
            rows={visibleProcedimientos}
            servicios={serviciosHabilitados}
            entidades={entidades}
            onDetail={onDetail}
            onEdit={onEdit}
            onManageTarifas={onManageTarifas}
            onToggleActivo={onToggleActivo}
          />
        ) : null}
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <p>
          Mostrando {totalFiltered === 0 ? 0 : startIdx + 1} a{" "}
          {Math.min(endIdx, totalFiltered)} de {totalFiltered} procedimientos
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onPageChange(Math.max(0, page - 1))}
            disabled={page === 0}
          >
            Anterior
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onPageChange(Math.min(pageCount - 1, page + 1))}
            disabled={page >= pageCount - 1}
          >
            Siguiente
          </Button>
        </div>
      </div>

      {FormDialogComponent && (
        <FormDialogComponent
          open={dialogOpen}
          mode={dialogMode}
          procedimiento={selectedProcedimiento}
          servicios={serviciosHabilitados}
          entidades={entidades}
          onOpenChange={onDialogOpenChange}
          onSaved={onSaved}
        />
      )}

      {TarifasDialogComponent && (
        <TarifasDialogComponent
          open={tarifasDialogOpen}
          procedimiento={selectedProcedimiento}
          entidades={entidades}
          onOpenChange={onTarifasDialogOpenChange}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}