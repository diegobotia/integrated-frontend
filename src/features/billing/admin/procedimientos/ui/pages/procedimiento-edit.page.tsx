"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui";
import { ProcedimientoFormSection } from "../components/procedimiento-form/ProcedimientoFormSection";
import { useProcedimientosStore } from "@/features/billing/admin/procedimientos/store/procedimientos.store";
import { procedimientosService } from "@/features/billing/admin/shared/service/procedimientos.service";
import type { TarifaDraft } from "@/features/billing/admin/shared/types/procedimientos.types";

type ProcedimientoEditPageProps = {
  procedimientoId: string;
};

export function ProcedimientoEditPage({ procedimientoId }: ProcedimientoEditPageProps) {
  const router = useRouter();
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const formData = useProcedimientosStore((s) => s.formData);
  const resetForm = useProcedimientosStore((s) => s.resetForm);

  useEffect(() => {
    resetForm();
    // TODO: Load procedimiento data based on procedimientoId
  }, [resetForm, procedimientoId]);

  const requiredValidation = useMemo(() => {
    const hasCups =
      !!formData.clasificacionNormativaData.cupsSeleccionado?.cups?.trim();
    const hasServicio =
      !!formData.clasificacionNormativaData.cod_servicio?.trim();
    const hasCodigoInterno =
      !!formData.detallesProcedimientoData.codigoInterno?.trim();

    return {
      isValid: hasCups && hasServicio && hasCodigoInterno,
      missingFields: {
        cups: !hasCups,
        servicio: !hasServicio,
        codigoInterno: !hasCodigoInterno,
      },
    };
  }, [formData]);

  const handleSubmit = async () => {
    setSubmitAttempted(true);

    if (!requiredValidation.isValid) {
      toast.error("Por favor completa todos los campos requeridos");
      return;
    }

    try {
      // Mapear datos del store a `ProcedimientoFormValues` y usar saveProcedimiento
      const mappedTarifas: TarifaDraft[] = (formData.tarifasPorEntidadData?.tarifas ?? []).map(
        (t) => ({
          tempId: String(t.entidadId) + String(t.precio) + (t.nota ?? ""),
          entidadId: t.entidadId,
          entidadSigla: "",
          entidadNombre: t.descEntidad || "",
          precio: t.precio,
          nota: t.nota ?? "",
        }),
      );

      const payload = {
        codigo_interno: formData.detallesProcedimientoData.codigoInterno || "",
        nombre_interno: formData.detallesProcedimientoData.nombreInterno || "",
        detalle: formData.detallesProcedimientoData.detalles || "",
        tiene_sesiones: formData.detallesProcedimientoData.tieneSesiones,
        requiere_consentimiento: formData.detallesProcedimientoData.requiereConsentimiento,
        cod_servicio: formData.clasificacionNormativaData.cod_servicio || "",
        cups: formData.clasificacionNormativaData.cupsSeleccionado?.cups
          ? String(formData.clasificacionNormativaData.cupsSeleccionado.cups)
          : "",
        tarifas: mappedTarifas,
      };

      await procedimientosService.saveProcedimiento(payload, procedimientoId);

      toast.success("Procedimiento actualizado correctamente");
      router.push("/procedimientos");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Error al actualizar procedimiento"
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Editar Procedimiento</h1>
        <p className="text-gray-500">Actualiza la información del procedimiento</p>
      </div>

      <ProcedimientoFormSection
        highlightCupsError={submitAttempted && requiredValidation.missingFields.cups}
        highlightServicioError={
          submitAttempted && requiredValidation.missingFields.servicio
        }
        highlightCodigoInternoError={
          submitAttempted && requiredValidation.missingFields.codigoInterno
        }
      />

      <div className="flex gap-3">
        <Button onClick={handleSubmit} variant="default">
          Guardar Cambios
        </Button>
        <Button
          onClick={() => router.back()}
          variant="outline"
        >
          Cancelar
        </Button>
      </div>
    </div>
  );
}
