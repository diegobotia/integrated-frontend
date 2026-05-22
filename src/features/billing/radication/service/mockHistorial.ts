import { erps } from "@/features/billing/radication/service/radicationMockData";
import { FacturaLote, LoteHistorial } from "@/features/billing/radication/types/radication.types";
import { generateServicios } from "@/features/billing/radication/utils";
import { diagnosticosH } from "@/features/billing/radication/service/mockConstants";

function genHash(n: number, len: number): string {
    let h = "";
    let v = n;
    for (let i = 0; i < len; i++) {
        v = (v * 1103515245 + 12345 * (i + 1)) | 0;
        h += ((v >>> 0) & 0xf).toString(16);
    }
    return h;
}

const nombresH = [
    "Carlos Martínez", "Ana Rodríguez", "Luis Hernández", "María García",
    "Jorge López", "Laura Díaz", "Pedro Sánchez", "Carmen Torres",
];
const cedulasH = ["12345678", "87654321", "11223344", "44332211", "55667788", "99887766", "13579246", "24681357"];
const tiposCedulaH: ("CC" | "TI" | "CE" | "PA")[] = ["CC", "CC", "CC", "TI", "CE", "CC", "PA", "CC"];
const fechasAtenH = ["2026-01-08", "2026-01-15", "2026-01-22", "2026-01-29", "2026-02-05", "2026-02-10", "2026-02-14", "2026-02-18"];

export { diagnosticosH } from "@/features/billing/radication/service/mockConstants";

const mockHistorial: Record<string, LoteHistorial[]> = {};
let loteH = 1;
erps.forEach((erp) => {
    const lotes: LoteHistorial[] = [];
    const lotesDefs = [
        { fecha: "2026-02-24 10:30", facturas: 6 },
        { fecha: "2026-02-21 14:15", facturas: 4 },
        { fecha: "2026-02-18 09:00", facturas: 5 },
        { fecha: "2026-02-14 16:45", facturas: 3 },
    ];
    lotesDefs.forEach((def) => {
        const seed = loteH;
        const facturas: FacturaLote[] = Array.from({ length: def.facturas }, (_, i) => {
            const key = seed * 100 + i;
            return {
                id: `FEV-${String(seed * 100 + i + 1000).padStart(5, "0")}`,
                paciente: nombresH[i % nombresH.length],
                documento: cedulasH[i % cedulasH.length],
                tipoDocumento: tiposCedulaH[i % tiposCedulaH.length],
                monto: 200000 + (i + seed) * 312500,
                fechaAtencion: fechasAtenH[i % fechasAtenH.length],
                entidad: erp.nombre,
                codigoAutorizacion: `AUTH-${String(key * 7 + 10000).padStart(6, "0")}`,
                numeroCups: 1 + (key % 4),
                cufe: genHash(key, 32),
                cuv: genHash(key + 999, 16),
                codigoIPS: `IPS-${erp.id.toUpperCase().slice(0, 4)}-${String(i + 1).padStart(3, "0")}`,
                diagnostico: diagnosticosH[(key) % diagnosticosH.length],
                servicios: generateServicios(key, 1 + (key % 4), 200000 + (i + seed) * 312500),
            };
        });
        lotes.push({
            id: `LOTE-${erp.id.toUpperCase()}-${String(loteH++).padStart(3, "0")}`,
            fecha: def.fecha,
            montoTotal: facturas.reduce((s, f) => s + f.monto, 0),
            estado: "radicado",
            facturas,
        });
    });
    mockHistorial[erp.id] = lotes;
});

export { mockHistorial };
