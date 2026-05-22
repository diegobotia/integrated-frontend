import React from "react";
import {
    FacturaRadicacion,
    FacturaLote,
    Servicio,
    BotEjecucionEstado,
} from "@/features/billing/radication/types/radication.types";
import { diagnosticosH } from "@/features/billing/radication/service/mockConstants";
import { AlertCircle, CheckCircle2, Clock3, Bot } from "lucide-react";
import { EstadoBadgeCfg } from "@/features/billing/radication/types/radication.types";

const SERVICIOS_MOCK: { codigo: string; descripcion: string }[] = [
    { codigo: "CON-001", descripcion: "Consulta medicina general" },
    { codigo: "CON-002", descripcion: "Consulta especialista" },
    { codigo: "EME-001", descripcion: "Atención urgencias trauma torácico" },
    { codigo: "RAD-004", descripcion: "TAC de tórax" },
    { codigo: "UCI-002", descripcion: "Hospitalización observación 24h" },
    { codigo: "MED-005", descripcion: "Medicamentos analgesia" },
    { codigo: "LAB-010", descripcion: "Cuadro hemato lógico completo" },
    { codigo: "PRO-003", descripcion: "Procedimiento quirúrgico menor" },
    { codigo: "FIS-007", descripcion: "Sesión fisioterapia" },
    { codigo: "IMG-002", descripcion: "Radiografía de columna" },
];

export function generateServicios(key: number, numeroCups: number, monto: number): Servicio[] {
    const count = Math.max(1, numeroCups);
    const base = Math.round(monto / count);
    return Array.from({ length: count }, (_, i) => {
        const idx = (key + i) % SERVICIOS_MOCK.length;
        const valor = i === count - 1 ? monto - base * (count - 1) : base;
        return { ...SERVICIOS_MOCK[idx], cantidad: 1, valor };
    });
}

export function toFacturaLoteFromRadicacion(
    f: FacturaRadicacion,
    erpNombre: string,
    erpId: string,
): FacturaLote {
    const key = parseInt(f.id.replace(/\D/g, ""), 10) || 1;
    const numeroCups = 1 + (key % 4);
    return {
        id: f.id,
        paciente: f.paciente,
        documento: f.documento,
        tipoDocumento: f.tipoDocumento,
        monto: f.monto,
        fechaAtencion: f.fecha,
        entidad: erpNombre,
        codigoAutorizacion: `AUTH-${String(key * 7 + 10000).padStart(6, "0")}`,
        numeroCups,
        cufe: f.cufe,
        cuv: f.cuv,
        codigoIPS: `IPS-${erpId.toUpperCase().slice(0, 4)}-${String((key % 999) + 1).padStart(3, "0")}`,
        diagnostico: diagnosticosH[key % diagnosticosH.length],
        servicios: generateServicios(key, numeroCups, f.monto),
    };
}

export function estadoBadge(estado: "validado" | "pendiente" | "error"): EstadoBadgeCfg {
    if (estado === "validado")
        return { variant: "success", icon: React.createElement(CheckCircle2, { className: "h-3 w-3" }), label: "Validado" };
    if (estado === "pendiente")
        return { variant: "pending", icon: React.createElement(Clock3, { className: "h-3 w-3" }), label: "Pendiente" };
    return { variant: "danger", icon: React.createElement(AlertCircle, { className: "h-3 w-3" }), label: "Error" };
}

export function rpaEstadoBadge(estado: BotEjecucionEstado): EstadoBadgeCfg {
    if (estado === "PENDING") {
        return {
            variant: "pending",
            icon: React.createElement(Clock3, { className: "h-3 w-3" }),
            label: "Pendiente",
        };
    }

    if (estado === "COMPLETED_WITH_STOP_FLAG") {
        return {
            variant: "pending",
            icon: React.createElement(Clock3, { className: "h-3 w-3" }),
            label: "Completado c/stop",
        };
    }

    if (estado === "VALIDATION_FAILED") {
        return {
            variant: "pending",
            icon: React.createElement(Clock3, { className: "h-3 w-3" }),
            label: "Validación fallida",
        };
    }

    if (estado === "COMPLETED") {
        return {
            variant: "success",
            icon: React.createElement(CheckCircle2, { className: "h-3 w-3" }),
            label: "Completado",
        };
    }

    if (estado === "CAPTCHA_SOLVED") {
        return {
            variant: "success",
            icon: React.createElement(CheckCircle2, { className: "h-3 w-3" }),
            label: "Captcha OK",
        };
    }

    if (estado === "FAILED") {
        return {
            variant: "danger",
            icon: React.createElement(AlertCircle, { className: "h-3 w-3" }),
            label: "Fallido",
        };
    }

    if (estado === "WAITING_CAPTCHA") {
        return {
            variant: "pending",
            icon: React.createElement(Clock3, { className: "h-3 w-3" }),
            label: "Captcha",
        };
    }

    return {
        variant: "pending",
        icon: React.createElement(Bot, { className: "h-3 w-3" }),
        label: "En curso",
    };
}