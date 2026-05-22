import { ERP, FacturaRadicacion } from "@/features/billing/radication/types/radication.types";

export const erps: ERP[] = [
  { id: "seguros-bolivar", nombre: "ARL Seguros Bolívar", tipo: "ARL", color: "hsl(50, 70%, 50%)" },
  { id: "arl-positiva", nombre: "ARL Positiva", tipo: "ARL", color: "hsl(145, 60%, 40%)" },
  { id: "arl-colmena", nombre: "ARL Colmena", tipo: "ARL", color: "hsl(35, 80%, 50%)" },
];

const nombres = [
  "Carlos Martínez", "Ana Rodríguez", "Luis Hernández", "María García",
  "Jorge López", "Laura Díaz", "Pedro Sánchez", "Carmen Torres",
  "Andrés Ramírez", "Sofía Morales", "Diego Vargas", "Paula Jiménez",
];

// Seeded PRNG (LCG) — produces identical values on server and client
let seed = 42;
function rand(): number {
  seed = (seed * 1664525 + 1013904223) & 0xffffffff;
  return (seed >>> 0) / 0xffffffff;
}

const tiposDocumento: ("CC" | "TI" | "CE" | "PA")[] = ["CC", "CC", "CC", "CC", "TI", "CE", "PA"];

function generateDocumento(tipo: "CC" | "TI" | "CE" | "PA"): string {
  if (tipo === "TI") return String(Math.floor(10000000000 + rand() * 89999999999));
  if (tipo === "CE" || tipo === "PA") return String(Math.floor(100000 + rand() * 899999));
  return String(Math.floor(10000000 + rand() * 90000000));
}

function generateCUFE() {
  const chars = "abcdef0123456789";
  return Array.from({ length: 32 }, () => chars[Math.floor(rand() * chars.length)]).join("");
}

function generateCUV() {
  return `CUV-${Math.floor(100000 + rand() * 900000)}`;
}

function randomEstado(): "validado" | "pendiente" | "error" {
  const r = rand();
  if (r < 0.65) return "validado";
  if (r < 0.85) return "pendiente";
  return "error";
}

function randomDate(start: Date, end: Date) {
  const d = new Date(start.getTime() + rand() * (end.getTime() - start.getTime()));
  return d.toISOString().split("T")[0];
}

export const facturasRadicacion: FacturaRadicacion[] = [];

let factId = 1;
erps.forEach((erp) => {
  const count = 4 + Math.floor(rand() * 8);
  for (let i = 0; i < count; i++) {
    const tipoDocumento = tiposDocumento[Math.floor(rand() * tiposDocumento.length)];
    facturasRadicacion.push({
      id: `FEV-${String(factId++).padStart(5, "0")}`,
      erpId: erp.id,
      paciente: nombres[Math.floor(rand() * nombres.length)],
      documento: generateDocumento(tipoDocumento),
      tipoDocumento: tipoDocumento,
      monto: Math.round(150000 + rand() * 4850000),
      fecha: randomDate(new Date("2025-10-01"), new Date("2026-02-25")),
      cufe: generateCUFE(),
      cuv: generateCUV(),
      estadoCufe: randomEstado(),
      estadoCuv: randomEstado(),
      estadoRadicacion: "pendiente",
    });
  }
});

const pendingSegurosBolivarIds = ["FAC_FE83320", "FAC_FE83321", "FAC_FE83322"];
const segurosBolivarFacturas = facturasRadicacion.filter((f) => f.erpId === "seguros-bolivar");

segurosBolivarFacturas.forEach((factura, index) => {
  if (index < pendingSegurosBolivarIds.length) {
    factura.id = pendingSegurosBolivarIds[index];
    factura.estadoRadicacion = "pendiente";
    factura.estadoCufe = "validado";
    factura.estadoCuv = "validado";
    return;
  }

  factura.estadoRadicacion = "radicada";
});

export function getFacturasByERP(erpId: string) {
  return facturasRadicacion.filter((f) => f.erpId === erpId);
}

