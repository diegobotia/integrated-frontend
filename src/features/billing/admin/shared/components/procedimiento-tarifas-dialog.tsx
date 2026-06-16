"use client";

import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { toast } from "@/components/ui/sonner";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui";
import { TarifasEditor } from "@/features/billing/admin/procedimientos/ui/components/shared/tarifas-editor";
import { procedimientosService } from "../service/procedimientos.service";
import type {
  EntidadOption,
  ProcedimientoRecord,
  TarifaDraft,
} from "../types/procedimientos.types";

type TarifaFormValues = {
  tarifas: TarifaDraft[];
};

type ProcedimientoTarifasDialogProps = {
  open: boolean;
  procedimiento: ProcedimientoRecord | null;
  entidades: EntidadOption[];
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
};

function getEntidadSigla(entityName: string) {
  return entityName
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .map((token) => token[0]?.toUpperCase() ?? "")
    .join("");
}

function mapTarifasFromProcedimiento(
  procedimiento: ProcedimientoRecord | null,
  entidades: EntidadOption[],
): TarifaDraft[] {
  return (procedimiento?.tarifas ?? []).map((tarifa) => {
    const entidad = entidades.find((item) => item.id === tarifa.entidadId);

    return {
      tempId: tarifa.id,
      entidadId: tarifa.entidadId,
      entidadSigla:
        getEntidadSigla(entidad?.razon_social ?? "Entidad"),
      entidadNombre: entidad?.razon_social ?? "Entidad",
      precio: tarifa.precio,
      nota: tarifa.nota ?? "",
    };
  });
}

export function ProcedimientoTarifasDialog({
  open,
  procedimiento,
  entidades,
  onOpenChange,
  onSaved,
}: ProcedimientoTarifasDialogProps) {
  const hasTarifasFromList = procedimiento?.tarifas != null;
  const detalleQuery = useQuery({
    queryKey: ["procedimientos", "detalle-tarifas", procedimiento?.id],
    queryFn: () => procedimientosService.getProcedimientoById(procedimiento?.id ?? ""),
    enabled: open && Boolean(procedimiento?.id) && !hasTarifasFromList,
  });

  const procedimientoActivo = hasTarifasFromList
    ? procedimiento
    : detalleQuery.data ?? procedimiento;

  const form = useForm<TarifaFormValues>({
    defaultValues: {
      tarifas: mapTarifasFromProcedimiento(procedimientoActivo, entidades),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "tarifas",
  });

  useEffect(() => {
    form.reset({
      tarifas: mapTarifasFromProcedimiento(procedimientoActivo, entidades),
    });
  }, [form, procedimientoActivo, entidades, open]);

  const handleSave = form.handleSubmit(async (values) => {
    if (!procedimientoActivo?.id) {
      toast.error("No se encontró el procedimiento para guardar tarifas");
      return;
    }

    try {
      await procedimientosService.syncTarifas(procedimientoActivo.id, values.tarifas, procedimientoActivo);
      toast.success("Tarifas actualizadas correctamente");
      onSaved?.();
      onOpenChange(false);
    } catch (error) {
      console.error("Error syncing tarifas:", error);
      toast.error("No se pudieron actualizar las tarifas");
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex min-w-fit flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>Gestionar tarifas</DialogTitle>
          <DialogDescription>
            {procedimientoActivo
              ? `${procedimientoActivo.codigoInterno} - ${procedimientoActivo.nombreInterno}`
              : "Ajusta las tarifas por entidad para este procedimiento."}
          </DialogDescription>
        </DialogHeader>

        <form className="flex min-h-0 min-w-max flex-col gap-2" onSubmit={handleSave}>
          <div className="overflow-y-auto flex-1">
            <TarifasEditor
              tarifas={fields}
              onAddTarifa={(tarifa) => append(tarifa)}
              onRemoveTarifa={(index) => remove(index)}
              hasTarifaForEntidad={(entidadId) =>
                fields.some((field) => field.entidadId === entidadId)
              }
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">Guardar tarifas</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
