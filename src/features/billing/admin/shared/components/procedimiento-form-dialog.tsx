"use client";

import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@/components/ui/sonner";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@/components/ui";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { procedimientosService } from "../service/procedimientos.service";
import type {
  EntidadOption,
  ProcedimientoFormValues,
  ProcedimientoRecord,
  ServicioHabilitado,
  TarifaDraft,
} from "../types/procedimientos.types";
import {
  procedimientoFormSchema,
} from "../utils/validations/validations.schemas";

// Schema simplificado solo para los campos editables en el modal
const modalEditSchema = z.object({
  codigo_interno: z.string().min(1, "El código interno es requerido"),
  nombre_interno: z.string().min(1, "El nombre interno es requerido"),
  detalle: z.string().optional().default(""),
});

type ProcedimientoFormDialogProps = {
  open: boolean;
  mode: "create" | "edit" | "detail";
  procedimiento: ProcedimientoRecord | null;
  servicios: ServicioHabilitado[];
  entidades: EntidadOption[];
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
};

function buildInitialValues(
  procedimiento: ProcedimientoRecord | null,
  entidades: EntidadOption[],
): ProcedimientoFormValues {
  return {
    codigo_interno: procedimiento?.codigo_interno ?? "",
    nombre_interno: procedimiento?.nombre_interno ?? "",
    detalle: procedimiento?.detalle ?? "",
    cod_servicio: procedimiento?.servicio_data?.codigo ?? "",
    cups: procedimiento?.cups_data?.cups ? String(procedimiento.cups_data.cups) : "",
    tarifas: (procedimiento?.tarifas ?? []).map((tarifa) => {
      const entidad = entidades.find((item) => item.id === tarifa.entidad);

      return {
        tempId: tarifa.id,
        entidadId: tarifa.entidad,
        entidadSigla: entidad?.sigla || getSiglaFromEntidad(entidad?.razon_social ?? "Entidad"),
        entidadNombre: entidad?.razon_social ?? "Entidad",
        precio: tarifa.precio,
        nota: tarifa.nota ?? "",
      };
    }),
  };
}

function getSiglaFromEntidad(entityName: string) {
  return entityName
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .map((token) => token[0]?.toUpperCase() ?? "")
    .join("");
}

