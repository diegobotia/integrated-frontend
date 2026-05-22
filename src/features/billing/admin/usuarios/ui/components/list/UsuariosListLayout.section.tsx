"use client";

import { Button, Alert, AlertDescription } from "@/components/ui";
import { Plus, AlertCircle, Loader2, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";

interface UsuariosListLayoutSectionProps {
  usuarios: any[];
  isLoading: boolean;
  error: string | null;
  isFetching: boolean;
  onCreateClick: () => void;
  onRefresh: () => void;
  roles: any[];
  total: number;
  pageCount: number;
  page: number;
  onPageChange: (page: number) => void;
  // Dialogs
  dialogOpen: boolean;
  dialogMode: "create" | "edit";
  selectedUsuario: any;
  onDialogOpenChange: (open: boolean) => void;
  onEdit: (usuario: any) => void;
  onResetPassword: (usuario: any, tempPassword: string) => Promise<void>;
  onToggleActivo?: (usuarioId: string, activo: boolean) => Promise<void>;
  onSaved: () => void;
  onSave: (values: any, usuarioId?: string) => Promise<void>;
  // Components
  TableComponent?: any;
  FormDialogComponent?: any;
  LoadingStateComponent?: any;
  EmptyStateComponent?: any;
}

export function UsuariosListLayoutSection({
  usuarios,
  isLoading,
  error,
  isFetching,
  onCreateClick,
  onRefresh,
  roles,
  total,
  pageCount,
  page,
  onPageChange,
  dialogOpen,
  dialogMode,
  selectedUsuario,
  onDialogOpenChange,
  onEdit,
  onResetPassword,
  onToggleActivo,
  onSaved,
  onSave,
  TableComponent,
  FormDialogComponent,
  LoadingStateComponent,
  EmptyStateComponent,
}: UsuariosListLayoutSectionProps) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 p-3 lg:px-6 flex-1">
      <div className="flex justify-between items-end">
        <div className="flex flex-col">
          <h1 className="text-lg font-semibold tracking-tight text-slate-950">
            Listado de Usuarios
          </h1>
          <p className="max-w-2xl text-sm text-slate-500">
            Administra los usuarios del sistema, sus permisos y configuraciones.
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
            Nuevo Usuario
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
            <div className="flex items-center justify-center py-12 flex-1">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
              <span className="ml-3 text-slate-600">Cargando usuarios...</span>
            </div>
          )
        ) : usuarios.length === 0 ? (
          EmptyStateComponent ? (
            <EmptyStateComponent />
          ) : (
            <div className="flex flex-col items-center justify-center py-12 flex-1 gap-4">
              <p className="text-slate-500">No hay usuarios registrados</p>
              <Button onClick={onCreateClick} className="gap-2">
                <Plus className="h-4 w-4" />
                Crear el primer Usuario
              </Button>
            </div>
          )
        ) : TableComponent ? (
          <TableComponent
            rows={usuarios}
            roles={roles}
            onEdit={onEdit}
            onResetPassword={onResetPassword}
            onToggleActivo={onToggleActivo}
          />
        ) : null}
      </div>

      {pageCount > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Página {page + 1} de {pageCount} • Total: {total} usuarios
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.max(0, page - 1))}
              disabled={page === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.min(pageCount - 1, page + 1))}
              disabled={page >= pageCount - 1}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {FormDialogComponent && (
        <FormDialogComponent
          open={dialogOpen}
          mode={dialogMode}
          usuario={selectedUsuario}
          roles={roles}
          onOpenChange={onDialogOpenChange}
          onSave={onSave}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}
