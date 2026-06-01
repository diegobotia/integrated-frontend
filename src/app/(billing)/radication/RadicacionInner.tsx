"use client";

import { useEffect, useMemo, useState } from "react";
import type { ERP, FacturaRadicacion, ERPStat, LoteHistorial } from "@/features/billing/radication/types/radication.types";
import { getErpsForRadicacion, getFacturasForEntidad } from "@/features/billing/radication/service/radicationSupabaseService";
import { RadicacionClassic } from "@/features/billing/radication/components";

export default function RadicacionInner() {
    const [erps, setErps] = useState<ERP[]>([]);
    const [facturasByErp, setFacturasByErp] = useState<Record<string, FacturaRadicacion[]>>({});
    const [loadingErps, setLoadingErps] = useState(true);

    useEffect(() => {
        getErpsForRadicacion().then((data) => {
            setErps(data);
            setLoadingErps(false);
        });
    }, []);

    useEffect(() => {
        if (erps.length === 0) return;
        erps.forEach((erp) => {
            getFacturasForEntidad(erp.id).then((facturas) => {
                setFacturasByErp((prev) => ({ ...prev, [erp.id]: facturas }));
            });
        });
    }, [erps]);

    const billableFacturasByErp = useMemo(() => {
        const result: Record<string, FacturaRadicacion[]> = {};
        for (const erpId of Object.keys(facturasByErp)) {
            result[erpId] = facturasByErp[erpId].filter(
                (f) => f.estadoRadicacion === "pendiente",
            );
        }
        return result;
    }, [facturasByErp]);

    const erpStats: ERPStat[] = useMemo(
        () => erps.map((erp) => {
            const facturas = billableFacturasByErp[erp.id] ?? [];
            return { erp, count: facturas.length, total: facturas.reduce((s, f) => s + f.monto, 0) };
        }),
        [erps, billableFacturasByErp],
    );

    const allLotesByErp: Record<string, LoteHistorial[]> = {};

    return (
        <RadicacionClassic
            erpStats={erpStats}
            allFacturasByErp={billableFacturasByErp}
            allLotesByErp={allLotesByErp}
            isLoading={loadingErps}
        />
    );
}