export function ProcedimientoFormDialog({
  open,
  mode,
  procedimiento,
  entidades,
  onOpenChange,
  onSaved,
}: ProcedimientoFormDialogProps) {
  const [tarifaDialogOpen, setTarifaDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const hasTarifasFromList = procedimiento?.tarifas != null;

  const procedimientoQuery = useQuery({
    queryKey: ["procedimientos", "detalle", procedimiento?.id],
    queryFn: () => procedimientosService.getProcedimientoById(procedimiento?.id ?? ""),
    enabled: open && Boolean(procedimiento?.id) && !hasTarifasFromList,
  });

  const procedimientoActivo = hasTarifasFromList
    ? procedimiento
    : procedimientoQuery.data ?? procedimiento;

  // Usar schema simplificado para edit/detail, schema completo para create
  const schema = mode === "create" ? procedimientoFormSchema : modalEditSchema;

  const form = useForm<ProcedimientoFormValues>({
    resolver: zodResolver(schema),
    defaultValues: buildInitialValues(procedimientoActivo, entidades),
  });

  const tarifaForm = useForm<Pick<TarifaDraft, "entidadId" | "precio" | "nota">>({
    defaultValues: {
      entidadId: "",
      precio: 0,
      nota: "",
    },
  });

  const { append } = useFieldArray({
    control: form.control,
    name: "tarifas",
  });

  useEffect(() => {
    form.reset(buildInitialValues(procedimientoActivo, entidades));
  }, [form, procedimientoActivo, open, entidades]);

  useEffect(() => {
    if (!open) {
      setTarifaDialogOpen(false);
    }
  }, [open]);

  const codigoInternoError = form.formState.errors.codigo_interno?.message;
  const nombreInternoError = form.formState.errors.nombre_interno?.message;

  const handleAddTarifa = () => {
    const tarifaValues = tarifaForm.getValues();
    const entidad = entidades.find((item) => item.id === tarifaValues.entidadId);

    if (!entidad) {
      toast.error("Selecciona una entidad válida");
      return;
    }

    if (tarifaValues.precio <= 0) {
      toast.error("El precio debe ser mayor a cero");
      return;
    }

    const duplicate = form
      .getValues("tarifas")
      .some((tarifa) => tarifa.entidadId === tarifaValues.entidadId);

    if (duplicate) {
      toast.error("La entidad ya existe en la lista de tarifas");
      return;
    }

    append({
      tempId: crypto.randomUUID(),
      entidadId: entidad.id,
      entidadSigla: entidad.sigla || getSiglaFromEntidad(entidad.razon_social),
      entidadNombre: entidad.razon_social,
      precio: tarifaValues.precio,
      nota: tarifaValues.nota ?? "",
    });

    tarifaForm.reset({ entidadId: "", precio: 0, nota: "" });
    setTarifaDialogOpen(false);
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    setIsSaving(true);
    try {
      const conflicts = await procedimientosService.checkUniqueFields(
        values.codigo_interno,
        values.nombre_interno,
        procedimiento?.id,
      );

      if (conflicts.codigoDuplicado) {
        form.setError("codigo_interno", {
          type: "manual",
          message: "El código interno ya existe",
        });
      }

      if (conflicts.nombreDuplicado) {
        form.setError("nombre_interno", {
          type: "manual",
          message: "El nombre interno ya existe",
        });
      }

      if (conflicts.codigoDuplicado || conflicts.nombreDuplicado) {
        toast.error("Hay campos duplicados, revisa el formulario");
        return;
      }

      // Construir `ProcedimientoFormValues` consistente para la API
      let dataToSave: ProcedimientoFormValues;

      if (mode === "edit" && procedimientoActivo) {
        dataToSave = {
          codigo_interno: values.codigo_interno,
          nombre_interno: values.nombre_interno,
          detalle: values.detalle ?? "",
          cod_servicio: procedimientoActivo.servicio_data?.codigo ?? values.cod_servicio ?? "",
          cups: procedimientoActivo.cups_data?.cups
            ? String(procedimientoActivo.cups_data.cups)
            : values.cups ?? "",
          tarifas: values.tarifas ?? [],
        };
      } else {
        // create mode: valores ya cumplen con ProcedimientoFormValues
        dataToSave = {
          codigo_interno: values.codigo_interno,
          nombre_interno: values.nombre_interno,
          detalle: values.detalle ?? "",
          cod_servicio: values.cod_servicio ?? "",
          cups: values.cups ?? "",
          tarifas: values.tarifas ?? [],
        };
      }

      const result = await procedimientosService.saveProcedimiento(dataToSave, procedimiento?.id);

      toast.success(
        mode === "create"
          ? "Procedimiento creado"
          : "Procedimiento actualizado",
      );
      onSaved?.();
      onOpenChange(false);
      return result;
    } catch (error) {
      console.error("Error saving procedimiento:", error);
      toast.error("No se pudo guardar el procedimiento");
    } finally {
      setIsSaving(false);
    }
  });

  const readOnly = mode === "detail";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-5xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create"
              ? "Nuevo Procedimiento"
              : mode === "edit"
                ? "Editar Procedimiento"
                : "Detalle del Procedimiento"}
          </DialogTitle>
          <DialogDescription>
            {mode === "detail"
              ? "Revisa la informacion registrada del procedimiento."
              : "Actualiza los datos del procedimiento y guarda los cambios."}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <section className="space-y-4 rounded-md">

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="codigo_interno">Código interno</Label>
                <Input
                  id="codigo_interno"
                  {...form.register("codigo_interno")}
                  disabled={readOnly}
                  aria-invalid={Boolean(codigoInternoError)}
                  className={codigoInternoError ? "border-yellow-500 bg-yellow-50/30" : undefined}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nombre_interno">Nombre interno</Label>
                <Input
                  id="nombre_interno"
                  {...form.register("nombre_interno")}
                  disabled={readOnly}
                  aria-invalid={Boolean(nombreInternoError)}
                  className={nombreInternoError ? "border-yellow-500 bg-yellow-50/30" : undefined}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="detalle">Descripción</Label>
              <Textarea id="detalle" rows={3} {...form.register("detalle")} disabled={readOnly} />
            </div>
          </section>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {readOnly ? "Cerrar" : "Cancelar"}
            </Button>
            {!readOnly ? (
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Guardando..." : "Guardar Procedimiento"}
              </Button>
            ) : null}
          </DialogFooter>
        </form>

        <Dialog open={tarifaDialogOpen} onOpenChange={setTarifaDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Agregar tarifa</DialogTitle>
              <DialogDescription>Valida la entidad y el valor antes de agregarla a la lista.</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Entidad</Label>
                <Select value={tarifaForm.watch("entidadId")} onValueChange={(value) => tarifaForm.setValue("entidadId", value)}>
                  <SelectTrigger className="border border-slate-200">
                    <SelectValue placeholder="Seleccionar entidad" />
                  </SelectTrigger>
                  <SelectContent>
                    {entidades.map((entidad) => (
                      <SelectItem key={entidad.id} value={entidad.id}>
                        {entidad.razon_social}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="precio">Precio</Label>
                <Input id="precio" type="number" min={0} step={1} {...tarifaForm.register("precio", { valueAsNumber: true })} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="nota">Nota</Label>
                <Textarea id="nota" rows={3} {...tarifaForm.register("nota")} />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setTarifaDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="button" onClick={handleAddTarifa}>
                Guardar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}
