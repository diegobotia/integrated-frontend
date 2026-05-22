"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui";
import { ProcedimientoFormSection } from "../components/procedimiento-form/ProcedimientoFormSection";
import { useProcedimientosStore } from "@/features/billing/admin/procedimientos/store/procedimientos.store";
import { procedimientosService } from "@/features/billing/admin/shared/service/procedimientos.service";
import type { TarifaDraft } from "@/features/billing/admin/shared/types/procedimientos.types";

export function ProcedimientoCreatePage() {
  const router = useRouter();
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const formData = useProcedimientosStore((s) => s.formData);
  const resetForm = useProcedimientosStore((s) => s.resetForm);

  useEffect(() => {
    resetForm();
  }, [resetForm]);

  const requiredValidation = useMemo(() => {
    const hasCups =
      !!formData.clasificacionNormativaData.cupsSeleccionado?.cups?.trim();
    const hasServicio =
      !!formData.clasificacionNormativaData.cod_servicio?.trim();
    const hasCodigoInterno =
      !!formData.detallesProcedimientoData.codigoInterno?.trim();
    const hasNombreInterno =
      !!formData.detallesProcedimientoData.nombreInterno?.trim();

    return {
      hasCups,
      hasServicio,
      hasCodigoInterno,
      hasNombreInterno,
      isValid:
        hasCups && hasServicio && hasCodigoInterno && hasNombreInterno,
    };
  }, [formData]);

  const handleSave = async () => {
    setSubmitAttempted(true);

    if (!requiredValidation.isValid) {
      toast.warning(
        "Completa CUPS, Servicio Habilitado, Código Interno y Nombre Interno"
      );
      return;
    }

    try {
      // Check for duplicates before saving
      const conflicts = await procedimientosService.checkUniqueFields(
        formData.detallesProcedimientoData.codigoInterno,
        formData.detallesProcedimientoData.nombreInterno,
      );

      if (conflicts.codigoDuplicado) {
        toast.error("El código interno ya existe");
        return;
      }

      if (conflicts.nombreDuplicado) {
        toast.error("El nombre interno ya existe");
        return;
      }

      // Map store formData to service DTO
      const cups =
        formData.clasificacionNormativaData.cupsSeleccionado?.cups ?? "";
      const cod_servicio =
        formData.clasificacionNormativaData.cod_servicio ?? "";

      const tarifas: TarifaDraft[] = (
        formData.tarifasPorEntidadData.tarifas ?? []
      ).map((t) => ({
        tempId: crypto.randomUUID(),
        entidadId: t.entidadId,
        entidadSigla: t.descEntidad ?? "",
        entidadNombre: t.descEntidad ?? "",
        precio: t.precio,
        nota: t.nota ?? "",
      }));

      const payload = {
        codigo_interno: formData.detallesProcedimientoData.codigoInterno,
        nombre_interno: formData.detallesProcedimientoData.nombreInterno,
        detalle: formData.detallesProcedimientoData.detalles,
        tiene_sesiones: formData.detallesProcedimientoData.tieneSesiones,
        cod_servicio: cod_servicio,
        cups: String(cups),
        activo: true,
        tarifas,
      };

      await procedimientosService.saveProcedimiento(payload as any);

      toast.success("Procedimiento creado");
      setSubmitAttempted(false);
      resetForm();
      router.push("/admin/procedimientos");
    } catch (error) {
      console.error("Error saving procedimiento:", error);
      toast.error("No se pudo crear el procedimiento");
    }
  };

  return (
    <div className="relative flex h-[100dvh] w-full justify-center overflow-hidden rounded-lg">
      <div className="bg-white/75 relative z-10 flex h-full w-full flex-col gap-3 overflow-hidden rounded-lg border border-slate-300/80">
        <div className="border-b border-slate-200/80 px-3 py-1">
          <div className="flex items-center justify-between gap-3">
          <h1 className="text-md font-semibold text-slate-950">
            Crear Procedimiento
          </h1>
            <Button
              type="button"
              variant="outline"
              className="border-slate-200 p-0 px-2 h-8 text-sm"
              onClick={() => router.push("/admin/procedimientos")}
            >
              Volver
            </Button>
          </div>
        </div>

        <div className="min-h-0 flex-1 w-full overflow-hidden px-3 pb-3">
          <div className="flex h-full min-h-0 flex-col gap-3">
            <div className="min-h-0 flex-1">
              <ProcedimientoFormSection
                className="h-full"
                highlightCupsError={submitAttempted && !requiredValidation.hasCups}
                highlightServicioError={
                  submitAttempted && !requiredValidation.hasServicio
                }
                highlightCodigoInternoError={
                  submitAttempted && !requiredValidation.hasCodigoInterno
                }
                highlightNombreInternoError={
                  submitAttempted && !requiredValidation.hasNombreInterno
                }
              />
            </div>

            <div className="border-t border-slate-200/80 px-2 pt-2">
              <div className="flex justify-end">
                <Button onClick={handleSave}>Guardar Procedimiento</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
