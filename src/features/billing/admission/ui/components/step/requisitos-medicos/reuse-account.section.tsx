"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Label,
} from "@/components/ui";
import type { MedicalAccountForReuse } from "@/shared/services/admissionService";
import type { FormularioPacienteRequisitosMedicosData } from "../../../../types/form.types";
import { useEffect, useRef } from "react";

type ReuseAccountSectionProps = {
  accountData: MedicalAccountForReuse;
  tarifasPorEntidad: any[];
  onChange: <K extends keyof FormularioPacienteRequisitosMedicosData>(
    field: K,
    value: FormularioPacienteRequisitosMedicosData[K],
  ) => void;
};

export function ReuseAccountSection({
  accountData,
  tarifasPorEntidad,
  onChange,
}: ReuseAccountSectionProps) {
  const initializedRef = useRef(false);
  const procedimiento = accountData.procedimiento;
  const autorizacion = accountData.autorizacion;
  const entidad = accountData.entidad;

  const restantes = autorizacion
    ? autorizacion.cantidad_autorizada - autorizacion.cantidad_utilizada
    : 0;

  useEffect(() => {
    if (!entidad || !procedimiento) return;
    if (initializedRef.current) return;
    initializedRef.current = true;

    onChange("esParticular", false);
    onChange("tipoRecaudo", "05");
    onChange("descTipoRecaudo", "No Aplica");
    onChange("valorCopago", null);
    onChange("tieneSoporteFisico", false);
    onChange("tieneSoporte", true);
    onChange("tieneConsentimiento", false);
    onChange("requiereConsentimiento", true);

    if (entidad) {
      onChange("entidad", entidad.id);
      onChange("descEntidad", entidad.razon_social);
    }

    if (autorizacion) {
      onChange("numAutorizacion", autorizacion.num_autorizacion);
    }

    if (procedimiento) {
      onChange("tipoServicio", procedimiento.cod_servicio);
      onChange("descTipoServicio", procedimiento.desc_servicio);
      onChange("codigo_cups", procedimiento.id_procedimiento);
      onChange(
        "descCUPS",
        `${procedimiento.codigo_interno} - ${procedimiento.nombre_interno}`,
      );
      onChange("tieneSesiones", procedimiento.tiene_sesiones);
      onChange(
        "esTerapias",
        procedimiento.desc_servicio?.toLowerCase() === "terapias",
      );

      onChange("sesionesAUtilizar", 1);

      if (!procedimiento.tiene_sesiones) {
        onChange("cantidadSesiones", 1);
      } else {
        onChange("cantidadSesiones", restantes);
      }
    }
  }, [accountData, onChange, procedimiento, autorizacion, entidad, restantes]);

  useEffect(() => {
    if (!procedimiento || !tarifasPorEntidad?.length) return;

    const tarifaActual = tarifasPorEntidad.find(
      (t: any) => t.procedimiento?.id === procedimiento.id_procedimiento,
    );
    onChange("valorUnitarioProcedimiento", tarifaActual?.precio ?? 0);
  }, [tarifasPorEntidad, procedimiento, onChange]);

  return (
    <Card className="flex h-full min-h-0 w-full flex-col gap-3 border-none bg-transparent overflow-hidden">
      <CardHeader>
        <CardTitle className="text-[1rem] font-semibold text-slate-950">
          Continuación de admisión
        </CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
        <div className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
          <div>
            <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
              Entidad
            </Label>
            <p className="text-sm font-medium text-slate-900 mt-1">
              {entidad?.razon_social ?? "—"}
            </p>
          </div>

          <div>
            <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
              Autorización
            </Label>
            <p className="text-sm font-medium text-slate-900 mt-1">
              {autorizacion?.num_autorizacion ?? "—"}
            </p>
          </div>

          <div>
            <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
              Procedimiento
            </Label>
            <p className="text-sm font-medium text-slate-900 mt-1">
              {procedimiento
                ? `${procedimiento.codigo_interno} - ${procedimiento.nombre_interno}`
                : "—"}
            </p>
          </div>

          <div>
            <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
              Tipo de servicio
            </Label>
            <p className="text-sm font-medium text-slate-900 mt-1">
              {procedimiento?.desc_servicio ?? "—"}
            </p>
          </div>
        </div>

        <div className="grid gap-3 rounded-lg border border-sky-200 bg-sky-50/50 p-4 sm:grid-cols-3">
          <div>
            <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
              Sesiones autorizadas
            </Label>
            <p className="text-sm font-semibold text-slate-900 mt-1">
              {autorizacion?.cantidad_autorizada ?? 0}
            </p>
          </div>

          <div>
            <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
              Sesiones utilizadas
            </Label>
            <p className="text-sm font-semibold text-slate-900 mt-1">
              {autorizacion?.cantidad_utilizada ?? 0}
            </p>
          </div>

          <div>
            <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
              Sesiones restantes
            </Label>
            <p
              className={`text-sm font-semibold mt-1 ${
                restantes <= 0 ? "text-red-600" : "text-sky-700"
              }`}
            >
              {restantes}
            </p>
          </div>
        </div>

        {procedimiento?.tiene_sesiones ? (
          <p className="text-xs text-slate-500">
            Se registrará 1 sesión para esta admisión. Restantes: {restantes}.
          </p>
        ) : (
          <p className="text-xs text-slate-500">
            Este procedimiento no requiere sesiones. Se registrará una unidad.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
