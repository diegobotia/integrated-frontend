"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useEntidadesList } from "../../../hooks/useEntidadesList";
import { createEntidadAction, updateEntidadAction, toggleEntidadActivoAction } from "../../../actions/entidades.actions";
import { EntidadesListLayoutSection } from "./EntidadesListLayout.section";
import { EntidadesTable } from "../entidades-table";
import { EntidadFormDialog } from "../entidad-form-dialog";
import {
  EntidadesLoadingState,
  EntidadesEmptyState,
} from "../entidades-empty-state";
import type {
  EntidadFormValues,
} from "../../../types/entidades.types";

/**
 * List page container
 * Handles create/edit/toggle dialog state and list logic
 */
export function EntidadesListLayoutDisplay() {
  const router = useRouter();
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [selectedEntidad, setSelectedEntidad] = useState<any>(null);

  const listLogic = useEntidadesList(page);

  const handleCreateClick = () => {
    router.push("/admin/entidades/nuevo");
  };

  const handleEdit = (entidad: any) => {
    setSelectedEntidad(entidad);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  const handleToggleActivo = async (entidadId: string, activo: boolean): Promise<void> => {
    try {
      await toggleEntidadActivoAction(entidadId, activo);
      listLogic.refetch();
    } catch (error) {
      console.error("Error toggling entidad activo:", error);
      throw error;
    }
  };

  const handleSave = async (
    values: EntidadFormValues,
    entidadId?: string,
  ) => {
    if (dialogMode === "edit" && entidadId) {
      try {
        await updateEntidadAction({
          entidadId,
          num_identificacion: values.num_identificacion,
          digito_verificacion: values.digito_verificacion,
          razon_social: values.razon_social,
          id_tipo_usuario: values.id_tipo_usuario,
          cod_responsabilidad_tributaria: values.cod_responsabilidad_tributaria,
          tipo_facturacion: values.tipo_facturacion,
          id_direccion: selectedEntidad?.id_direccion ?? null,
          cod_municipio: values.cod_municipio,
          cod_zona_territorial: values.cod_zona_territorial,
          detalle: values.detalle,
          barrio: values.barrio,
          id_contacto: selectedEntidad?.id_contacto ?? null,
          email: values.email,
          telefono: values.telefono,
        });
        listLogic.refetch();
      } catch (error) {
        console.error("Error updating entidad:", error);
        throw error;
      }
    } else {
      // Crear nueva entidad con dirección y contacto
      try {
        await createEntidadAction({
          num_identificacion: values.num_identificacion,
          digito_verificacion: values.digito_verificacion,
          razon_social: values.razon_social,
          id_tipo_usuario: values.id_tipo_usuario,
          cod_responsabilidad_tributaria: values.cod_responsabilidad_tributaria,
          tipo_facturacion: values.tipo_facturacion!,
          cod_municipio: values.cod_municipio,
          cod_zona_territorial: values.cod_zona_territorial,
          detalle: values.detalle,
          barrio: values.barrio,
          email: values.email,
          telefono: values.telefono,
        });

        listLogic.refetch();
      } catch (error) {
        console.error("Error creating entidad:", error);
        throw error;
      }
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
      departamentos={listLogic.departamentos}
      zonasTerritoriales={listLogic.zonasTerritoriales}
      total={listLogic.total}
      pageCount={listLogic.pageCount}
      page={listLogic.page}
      onPageChange={setPage}
      dialogOpen={dialogOpen}
      dialogMode={dialogMode}
      selectedEntidad={selectedEntidad}
      onDialogOpenChange={setDialogOpen}
      onEdit={handleEdit}
      onToggleActivo={handleToggleActivo}
      onSaved={() => setDialogOpen(false)}
      onSave={handleSave}
      TableComponent={EntidadesTable}
      FormDialogComponent={EntidadFormDialog}
      LoadingStateComponent={EntidadesLoadingState}
      EmptyStateComponent={EntidadesEmptyState}
    />
  );
}
