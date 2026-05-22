"use client";

import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatValue } from "@/shared/lib/utils/number";
import { formatCOP } from "@/shared/lib/utils";
import type { AdmissionFormData } from "@/features/billing/admission/types/admission-context.types";

type ResumenSectionProps = {
  formData: AdmissionFormData;
  shouldSkipRecaudo: boolean;
};

export default function ResumenSection({
  formData,
  shouldSkipRecaudo,
}: ResumenSectionProps) {
  const req = formData.formularioPacienteRequisitosMedicosData;
  const isParticular = req.esParticular;
  const tieneSesiones = req.tieneSesiones;
  const sesionesAUtilizar = req.sesionesAUtilizar || 0;
  const cantidadSesiones = req.cantidadSesiones || 0;
  const sesionesPendientes = cantidadSesiones - sesionesAUtilizar;
  const valorUnitario = req.valorUnitarioProcedimiento || 0;
  const valorCopago = req.valorCopago;
  const tieneCopago = Boolean(req.tipoRecaudo && req.tipoRecaudo !== "05");
  const cobroERP = valorUnitario * sesionesAUtilizar;

  const birthDateLabel = formData.formularioPacienteData.fechaNacimiento
    ? format(
        formData.formularioPacienteData.fechaNacimiento,
        "d 'de' MMMM 'de' yyyy",
        { locale: es },
      )
    : "No registrado";

  const direccionLabel = [
    formData.formularioPacienteData.descDepartamento,
    formData.formularioPacienteData.descMunicipio,
    formData.formularioPacienteData.detalles,
  ]
    .filter(Boolean)
    .join(", ")
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase());

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden gap-3">
      <div className="rounded-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-950">
              Resumen de Admisión
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Revisión final antes de confirmar.
            </p>
          </div>
        </div>
      </div>

      <div className="grid min-h-0 grid-cols-1 gap-2 overflow-y-auto lg:grid-cols-2">
        <Card className="border-slate-200/80 bg-transparent p-3 flex flex-col gap-2">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-slate-600">
              Paciente
            </span>
            <Badge
              className="rounded-md !uppercase !font-mono text-[0.76rem]"
              variant="outline"
            >
              {formData.estadoBusqueda === "found" ? "Validado" : "Nuevo Paciente"}
            </Badge>
          </div>
          <div className="space-y-1">
            <ItemRow label="Documento" value={formData.documento} />
            <ItemRow label="Nombres" className="capitalize" value={formData.formularioPacienteData.nombres} />
            <ItemRow label="Apellidos" className="capitalize" value={formData.formularioPacienteData.apellidos} />
            <ItemRow label="Teléfono" value={formData.formularioPacienteData.telefono} />
            <ItemRow label="Correo Electrónico" value={formData.formularioPacienteData.correo} />
            <ItemRow label="Nacimiento" value={birthDateLabel} />
            <ItemRow label="Tipo de Sangre" value={formData.formularioPacienteData.descGrupoSanguineo} />
            <ItemRow label="Escolaridad" className="capitalize" value={formData.formularioPacienteData.descEscolaridad} />
            <ItemRow label="Ocupación" className="capitalize" value={formData.formularioPacienteData.descOcupacion} />
            <ItemRow label="Dirección" className="capitalize" value={direccionLabel} />
            <ItemRow label="Pais de Origen" className="capitalize" value={formData.formularioPacienteData.descPaisOrigen} />
          </div>
        </Card>

        <div className="flex min-h-0 flex-col gap-2">
          <Card className="border-slate-200/80 bg-transparent p-3 flex flex-col gap-2">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-slate-600">
                Requisitos
              </span>
            </div>
            <div className="space-y-1">
              <ItemRow label="CUPS" className="capitalize" value={req.descCUPS || "No definido"} />
              <ItemRow label="Entidad" className="capitalize" value={req.descEntidad || "No definido"} />
              <ItemRow label="Autorización" className="capitalize" value={req.numAutorizacion || "No definido"} />
              {tieneSesiones ? (
                <ItemRow label="Sesiones a utilizar" value={String(sesionesAUtilizar)} />
              ) : null}
              {tieneSesiones && sesionesPendientes > 0 ? (
                <ItemRow label="Sesiones pendientes" value={String(sesionesPendientes)} />
              ) : null}
            </div>
          </Card>

          {/* Cobro a ERP */}
          {!isParticular ? (
            <Card className="border-slate-200/80 bg-transparent p-3 flex flex-col gap-2">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-slate-600">
                  Cobro a ERP
                </span>
              </div>
              <div className="space-y-1">
                <ItemRow label="Valor unitario" value={formatCOP(valorUnitario)} />
                <ItemRow label="Sesiones" value={String(sesionesAUtilizar)} />
                <ItemRow label="Total a facturar" value={formatCOP(cobroERP)} />
              </div>
            </Card>
          ) : null}

          {/* Cobro / Recaudo */}
          <Card className="border-slate-200/80 bg-transparent p-3 flex flex-col gap-2">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-slate-600">
                {isParticular ? "Cobro" : "Recaudo"}
              </span>
              {!shouldSkipRecaudo ? (
                <Badge
                  className="rounded-md !uppercase !font-mono text-[0.76rem]"
                  variant="outline"
                >
                  {isParticular
                    ? "PARTICULAR"
                    : tieneCopago
                      ? "COPAGO"
                      : "NO APLICA"}
                </Badge>
              ) : null}
            </div>
            <div className="space-y-1">
              <ItemRow
                label="Monto"
                value={
                  shouldSkipRecaudo
                    ? "No aplica"
                    : isParticular
                      ? formatCOP(cobroERP)
                      : valorCopago
                        ? formatCOP(valorCopago)
                        : "No registrado"
                }
              />
              <ItemRow
                label="Método"
                className="capitalize"
                value={
                  shouldSkipRecaudo
                    ? "No aplica"
                    : formData.formularioRecaudoData.metodoPago || "No definido"
                }
              />
              {!shouldSkipRecaudo &&
              formData.formularioRecaudoData.metodoPago === "transferencia" ? (
                <>
                  <ItemRow label="Banco" value={formData.formularioRecaudoData.bancoNombre} />
                  <ItemRow label="Transacción" className="capitalize" value={formData.formularioRecaudoData.codigoTransferencia || "No definido"} />
                  <ItemRow label="Comprobante" value={formatValue(formData.formularioRecaudoData.tieneComprobante ? "Sí" : "No")} />
                </>
              ) : null}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ItemRow({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={`grid grid-cols-1 items-start gap-1 rounded-md border border-slate-100 bg-slate-50/80 px-2.5 py-1.5 sm:grid-cols-[9rem_1fr] sm:items-center sm:gap-2 ${className || ""}`}
    >
      <span className="text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </span>
      <span className="break-words text-left text-xs text-slate-800 sm:truncate sm:text-right">
        {value || "No registrado"}
      </span>
    </div>
  );
}
