"use client";

import { useState } from "react";
import { Landmark, Pencil } from "lucide-react";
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
import type { EntidadOption, ProcedimientoRecord, ServicioHabilitado } from "../types/procedimientos.types";

type ProcedimientosTableProps = {
  rows: ProcedimientoRecord[];
  servicios: ServicioHabilitado[];
  entidades: EntidadOption[];
  onDetail: (row: ProcedimientoRecord) => void;
  onEdit: (row: ProcedimientoRecord) => void;
  onManageTarifas: (row: ProcedimientoRecord) => void;
  onToggleActivo?: (procedimientoId: string, activo: boolean) => Promise<void>;
};

export function ProcedimientosTable({
  rows,
  onEdit,
  onManageTarifas,
  onToggleActivo,
}: ProcedimientosTableProps) {
  const [toggleDialog, setToggleDialog] = useState<{
    open: boolean;
    procedimiento: ProcedimientoRecord | null;
  }>({ open: false, procedimiento: null });
  const [isToggling, setIsToggling] = useState(false);

  const handleToggle = (procedimiento: ProcedimientoRecord) => {
    if (procedimiento.esta_activo) {
      setToggleDialog({ open: true, procedimiento });
    } else {
      confirmToggle(procedimiento);
    }
  };

  const confirmToggle = async (procedimiento?: ProcedimientoRecord) => {
    const target = procedimiento ?? toggleDialog.procedimiento;
    if (!target || !onToggleActivo) return;

    setIsToggling(true);
    try {
      await onToggleActivo(target.id, !target.esta_activo);
    } finally {
      setIsToggling(false);
      setToggleDialog({ open: false, procedimiento: null });
    }
  };

  return (
    <>
      <div className="overflow-hidden rounded-md bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código Interno</TableHead>
              <TableHead>Nombre Interno</TableHead>
              <TableHead>CUPS</TableHead>
              <TableHead>Nombre Normativo</TableHead>
              <TableHead>Activo</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((procedimiento: ProcedimientoRecord) => {
              return (
                <TableRow key={procedimiento.id}>
                  <TableCell className="font-medium text-slate-950">
                    {procedimiento.codigo_interno}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="font-medium text-slate-950">{procedimiento.nombre_interno}</span>
                    </div>
                  </TableCell>
                  <TableCell>{procedimiento.cups_data?.cups ?? "-"}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1.5">
                      {procedimiento.cups_data?.descripcion ?? "-"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={procedimiento.esta_activo ?? true}
                      onCheckedChange={() => handleToggle(procedimiento)}
                      disabled={isToggling || !onToggleActivo}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button type="button" variant="ghost" size="icon" aria-label="Gestionar tarifas" onClick={() => onManageTarifas(procedimiento)}>
                        <Landmark className="h-4 w-4" />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" aria-label="Editar procedimiento" onClick={() => onEdit(procedimiento)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={toggleDialog.open}
        onOpenChange={(open) => {
          if (!open) setToggleDialog({ open: false, procedimiento: null });
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Desactivar procedimiento</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que deseas desactivar el procedimiento &quot;{toggleDialog.procedimiento?.nombre_interno}&quot;?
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
