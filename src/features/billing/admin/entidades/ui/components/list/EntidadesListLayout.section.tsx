"use client";

import { Button, Alert, AlertDescription } from "@/components/ui";
import { Plus, AlertCircle, Loader2, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import type { TipoUsuario, ResponsabilidadTributaria, Departamento, ZonaTerritorial } from "../../../types/entidades.types";

interface EntidadesListLayoutSectionProps {
  entidades: any[];
  isLoading: boolean;
  error: string | null;
  isFetching: boolean;
  onCreateClick: () => void;
  onRefresh: () => void;
  tiposUsuario: TipoUsuario[];
  responsabilidadesTributarias: ResponsabilidadTributaria[];
  departamentos: Departamento[];
  zonasTerritoriales: ZonaTerritorial[];
  total: number;
  pageCount: number;
  page: number;
  onPageChange: (page: number) => void;
  // Dialogs
  dialogOpen: boolean;
  dialogMode: "create" | "edit";
  selectedEntidad: any;
  onDialogOpenChange: (open: boolean) => void;
  onEdit: (entidad: any) => void;
  onToggleActivo: (entidadId: string, activo: boolean) => Promise<void>;
  onSaved: () => void;
  onSave: (values: any, entidadId?: string) => Promise<void>;
  // Components
  TableComponent?: any;
  FormDialogComponent?: any;
  LoadingStateComponent?: any;
  EmptyStateComponent?: any;
}

export function EntidadesListLayoutSection({
  entidades,
  isLoading,
  error,
  isFetching,
  onCreateClick,
  onRefresh,
  tiposUsuario,
  responsabilidadesTributarias,
  departamentos,
  zonasTerritoriales,
  total,
  pageCount,
  page,
  onPageChange,
  dialogOpen,
  dialogMode,
  selectedEntidad,
  onDialogOpenChange,
  onEdit,
  onToggleActivo,
  onSaved,
  onSave,
  TableComponent,
  FormDialogComponent,
  LoadingStateComponent,
  EmptyStateComponent,
}: EntidadesListLayoutSectionProps) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 p-3 lg:px-6 flex-1">
      <div className="flex justify-between items-end">
        <div className="flex flex-col">
          <h1 className="text-lg font-semibold tracking-tight text-slate-950">
            Listado de Entidades
          </h1>
          <p className="max-w-2xl text-sm text-slate-500">
            Tenga en cuenta que los datos registrados aquí serán utilizados para la facturación electrónica. 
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
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
          </Button>
          <Button onClick={onCreateClick} className="gap-2">
            <Plus className="h-4 w-4" />
            Nueva Entidad
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm flex-1 flex flex-col">
        {isLoading ? (
          LoadingStateComponent ? (
            <LoadingStateComponent />
          ) : (
            <div className="flex items-center justify-center min-h-96">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )
        ) : entidades.length === 0 ? (
          EmptyStateComponent ? (
            <EmptyStateComponent />
          ) : (
            <div className="flex min-h-96 items-center justify-center text-muted-foreground">
              No hay entidades
            </div>
          )
        ) : (
          <>
            <div className="flex-1">
              {TableComponent ? (
                <TableComponent
                  rows={entidades}
                  tiposUsuario={tiposUsuario}
                  responsabilidadesTributarias={responsabilidadesTributarias}
                  onEdit={onEdit}
                  onToggleActivo={onToggleActivo}
                />
              ) : (
                <div className="text-sm text-muted-foreground">
                  Sin componente de tabla
                </div>
              )}
            </div>

            {pageCount > 1 && (
              <div className="flex items-center justify-between pt-4 border-t border-slate-200 mt-4">
                <p className="text-sm text-slate-600">
                  Página {page + 1} de {pageCount} • Total: {total}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(page - 1)}
                    disabled={page === 0 || isFetching}
                    className="gap-1"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(page + 1)}
                    disabled={page >= pageCount - 1 || isFetching}
                    className="gap-1"
                  >
                    Siguiente
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {FormDialogComponent && (
        <FormDialogComponent
          open={dialogOpen}
          mode={dialogMode}
          entidad={selectedEntidad}
          tiposUsuario={tiposUsuario}
          responsabilidadesTributarias={responsabilidadesTributarias}
          departamentos={departamentos}
          zonasTerritoriales={zonasTerritoriales}
          onOpenChange={onDialogOpenChange}
          onSaved={onSaved}
          onSave={onSave}
        />
      )}
    </div>
  );
}
