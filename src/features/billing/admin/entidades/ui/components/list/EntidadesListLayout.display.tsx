"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useEntidadesList } from "../../../hooks/useEntidadesList";
import { entidadesService } from "../../../service/entidades.service";
import { EntidadesListLayoutSection } from "./EntidadesListLayout.section";
import { EntidadesTable } from "../entidades-table";
import {
  EntidadesLoadingState,
  EntidadesEmptyState,
} from "../entidades-empty-state";

export function EntidadesListLayoutDisplay() {
  const router = useRouter();
  const [page, setPage] = useState(0);

  const listLogic = useEntidadesList(page);

  const handleCreateClick = () => {
    router.push("/admin/entidades/formulario");
  };

  const handleEdit = (entidad: any) => {
    router.push(`/admin/entidades/formulario?id=${entidad.id}`);
  };

  const handleToggleActivo = async (entidadId: string, _activo: boolean): Promise<void> => {
    try {
      await entidadesService.toggleEntidadActivo(entidadId);
      listLogic.refetch();
    } catch (error) {
      console.error("Error toggling entidad activo:", error);
      throw error;
    }
  };

  return (
    <EntidadesListLayoutSection
      entidades={listLogic.entidades}
      isLoading={listLogic.isLoading}
      error={listLogic.isError ? "Error al cargar las entidades" : null}
      isFetching={listLogic.isFetching}
      onCreateClick={handleCreateClick}
      onRefresh={() => listLogic.refetch()}
      tiposUsuario={listLogic.tiposUsuario}
      responsabilidadesTributarias={listLogic.responsabilidadesTributarias}
      total={listLogic.total}
      pageCount={listLogic.pageCount}
      page={listLogic.page}
      onPageChange={setPage}
      onEdit={handleEdit}
      onToggleActivo={handleToggleActivo}
      TableComponent={EntidadesTable}
      LoadingStateComponent={EntidadesLoadingState}
      EmptyStateComponent={EntidadesEmptyState}
    />
  );
}
