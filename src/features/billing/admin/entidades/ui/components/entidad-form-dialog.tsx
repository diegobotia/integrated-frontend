"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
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
  Form,
} from "@/components/ui";
import { entidadEditFormSchema } from "../../utils/validations/entidades.schemas";
import { EntidadForm } from "./entidad-form";
import type {
  Entidad,
  TipoUsuario,
  ResponsabilidadTributaria,
  Departamento,
  ZonaTerritorial,
  EntidadFormValues,
} from "../../types/entidades.types";

type EntidadFormDialogProps = {
  open: boolean;
  mode: "create" | "edit";
  entidad: Entidad | null;
  tiposUsuario: TipoUsuario[];
  responsabilidadesTributarias: ResponsabilidadTributaria[];
  departamentos: Departamento[];
  zonasTerritoriales: ZonaTerritorial[];
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
  onSave?: (values: EntidadFormValues, entidadId?: string) => Promise<void>;
};

export function EntidadFormDialog({
  open,
  mode,
  entidad,
  tiposUsuario,
  responsabilidadesTributarias,
  departamentos,
  zonasTerritoriales,
  onOpenChange,
  onSaved,
  onSave,
}: EntidadFormDialogProps) {
  const [isSaving, setIsSaving] = useState(false);

  const defaultValues = {
    num_identificacion: "",
    digito_verificacion: "",
    razon_social: "",
    id_tipo_usuario: "",
    cod_responsabilidad_tributaria: "",
    tipo_facturacion: "ACUMULADO" as "POR_SESION" | "ACUMULADO",
    cod_departamento: "",
    cod_municipio: "",
    cod_zona_territorial: "",
    detalle: "",
    barrio: "",
    email: "",
    telefono: "",
  };

  const form = useForm({
    resolver: zodResolver(entidadEditFormSchema),
    defaultValues,
  });

  useEffect(() => {
    if (open && entidad) {
      form.reset({
        num_identificacion: entidad.num_identificacion ?? "",
        digito_verificacion: entidad.digito_verificacion ?? "",
        razon_social: entidad.razon_social,
        id_tipo_usuario: entidad.id_tipo_usuario ?? "",
        cod_responsabilidad_tributaria: entidad.cod_responsabilidad_tributaria ?? "",
        tipo_facturacion: entidad.tipo_facturacion ?? "ACUMULADO",
        cod_departamento: entidad.direccion?.cod_municipio
          ? departamentos.find((d) =>
              d.municipios?.some((m) => m.cod === entidad.direccion?.cod_municipio),
            )?.codigo ?? ""
          : "",
        cod_municipio: entidad.direccion?.cod_municipio ?? "",
        cod_zona_territorial: entidad.direccion?.cod_zona_territorial ?? "",
        detalle: entidad.direccion?.detalle ?? "",
        barrio: entidad.direccion?.barrio ?? "",
        email: entidad.contacto?.email ?? "",
        telefono: entidad.contacto?.telefono ?? "",
      });
    } else if (open && mode === "create") {
      form.reset(defaultValues);
    }
  }, [open, mode, entidad, form, departamentos]);

  const handleSubmit = form.handleSubmit(async (values) => {
    setIsSaving(true);
    try {
      const cleanedValues: EntidadFormValues = {
        num_identificacion: values.num_identificacion || "",
        digito_verificacion: values.digito_verificacion || undefined,
        razon_social: values.razon_social || "",
        id_tipo_usuario: values.id_tipo_usuario || undefined,
        cod_responsabilidad_tributaria: values.cod_responsabilidad_tributaria || undefined,
        tipo_facturacion: values.tipo_facturacion as "POR_SESION" | "ACUMULADO",
        cod_municipio: values.cod_municipio || undefined,
        cod_zona_territorial: values.cod_zona_territorial || undefined,
        detalle: values.detalle || undefined,
        barrio: values.barrio || undefined,
        email: values.email || undefined,
        telefono: values.telefono || undefined,
      };

      await onSave?.(cleanedValues, entidad?.id);
      toast.success(
        mode === "create"
          ? "Entidad creada correctamente"
          : "Entidad actualizada correctamente",
      );
      onSaved?.();
      onOpenChange(false);
    } catch (error) {
      console.error("Error saving entidad:", error);
      toast.error("No se pudo guardar la entidad");
    } finally {
      setIsSaving(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Nueva Entidad" : "Editar Entidad"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Crea una nueva entidad con su información de contacto y dirección."
              : "Actualiza los datos de la entidad."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit}>
            <EntidadForm
              form={form}
              mode={mode}
              tiposUsuario={tiposUsuario}
              responsabilidadesTributarias={responsabilidadesTributarias}
              departamentos={departamentos}
              zonasTerritoriales={zonasTerritoriales}
            />

            <DialogFooter className="gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSaving}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Guardando..." : "Guardar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
