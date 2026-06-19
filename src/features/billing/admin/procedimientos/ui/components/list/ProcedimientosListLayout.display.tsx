"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useProcedimientosList } from "@/features/billing/admin/shared/hooks/useProcedimientosList";
import { procedimientosService } from "@/features/billing/admin/shared/service/procedimientos.service";
import {
  ProcedimientosFilters,
  ProcedimientosLoadingState,
  ProcedimientosEmptyState,
  ProcedimientosTable,
  ProcedimientoFormDialog,
  ProcedimientoTarifasDialog,
} from "@/features/billing/admin/shared/components";
import type { ProcedimientoFilters as FilterType } from "@/features/billing/admin/shared/types/procedimientos.types";
import { ProcedimientosListLayoutSection } from "./ProcedimientosListLayout.section";

/**
 * List page container
 * Handles wizard modal state and list logic
 */
export function ProcedimientosListLayoutDisplay() {
  const router = useRouter();
  const [filters, setFilters] = useState<FilterType>({
    search: "",
    servicio: "__all__",
    entidad: "__all__",
  });
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [filters]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [tarifasDialogOpen, setTarifasDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"edit" | "detail">("edit");
  const [selectedProcedimiento, setSelectedProcedimiento] = useState<any>(null);

  const listLogic = useProcedimientosList(filters, page);

  const handleCreateClick = () => {
    router.push("/admin/procedimientos/nuevo");
  };

  const handleToggleActivo = async (procedimientoId: string, _activo: boolean) => {
    try {
      await procedimientosService.toggleProcedimientoActivo(procedimientoId);
      listLogic.refetch();
    } catch (error) {
      console.error("Error toggling procedimiento activo:", error);
    }
  };

  return (
    <>
      <ProcedimientosListLayoutSection
        procedimientos={listLogic.procedimientos}
        isLoading={listLogic.isLoading}
        error={listLogic.isError ? "Error al cargar procedimientos" : null}
        onCreateClick={handleCreateClick}
        onRefresh={() => listLogic.refetch()}
        filters={filters}
        onFiltersChange={setFilters}
        serviciosHabilitados={listLogic.serviciosHabilitados}
        entidades={listLogic.entidades}
        visibleProcedimientos={listLogic.visibleProcedimientos}
        totalFiltered={listLogic.totalFiltered}
        startIdx={listLogic.startIdx}
        endIdx={listLogic.endIdx}
        pageCount={listLogic.pageCount}
        page={page}
        onPageChange={setPage}
        dialogOpen={dialogOpen}
        dialogMode={dialogMode}
        selectedProcedimiento={selectedProcedimiento}
        tarifasDialogOpen={tarifasDialogOpen}
        onDialogOpenChange={setDialogOpen}
        onTarifasDialogOpenChange={setTarifasDialogOpen}
        onDetail={(proc) => {
          setSelectedProcedimiento(proc);
          setDialogMode("detail");
          setDialogOpen(true);
        }}
        onEdit={(proc) => {
          setSelectedProcedimiento(proc);
          setDialogMode("edit");
          setDialogOpen(true);
        }}
        onManageTarifas={(proc) => {
          setSelectedProcedimiento(proc);
          setTarifasDialogOpen(true);
        }}
        onToggleActivo={handleToggleActivo}
        onSaved={() => {
          setDialogOpen(false);
          setTarifasDialogOpen(false);
          setSelectedProcedimiento(null);
          listLogic.refetch();
        }}
        FiltersComponent={ProcedimientosFilters}
        LoadingStateComponent={ProcedimientosLoadingState}
        EmptyStateComponent={ProcedimientosEmptyState}
        TableComponent={ProcedimientosTable}
        FormDialogComponent={ProcedimientoFormDialog}
        TarifasDialogComponent={ProcedimientoTarifasDialog}
        isFetching={listLogic.isFetching}
      />
    </>
  );
}
