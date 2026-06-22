"use client";

import { Button, Alert, AlertDescription, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label } from "@/components/ui";
import { Plus, AlertCircle, Loader2, RefreshCw, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import type { Paciente } from "../../../types/pacientes.types";

interface PacientesListLayoutSectionProps {
  pacientes: Paciente[];
  isLoading: boolean;
  error: string | null;
  isFetching: boolean;
  onCreateClick: () => void;
  onRefresh: () => void;
  entidades: { id: string; razon_social: string }[];
  selectedEntidad: string;
  onEntidadChange: (id: string) => void;
  tiposIdentificacion: { codigo: string; descripcion: string }[];
  searchDocType: string;
  onSearchDocTypeChange: (val: string) => void;
  searchDocNumber: string;
  onSearchDocNumberChange: (val: string) => void;
  onSearchDoc: () => void;
  onClearSearch: () => void;
  hasActiveSearch: boolean;
  total: number;
  pageCount: number;
  page: number;
  onPageChange: (page: number) => void;
  onEdit: (paciente: Paciente) => void;
  TableComponent?: any;
  LoadingStateComponent?: any;
  EmptyStateComponent?: any;
}

export function PacientesListLayoutSection({
  pacientes,
  isLoading,
  error,
  isFetching,
  onCreateClick,
  onRefresh,
  entidades,
  selectedEntidad,
  onEntidadChange,
  tiposIdentificacion,
  searchDocType,
  onSearchDocTypeChange,
  searchDocNumber,
  onSearchDocNumberChange,
  onSearchDoc,
  onClearSearch,
  hasActiveSearch,
  total,
  pageCount,
  page,
  onPageChange,
  onEdit,
  TableComponent,
  LoadingStateComponent,
  EmptyStateComponent,
}: PacientesListLayoutSectionProps) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 lg:px-6 flex-1">
      
      {/* Header */}
      <div className="flex justify-between items-end gap-4">
        <div className="flex flex-col">
          <h1 className="text-xl font-bold tracking-tight text-slate-950">
            Pacientes
          </h1>
          <p className="max-w-2xl text-sm text-slate-500">
            Administración y consulta de los pacientes registrados en IPS Centir.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onRefresh}
            disabled={isFetching}
            title="Recargar listado"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
          </Button>
          <Button onClick={onCreateClick} className="gap-2">
            <Plus className="h-4 w-4" />
            Nuevo Paciente
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
        
        {/* Filter by Entity */}
        <div className="flex flex-col gap-1.5 md:col-span-4">
          <Label className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
            Filtrar por Entidad
          </Label>
          <Select value={selectedEntidad || "all"} onValueChange={onEntidadChange}>
            <SelectTrigger className="bg-white border-slate-200 h-9 text-sm">
              <SelectValue placeholder="Todas las entidades" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las entidades</SelectItem>
              {entidades
                .filter((e) => e.razon_social?.toLowerCase() !== "particular")
                .map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.razon_social}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        {/* Search by Document */}
        <div className="flex flex-col gap-1.5 md:col-span-8">
          <Label className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
            Buscar por Documento
          </Label>
          <div className="flex gap-2">
            <div className="w-1/3 min-w-[140px]">
              <Select value={searchDocType} onValueChange={onSearchDocTypeChange}>
                <SelectTrigger className="bg-white border-slate-200 h-9 text-sm">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  {tiposIdentificacion.map((type) => (
                    <SelectItem key={type.codigo} value={type.codigo}>
                      {type.descripcion}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex-1 relative">
              <Input
                placeholder="Número de identificación..."
                value={searchDocNumber}
                onChange={(e) => onSearchDocNumberChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSearchDoc()}
                className="bg-white border-slate-200 h-9 pr-8 text-sm"
              />
              {searchDocNumber && (
                <button
                  onClick={() => onSearchDocNumberChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <Button
              type="button"
              onClick={onSearchDoc}
              disabled={!searchDocType || !searchDocNumber || isFetching}
              size="sm"
              className="gap-1.5 h-9"
            >
              <Search className="h-4 w-4" />
              Buscar
            </Button>

            {hasActiveSearch && (
              <Button
                type="button"
                variant="ghost"
                onClick={onClearSearch}
                className="text-slate-500 hover:text-slate-800 gap-1 h-9 px-2"
              >
                Limpiar
              </Button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Main Table Content */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm flex-1 flex flex-col">
        {isLoading ? (
          LoadingStateComponent ? (
            <LoadingStateComponent />
          ) : (
            <div className="flex items-center justify-center min-h-96">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )
        ) : pacientes.length === 0 ? (
          EmptyStateComponent ? (
            <EmptyStateComponent />
          ) : (
            <div className="flex min-h-96 items-center justify-center text-muted-foreground">
              No se encontraron pacientes.
            </div>
          )
        ) : (
          <>
            <div className="flex-1">
              {TableComponent ? (
                <TableComponent rows={pacientes} onEdit={onEdit} />
              ) : (
                <div className="text-sm text-muted-foreground">
                  Falta el componente de tabla
                </div>
              )}
            </div>

            {/* Pagination footer (disabled when displaying search-by-document result) */}
            {!hasActiveSearch && pageCount > 1 && (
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
    </div>
  );
}
