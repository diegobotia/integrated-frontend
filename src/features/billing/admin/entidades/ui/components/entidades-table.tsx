"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Switch,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui";
import type { Entidad, TipoUsuario, ResponsabilidadTributaria } from "../../types/entidades.types";

type EntidadesTableProps = {
  rows: Entidad[];
  tiposUsuario: TipoUsuario[];
  responsabilidadesTributarias: ResponsabilidadTributaria[];
  onEdit: (row: Entidad) => void;
  onToggleActivo?: (entidadId: string, activo: boolean) => Promise<void>;
};

export function EntidadesTable({
  rows,
  tiposUsuario,
  responsabilidadesTributarias,
  onEdit,
  onToggleActivo,
}: EntidadesTableProps) {
  const [toggleDialog, setToggleDialog] = useState<{
    open: boolean;
    entidad: Entidad | null;
  }>({ open: false, entidad: null });
  const [isToggling, setIsToggling] = useState(false);

  const getTipoUsuarioName = (cod: string | null) => {
    if (!cod) return "-";
    return tiposUsuario.find((t) => t.cod === cod)?.descripcion ?? cod;
  };

  const getResponsabilidadName = (cod: string | null) => {
    if (!cod) return "-";
    return responsabilidadesTributarias.find((r) => r.codigo === cod)?.descripcion ?? cod;
  };

  const handleToggle = (entidad: Entidad) => {
    if (entidad.esta_activo) {
      setToggleDialog({ open: true, entidad });
    } else {
      confirmToggle(entidad);
    }
  };

  const confirmToggle = async (entidad?: Entidad) => {
    const target = entidad ?? toggleDialog.entidad;
    if (!target || !onToggleActivo) return;

    setIsToggling(true);
    try {
      await onToggleActivo(target.id, !target.esta_activo);
    } finally {
      setIsToggling(false);
      setToggleDialog({ open: false, entidad: null });
    }
  };

  return (
    <>
      <div className="overflow-hidden rounded-md bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>NIT</TableHead>
              <TableHead>Razón Social</TableHead>
              <TableHead>Tipo afiliados</TableHead>
              <TableHead>Resp. Tributaria</TableHead>
              <TableHead>Tipo Facturación</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Teléfono</TableHead>
              <TableHead>Activo</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((entidad: Entidad) => (
              <TableRow key={entidad.id}>
                <TableCell className="font-medium text-slate-900">
                  {entidad.num_identificacion}
                  {entidad.digito_verificacion}-{entidad.digito_verificacion}
                </TableCell>
                <TableCell className="text-slate-700">
                  {entidad.razon_social}
                </TableCell>
                <TableCell className="text-slate-600">
                  {getTipoUsuarioName(entidad.id_tipo_usuario)}
                </TableCell>
                <TableCell className="text-slate-600">
                  {getResponsabilidadName(entidad.cod_responsabilidad_tributaria)}
                </TableCell>
                <TableCell className="text-slate-600">
                  {entidad.tipo_facturacion === "POR_SESION" ? "Por Sesión" : "Acumulado"}
                </TableCell>
                <TableCell className="text-slate-600">
                  {entidad.contacto?.email ?? "-"}
                </TableCell>
                <TableCell className="text-slate-600">
                  {entidad.contacto?.telefono ?? "-"}
                </TableCell>
                <TableCell>
                  <Switch
                    checked={entidad.esta_activo}
                    onCheckedChange={() => handleToggle(entidad)}
                    disabled={isToggling || !onToggleActivo}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(entidad)}
                    className="h-8 w-8 p-0"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={toggleDialog.open}
        onOpenChange={(open) => {
          if (!open) setToggleDialog({ open: false, entidad: null });
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Desactivar entidad</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que deseas desactivar la entidad &quot;{toggleDialog.entidad?.razon_social}&quot;?
              Podrá reactivarse después.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex justify-end gap-3">
            <AlertDialogCancel disabled={isToggling}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => confirmToggle()}
              disabled={isToggling}
            >
              {isToggling ? "Desactivando..." : "Desactivar"}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
