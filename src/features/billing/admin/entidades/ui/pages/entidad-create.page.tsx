"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@/components/ui/sonner";
import { Button, Form } from "@/components/ui";
import { Loader2 } from "lucide-react";
import { entidadFormSchema } from "../../utils/validations/entidades.schemas";
import { EntidadForm } from "../components/entidad-form";
import { createEntidadAction } from "../../actions/entidades.actions";
import { useEntidadesList } from "../../hooks/useEntidadesList";
import type { EntidadFormValues } from "../../types/entidades.types";

export function EntidadCreatePage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  const {
    tiposUsuario,
    responsabilidadesTributarias,
    departamentos,
    zonasTerritoriales,
    isLoading,
  } = useEntidadesList(0);

  const form = useForm({
    resolver: zodResolver(entidadFormSchema),
    defaultValues: {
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
    },
  });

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

      await createEntidadAction({
        num_identificacion: cleanedValues.num_identificacion,
        digito_verificacion: cleanedValues.digito_verificacion,
        razon_social: cleanedValues.razon_social,
        id_tipo_usuario: cleanedValues.id_tipo_usuario,
        cod_responsabilidad_tributaria: cleanedValues.cod_responsabilidad_tributaria,
        tipo_facturacion: cleanedValues.tipo_facturacion!,
        cod_municipio: cleanedValues.cod_municipio,
        cod_zona_territorial: cleanedValues.cod_zona_territorial,
        detalle: cleanedValues.detalle,
        barrio: cleanedValues.barrio,
        email: cleanedValues.email,
        telefono: cleanedValues.telefono,
      });

      toast.success("Entidad creada correctamente");
      router.push("/admin/entidades");
    } catch (error: any) {
      console.error("Error creating entidad:", error);
      toast.error(error?.message || "No se pudo crear la entidad");
    } finally {
      setIsSaving(false);
    }
  });

  if (isLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-3 lg:px-6 flex-1">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <h1 className="text-lg font-semibold tracking-tight text-slate-950">
            Crear Entidad
          </h1>
          <p className="max-w-2xl text-sm text-slate-500">
            Registra una nueva entidad con su información de contacto y dirección.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="border-slate-200 p-0 px-2 h-8 text-sm"
          onClick={() => router.push("/admin/entidades")}
        >
          Volver
        </Button>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <Form {...form}>
          <form onSubmit={handleSubmit}>
            <EntidadForm
              form={form}
              mode="create"
              tiposUsuario={tiposUsuario}
              responsabilidadesTributarias={responsabilidadesTributarias}
              departamentos={departamentos}
              zonasTerritoriales={zonasTerritoriales}
            />

            <div className="flex justify-end gap-3 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/admin/entidades")}
                disabled={isSaving}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Guardando..." : "Guardar Entidad"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
