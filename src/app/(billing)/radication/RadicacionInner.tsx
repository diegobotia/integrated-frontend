"use client";

import { useMemo } from "react";
import { erps, getFacturasByERP } from "@/features/billing/radication/service/radicationMockData";
import { RadicacionClassic } from "@/features/billing/radication/components";
import { mockHistorial } from "@/features/billing/radication/service/mockHistorial";

export default function RadicacionInner() {

    const billableFacturasByErp = useMemo(
        () => Object.fromEntries(
            erps.map((erp) => [
                erp.id,
                getFacturasByERP(erp.id).filter(
                    (f) =>
                        f.estadoRadicacion === "pendiente" &&
                        f.estadoCufe === "validado" &&
                        f.estadoCuv === "validado",
                ),
            ]),
        ),
        [],
    );

    const erpStats = useMemo(
        () => erps.map((erp) => {
            const facturas = billableFacturasByErp[erp.id] ?? [];
            return { erp, count: facturas.length, total: facturas.reduce((s, f) => s + f.monto, 0) };
        }),
        [billableFacturasByErp],
    );

    const allFacturasByErp = billableFacturasByErp;

    const allLotesByErp = useMemo(
        () => Object.fromEntries(erps.map((erp) => [erp.id, mockHistorial[erp.id] ?? []])),
        [],
    );

    return (
        <RadicacionClassic
            erpStats={erpStats}
            allFacturasByErp={allFacturasByErp}
            allLotesByErp={allLotesByErp}
        />
    );
}
