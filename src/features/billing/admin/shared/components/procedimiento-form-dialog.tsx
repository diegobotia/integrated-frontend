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
  RadioGroup,
  RadioGroupItem,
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
import { procedimientoFormSchema } from "../utils/validations/validations.schemas";

// Schema simplificado solo para los campos editables en el modal
const modalEditSchema = z.object({
  codigo_interno: z.string().min(1, "El código interno es requerido"),
  nombre_interno: z.string().min(1, "El nombre interno es requerido"),
  detalle: z.string().optional().default(""),
  cod_servicio: z.string().min(1, "El servicio habilitado es requerido"),
  tiene_sesiones: z.boolean({ required_error: "Debes especificar si se agenda en varias sesiones" }),
  requiere_consentimiento: z.boolean({ required_error: "Debes especificar si requiere consentimiento" }),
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
    codigo_interno: procedimiento?.codigoInterno ?? "",
    nombre_interno: procedimiento?.nombreInterno ?? "",
    detalle: procedimiento?.detalle ?? "",
    cod_servicio: procedimiento?.servicioHabilitado?.codigo ?? "",
    cups: procedimiento?.cups?.cups ? String(procedimiento.cups.cups) : "",
    tiene_sesiones: procedimiento?.tieneSesiones ?? false,
    requiere_consentimiento: procedimiento?.requiereConsentimiento ?? false,
    tarifas: (procedimiento?.tarifas ?? []).map((tarifa) => {
      const entidad = entidades.find((item) => item.id === tarifa.entidadId);

      return {
        tempId: tarifa.id,
        entidadId: tarifa.entidadId,
        entidadSigla:
          entidad?.sigla ||
          getSiglaFromEntidad(entidad?.razon_social ?? "Entidad"),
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
  servicios = [],
  entidades = [],
  onOpenChange,
  onSaved,
}: ProcedimientoFormDialogProps) {
  const [tarifaDialogOpen, setTarifaDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const hasTarifasFromList = procedimiento?.tarifas != null;

  const procedimientoQuery = useQuery({
    queryKey: ["procedimientos", "detalle", procedimiento?.id],
    queryFn: () =>
      procedimientosService.getProcedimientoById(procedimiento?.id ?? ""),
    enabled: open && Boolean(procedimiento?.id) && !hasTarifasFromList,
  });

  const procedimientoActivo = hasTarifasFromList
    ? procedimiento
    : (procedimientoQuery.data ?? procedimiento);

  // Usar schema simplificado para edit/detail, schema completo para create
  const schema = mode === "create" ? procedimientoFormSchema : modalEditSchema;

  const form = useForm<ProcedimientoFormValues>({
    resolver: zodResolver(schema),
    defaultValues: buildInitialValues(procedimientoActivo, entidades),
  });

  const tarifaForm = useForm<
    Pick<TarifaDraft, "entidadId" | "precio" | "nota">
  >({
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
    const entidad = entidades.find(
      (item) => item.id === tarifaValues.entidadId,
    );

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
      let dataToSave: ProcedimientoFormValues;

      if (mode === "edit" && procedimientoActivo) {
        dataToSave = {
          codigo_interno: values.codigo_interno,
          nombre_interno: values.nombre_interno,
          detalle: values.detalle ?? "",
          cod_servicio: values.cod_servicio ?? "",
          cups: procedimientoActivo.cups?.cups
            ? String(procedimientoActivo.cups.cups)
            : (values.cups ?? ""),
          tiene_sesiones: values.tiene_sesiones ?? false,
          requiere_consentimiento: values.requiere_consentimiento ?? false,
          tarifas: values.tarifas ?? [],
        };
      } else {
        dataToSave = {
          codigo_interno: values.codigo_interno,
          nombre_interno: values.nombre_interno,
          detalle: values.detalle ?? "",
          cod_servicio: values.cod_servicio ?? "",
          cups: values.cups ?? "",
          tiene_sesiones: values.tiene_sesiones ?? false,
          requiere_consentimiento: values.requiere_consentimiento ?? false,
          tarifas: values.tarifas ?? [],
        };
      }

      await procedimientosService.saveProcedimiento(
        dataToSave,
        procedimiento?.id,
      );

      toast.success(
        mode === "create"
          ? "Procedimiento creado"
          : "Procedimiento actualizado",
      );
      onSaved?.();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error saving procedimiento:", error);
      const errorMessage = error?.message || "No se pudo guardar el procedimiento";
      toast.error(errorMessage);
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
              ? "Revisa la información registrada del procedimiento."
              : "Actualiza los datos del procedimiento y guarda los cambios."}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <section className="space-y-4 rounded-md">
            {/* CUPS Row (ReadOnly) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1 space-y-1.5">
                <Label htmlFor="cups_codigo">CUPS (Código)</Label>
                <Input
                  id="cups_codigo"
                  value={procedimientoActivo?.cups?.cups ?? ""}
                  disabled
                  className="bg-slate-100 text-slate-900 cursor-not-allowed"
                />
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <Label htmlFor="cups_descripcion">Descripción Normativa CUPS</Label>
                <Input
                  id="cups_descripcion"
                  value={procedimientoActivo?.cups?.descripcion ?? ""}
                  disabled
                  className="bg-slate-100 text-slate-900 cursor-not-allowed"
                />
              </div>
            </div>

            {/* Servicio Habilitado & Código Interno */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="cod_servicio">Servicio habilitado</Label>
                <Select
                  disabled={readOnly}
                  value={form.watch("cod_servicio") || ""}
                  onValueChange={(value) => form.setValue("cod_servicio", value, { shouldValidate: true })}
                >
                  <SelectTrigger id="cod_servicio" className="w-full">
                    <SelectValue placeholder="Seleccionar servicio habilitado" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[220px]">
                    {servicios.map((servicio) => (
                      <SelectItem key={servicio.codigo} value={String(servicio.codigo)}>
                        {servicio.descripcion ?? servicio.codigo}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.cod_servicio && (
                  <p className="text-xs text-red-500">{form.formState.errors.cod_servicio.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="codigo_interno">Código interno</Label>
                <Input
                  id="codigo_interno"
                  {...form.register("codigo_interno")}
                  disabled={readOnly}
                  aria-invalid={Boolean(codigoInternoError)}
                  className={
                    codigoInternoError
                      ? "border-yellow-500 bg-yellow-50/30"
                      : undefined
                  }
                />
                {codigoInternoError && (
                  <p className="text-xs text-red-500">{codigoInternoError}</p>
                )}
              </div>
            </div>

            {/* Nombre Interno */}
            <div className="space-y-1.5">
              <Label htmlFor="nombre_interno">Nombre interno</Label>
              <Input
                id="nombre_interno"
                {...form.register("nombre_interno")}
                disabled={readOnly}
                aria-invalid={Boolean(nombreInternoError)}
                className={
                  nombreInternoError
                    ? "border-yellow-500 bg-yellow-50/30"
                    : undefined
                }
              />
              {nombreInternoError && (
                <p className="text-xs text-red-500">{nombreInternoError}</p>
              )}
            </div>

            {/* Descripción */}
            <div className="space-y-1.5">
              <Label htmlFor="detalle">Descripción</Label>
              <Textarea
                id="detalle"
                rows={3}
                {...form.register("detalle")}
                disabled={readOnly}
              />
            </div>

            {/* Sesiones & Consentimiento */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">
                  ¿Se agenda en varias sesiones? <span className="text-red-500">*</span>
                </Label>
                <RadioGroup
                  disabled={readOnly}
                  value={form.watch("tiene_sesiones") === true ? "si" : form.watch("tiene_sesiones") === false ? "no" : undefined}
                  onValueChange={(value) => form.setValue("tiene_sesiones", value === "si", { shouldValidate: true })}
                  className="flex items-center gap-4 h-10"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem id="tiene-sesiones-si" value="si" disabled={readOnly} />
                    <Label htmlFor="tiene-sesiones-si" className="text-sm font-normal text-slate-600 cursor-pointer select-none">
                      Sí
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem id="tiene-sesiones-no" value="no" disabled={readOnly} />
                    <Label htmlFor="tiene-sesiones-no" className="text-sm font-normal text-slate-600 cursor-pointer select-none">
                      No
                    </Label>
                  </div>
                </RadioGroup>
                {form.formState.errors.tiene_sesiones && (
                  <p className="text-xs text-red-500">{form.formState.errors.tiene_sesiones.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">
                  ¿Requiere consentimiento informado? <span className="text-red-500">*</span>
                </Label>
                <RadioGroup
                  disabled={readOnly}
                  value={form.watch("requiere_consentimiento") === true ? "si" : form.watch("requiere_consentimiento") === false ? "no" : undefined}
                  onValueChange={(value) => form.setValue("requiere_consentimiento", value === "si", { shouldValidate: true })}
                  className="flex items-center gap-4 h-10"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem id="requiere-consentimiento-si" value="si" disabled={readOnly} />
                    <Label htmlFor="requiere-consentimiento-si" className="text-sm font-normal text-slate-600 cursor-pointer select-none">
                      Sí
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem id="requiere-consentimiento-no" value="no" disabled={readOnly} />
                    <Label htmlFor="requiere-consentimiento-no" className="text-sm font-normal text-slate-600 cursor-pointer select-none">
                      No
                    </Label>
                  </div>
                </RadioGroup>
                {form.formState.errors.requiere_consentimiento && (
                  <p className="text-xs text-red-500">{form.formState.errors.requiere_consentimiento.message}</p>
                )}
              </div>
            </div>
          </section>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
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
              <DialogDescription>
                Valida la entidad y el valor antes de agregarla a la lista.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Entidad</Label>
                <Select
                  value={tarifaForm.watch("entidadId")}
                  onValueChange={(value) =>
                    tarifaForm.setValue("entidadId", value)
                  }
                >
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
                <Input
                  id="precio"
                  type="number"
                  min={0}
                  step={1}
                  {...tarifaForm.register("precio", { valueAsNumber: true })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="nota">Nota</Label>
                <Textarea id="nota" rows={3} {...tarifaForm.register("nota")} />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setTarifaDialogOpen(false)}
              >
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
