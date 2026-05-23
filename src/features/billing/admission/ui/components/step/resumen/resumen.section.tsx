"use client";

import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatCOP } from "@/shared/lib/utils";
import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";
import { admissionService } from "@/shared/services/admissionService";
import type { AdmissionFormData } from "@/features/billing/admission/types/admission-context.types";

type ResumenSectionProps = {
  formData: AdmissionFormData;
  shouldSkipRecaudo: boolean;
};

const ITEM = "grid grid-cols-[7rem_1fr] gap-1.5 rounded px-2 py-1 bg-slate-50/60";
const LABEL = "text-[0.64rem] font-semibold uppercase tracking-[0.1em] text-slate-500";
const VAL = "text-xs text-slate-800 truncate";

export default function ResumenSection({
  formData,
  shouldSkipRecaudo,
}: ResumenSectionProps) {
  const req = formData.formularioPacienteRequisitosMedicosData;
  const personal = formData.formularioPacienteData;
  const recaudo = formData.formularioRecaudoData;
  const appointments = useAdmissionStore((s) => s.appointments);
  const selectedAppointmentId = useAdmissionStore((s) => s.selectedAppointmentId);
  const accountDecision = useAdmissionStore((s) => s.accountDecision);

  const mediosPagoQuery = useQuery({
    queryKey: ["medios-pago"],
    queryFn: () => admissionService.getMediosPago(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const getMedioName = (cod: string) =>
    mediosPagoQuery.data?.find((m) => String(m.cod) === cod)?.medio || cod;

  const isParticular = req.esParticular;
  const tieneSesiones = req.tieneSesiones;
  const sesionesAUtilizar = req.sesionesAUtilizar || 0;
  const cantidadSesiones = req.cantidadSesiones || 0;
  const sesionesPendientes = cantidadSesiones - sesionesAUtilizar;
  const valorUnitario = req.valorUnitarioProcedimiento || 0;
  const valorCopago = req.valorCopago;
  const cobroERP = valorUnitario * sesionesAUtilizar;

  const selectedAppointment = appointments.find((a) => a.id === selectedAppointmentId);

  const birthDateLabel = personal.fechaNacimiento
    ? format(personal.fechaNacimiento, "d 'de' MMMM 'de' yyyy", { locale: es })
    : "No registrado";

  const direccionLabel = [
    personal.descDepartamento,
    personal.descMunicipio,
    personal.detalles,
  ]
    .filter(Boolean)
    .join(", ")
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase());

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden gap-2">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-950">
          Resumen de Admisión
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Revisión final antes de confirmar.
        </p>
      </div>

      <div className="grid min-h-0 grid-cols-1 gap-2 overflow-y-auto lg:grid-cols-2">
        {/* ── Paciente ── */}
        <Card className="border-slate-200/80 bg-transparent p-3 flex flex-col gap-1.5">
          <div className="mb-0.5 flex items-center justify-between">
            <span className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-slate-600">
              Paciente
            </span>
            <Badge className="rounded-md !uppercase !font-mono text-[0.7rem]" variant="outline">
              {formData.estadoBusqueda === "found" ? "Validado" : "Nuevo"}
            </Badge>
          </div>
          <Row label="Documento" value={`${personal.descTipoIdentificacion} ${formData.documento}`} />
          <Row label="Nombres" value={`${personal.nombres} ${personal.apellidos}`} capitalize />
          <Row label="Teléfono" value={personal.telefono} />
          <Row label="Correo" value={personal.correo} />
          <Row label="Nacimiento" value={birthDateLabel} />
          <Row label="Dirección" value={direccionLabel} capitalize />
          {personal.tieneAcompañante && personal.acompañante ? (
            <Row
              label="Acompañante"
              value={`${personal.acompañante.nombres} · ${personal.acompañante.telefono}`}
            />
          ) : null}
        </Card>

        <div className="flex min-h-0 flex-col gap-2">
          {/* ── Cita ── */}
          {selectedAppointment ? (
            <Card className="border-sky-200/80 bg-sky-50/40 p-3 flex flex-col gap-1.5">
              <span className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-slate-600">
                Cita vinculada
              </span>
              <Row label="Tipo" value={selectedAppointment.appointment_type} />
              <Row label="Especialidad" value={selectedAppointment.specialty || "—"} />
              <Row label="Fecha" value={selectedAppointment.appointment_date} />
              <Row label="Hora" value={selectedAppointment.appointment_time} />
              <Row label="Doctor" value={selectedAppointment.doctor_name} />
            </Card>
          ) : null}

          {/* ── Cuenta reutilizada ── */}
          {accountDecision === "reuse" ? (
            <Card className="border-amber-200/80 bg-amber-50/40 p-3 flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-slate-600">
                  Cuenta existente
                </span>
                <Badge className="rounded-md !uppercase !font-mono text-[0.7rem]" variant="outline">
                  Reutilizada
                </Badge>
              </div>
              <Row label="Entidad" value={req.descEntidad || "—"} />
              <Row label="Autorización" value={req.numAutorizacion || "—"} />
              {tieneSesiones ? (
                <Row label="Sesiones hoy" value={String(sesionesAUtilizar)} />
              ) : null}
            </Card>
          ) : null}

          {/* ── Requisitos ── */}
          <Card className="border-slate-200/80 bg-transparent p-3 flex flex-col gap-1.5">
            <span className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-slate-600">
              Requisitos
            </span>
            <Row label="CUPS" value={req.descCUPS || "No definido"} capitalize />
            <Row label="Entidad" value={req.descEntidad || "No definido"} capitalize />
            <Row label="Autorización" value={req.numAutorizacion || "No Aplica"} />
            {tieneSesiones ? (
              <>
                <Row label="Sesiones" value={String(sesionesAUtilizar)} />
                {sesionesPendientes > 0 ? (
                  <Row label="Sesiones pendientes" value={String(sesionesPendientes)} />
                ) : null}
              </>
            ) : null}
          </Card>

          {/* ── Cobro a ERP ── */}
          {!isParticular ? (
            <Card className="border-slate-200/80 bg-transparent p-3 flex flex-col gap-1.5">
              <span className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-slate-600">
                Cobro a ERP
              </span>
              <Row label="Valor unitario" value={formatCOP(valorUnitario)} />
              <Row label="Sesiones" value={String(sesionesAUtilizar)} />
              <Row label="Total a facturar" value={formatCOP(cobroERP)} />
            </Card>
          ) : null}

          {/* ── Cobro / Recaudo ── */}
          <Card className="border-slate-200/80 bg-transparent p-3 flex flex-col gap-1.5">
            <span className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-slate-600">
              {isParticular ? "Cobro" : "Recaudo"}
            </span>
            <Row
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
            {!shouldSkipRecaudo ? (
              <>
                <Row label="Método" value={getMedioName(recaudo.metodoPago) || "No definido"} capitalize />
                {recaudo.metodoPago !== "10" && recaudo.metodoPago !== "" ? (
                  <>
                    <Row label="Banco" value={recaudo.descBancoNombre || "—"} />
                    <Row label="Transacción" value={recaudo.codigoTransferencia || "No definido"} />
                    <Row label="Comprobante" value={recaudo.tieneComprobante ? "Sí" : "No"} />
                  </>
                ) : null}
              </>
            ) : null}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  capitalize,
}: {
  label: string;
  value: string;
  capitalize?: boolean;
}) {
  return (
    <div className={ITEM}>
      <span className={LABEL}>{label}</span>
      <span className={`${VAL}${capitalize ? " capitalize" : ""}`}>
        {value || "No registrado"}
      </span>
    </div>
  );
}
