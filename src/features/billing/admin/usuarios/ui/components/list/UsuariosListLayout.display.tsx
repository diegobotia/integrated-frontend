"use client";

import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import { useUsuariosList } from "../../../hooks/useUsuariosList";
import { usuariosService } from "../../../service/usuarios.service";
import { createUsuarioAction } from "../../../actions/usuarios.actions";
import { UsuariosListLayoutSection } from "./UsuariosListLayout.section";
import { UsuariosTable } from "../usuarios-table";
import { UsuarioFormDialog } from "../usuario-form-dialog";
import {
  UsuariosLoadingState,
  UsuariosEmptyState,
} from "../usuarios-empty-state";
import type {
  UsuarioFormValues,
  UsuarioEditFormValues,
} from "../../../types/usuarios.types";

/**
 * List page container
 * Handles create/edit/reset dialog state and list logic
 */
export function UsuariosListLayoutDisplay() {
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [selectedUsuario, setSelectedUsuario] = useState<any>(null);

  const listLogic = useUsuariosList(page);

  const handleCreateClick = () => {
    setSelectedUsuario(null);
    setDialogMode("create");
    setDialogOpen(true);
  };

  const handleEdit = (usuario: any) => {
    setSelectedUsuario(usuario);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  const handleResetPassword = async (
    usuario: any,
    tempPassword: string,
  ): Promise<void> => {
    try {
      await usuariosService.resetPasswordForUsuario(usuario.id, tempPassword);
      toast.success("Contraseña reseteada correctamente");
      listLogic.refetch();
    } catch (error) {
      console.error("Error resetting password:", error);
      toast.error("No se pudo resetear la contraseña");
      throw error;
    }
  };

  const handleToggleActivo = async (usuarioId: string, activo: boolean) => {
    try {
      await usuariosService.toggleUsuarioActivo(usuarioId, activo);
      listLogic.refetch();
    } catch (error) {
      console.error("Error toggling usuario activo:", error);
    }
  };

  const handleSave = async (
    _values: UsuarioFormValues | UsuarioEditFormValues,
    usuarioId?: string,
  ) => {
    if (dialogMode === "edit" && usuarioId) {
      // Update existing profile (email not editable here)
      const values = _values as UsuarioEditFormValues;
      try {
        await usuariosService.saveUsuarioProfile(
          {
            email: "", // email not changed on edit via this dialog
            name: values.name,
            role_id: values.role_id,
          },
          usuarioId,
        );
        listLogic.refetch();
      } catch (error) {
        console.error("Error updating usuario:", error);
        throw error;
      }
    } else {
      // Create user via server action to avoid switching the current session
      const values = _values as UsuarioFormValues;
      try {
        await createUsuarioAction({
          email: values.email,
          password: values.password,
          name: values.name,
          roleId: values.role_id,
          nombre: values.nombre,
          apellido: values.apellido,
          numDoc: values.numDoc,
          tipoDoc: values.tipoDoc,
          registro: values.registro,
          especialidad: values.especialidad,
        });

        listLogic.refetch();
      } catch (error) {
        console.error("Error creating usuario:", error);
        throw error;
      }
    }
  };

  return (
    <UsuariosListLayoutSection
      usuarios={listLogic.usuarios}
      isLoading={listLogic.isLoading}
      error={listLogic.isError ? "Error al cargar usuarios" : null}
      isFetching={listLogic.isFetching}
      onCreateClick={handleCreateClick}
      onRefresh={() => listLogic.refetch()}
      roles={listLogic.roles}
      total={listLogic.total}
      pageCount={listLogic.pageCount}
      page={page}
      onPageChange={setPage}
      dialogOpen={dialogOpen}
      dialogMode={dialogMode}
      selectedUsuario={selectedUsuario}
      onDialogOpenChange={setDialogOpen}
      onEdit={handleEdit}
      onResetPassword={handleResetPassword}
      onToggleActivo={handleToggleActivo}
      onSaved={() => {
        setDialogOpen(false);
        setSelectedUsuario(null);
        listLogic.refetch();
      }}
      TableComponent={UsuariosTable}
      FormDialogComponent={UsuarioFormDialog}
      LoadingStateComponent={UsuariosLoadingState}
      EmptyStateComponent={UsuariosEmptyState}
      onSave={handleSave}
    />
  );
}
