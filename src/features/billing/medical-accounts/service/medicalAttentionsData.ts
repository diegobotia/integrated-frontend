
import { ProcessingInvoice } from "@/features/billing/medical-accounts/types/attentions.types";
export const mockProcessingInvoices: ProcessingInvoice[] = [
  // 1: María García López
  {
    id: "FAC-2024-001",
    attentionId: "ATE-2024-001",
    patientName: "María García López",
    patientId: "CC-1234567890",
    entidadName: "Positiva ARL",
    amount: 2450000,
    createdAt: "2024-01-15",
    estado: "RADICADA",
    adquirenteNombre: "Positiva Compañía de Seguros S.A.",
    adquirenteNumIdentificacion: "860011153",
    steps: {
      dian: { status: "completed", elapsed: 3.2, startedAt: "2024-01-15T08:00:00Z", finishedAt: "2024-01-15T08:00:03Z" },
      minsalud: { status: "completed", elapsed: 2.1, startedAt: "2024-01-15T08:00:04Z", finishedAt: "2024-01-15T08:00:06Z" },
      porRadicar: { status: "completed", elapsed: 1.0, startedAt: "2024-01-15T08:00:07Z", finishedAt: "2024-01-15T08:00:08Z" },
    }
  },
  // 2: Carlos Rodríguez Martínez
  {
    id: "FAC-2024-002",
    attentionId: "ATE-2024-002",
    patientName: "Carlos Rodríguez Martínez",
    patientId: "CC-0987654321",
    entidadName: "Sura ARL",
    amount: 890000,
    createdAt: "2024-01-18",
    estado: "FACTURADA",
    adquirenteNombre: "Seguros Sura S.A.",
    adquirenteNumIdentificacion: "890903937",
    steps: {
      dian: { status: "completed", elapsed: 3.2, startedAt: "2024-01-18T08:00:00Z", finishedAt: "2024-01-18T08:00:03Z" },
      minsalud: { status: "pending", elapsed: null, startedAt: null, finishedAt: null },
      porRadicar: { status: "pending", elapsed: null, startedAt: null, finishedAt: null },
    },
  },
  // 3: Ana Sofía Hernández
  {
    id: "FAC-2024-003",
    attentionId: "ATE-2024-003",
    patientName: "Ana Sofía Hernández",
    patientId: "CC-1122334455",
    entidadName: "Colmena ARL",
    amount: 5670000,
    createdAt: "2024-01-20",
    estado: "FACTURADA",
    adquirenteNombre: "Colmena Riesgos Laborales S.A.",
    adquirenteNumIdentificacion: "800140903",
    steps: {
      dian: { status: "completed", elapsed: 3.2, startedAt: "2024-01-20T09:30:00Z", finishedAt: "2024-01-20T09:30:03Z" },
      minsalud: { status: "pending", elapsed: null, startedAt: null, finishedAt: null },
      porRadicar: { status: "pending", elapsed: null, startedAt: null, finishedAt: null },
    },
  },
  // 4: Pedro Jiménez Sánchez
  {
    id: "FAC-2024-004",
    attentionId: "ATE-2024-004",
    patientName: "Pedro Jiménez Sánchez",
    patientId: "CC-5544332211",
    entidadName: "Bolívar ARL",
    amount: 1230000,
    createdAt: "2024-01-22",
    estado: "ANULADA",
    adquirenteNombre: "Seguros Bolívar S.A.",
    adquirenteNumIdentificacion: "890904713",
    steps: {
      dian: { status: "error", elapsed: 1.2, startedAt: "2024-01-22T10:00:00Z", finishedAt: "2024-01-22T10:00:01Z" },
      minsalud: { status: "pending", elapsed: null, startedAt: null, finishedAt: null },
      porRadicar: { status: "pending", elapsed: null, startedAt: null, finishedAt: null },
    },
  },
  // 5: Laura Moreno Díaz
  {
    id: "FAC-2024-005",
    attentionId: "ATE-2024-005",
    patientName: "Laura Moreno Díaz",
    patientId: "CC-6677889900",
    entidadName: "Positiva ARL",
    amount: 780000,
    createdAt: "2024-01-25",
    estado: "RADICADA",
    adquirenteNombre: "Positiva Compañía de Seguros S.A.",
    adquirenteNumIdentificacion: "860011153",
    steps: {
      dian: { status: "completed", elapsed: 2.8, startedAt: "2024-01-25T10:15:00Z", finishedAt: "2024-01-25T10:15:03Z" },
      minsalud: { status: "completed", elapsed: 4.1, startedAt: "2024-01-25T10:15:04Z", finishedAt: "2024-01-25T10:15:08Z" },
      porRadicar: { status: "completed", elapsed: 1.5, startedAt: "2024-01-25T10:15:09Z", finishedAt: "2024-01-25T10:15:11Z" },
    },
  },
  // 6: Roberto Vargas Peña
  {
    id: "FAC-2024-006",
    attentionId: "ATE-2024-006",
    patientName: "Roberto Vargas Peña",
    patientId: "CC-1357924680",
    entidadName: "Sura ARL",
    amount: 3450000,
    createdAt: "2024-01-28",
    estado: "VALIDADA_MINSALUD",
    adquirenteNombre: "Seguros Sura S.A.",
    adquirenteNumIdentificacion: "890903937",
    steps: {
      dian: { status: "completed", elapsed: 2.2, startedAt: "2024-01-28T14:00:00Z", finishedAt: "2024-01-28T14:00:02Z" },
      minsalud: { status: "completed", elapsed: 5.7, startedAt: "2024-01-28T14:00:03Z", finishedAt: "2024-01-28T14:00:09Z" },
      porRadicar: { status: "pending", elapsed: null, startedAt: null, finishedAt: null },
    },
  },
  // 7: Diana Castillo Ruiz
  {
    id: "FAC-2024-007",
    attentionId: "ATE-2024-007",
    patientName: "Diana Castillo Ruiz",
    patientId: "CC-2468135790",
    entidadName: "Colpatria ARL",
    amount: 1560000,
    createdAt: "2024-02-01",
    estado: "FACTURADA",
    adquirenteNombre: "Colpatria Seguros S.A.",
    adquirenteNumIdentificacion: "800253053",
    steps: {
      dian: { status: "pending", elapsed: null, startedAt: null, finishedAt: null },
      minsalud: { status: "pending", elapsed: null, startedAt: null, finishedAt: null },
      porRadicar: { status: "pending", elapsed: null, startedAt: null, finishedAt: null },
    },
  },
  // 8: Andrés Mejía Torres
  {
    id: "FAC-2024-008",
    attentionId: "ATE-2024-008",
    patientName: "Andrés Mejía Torres",
    patientId: "CC-9876543210",
    entidadName: "Liberty ARL",
    amount: 4280000,
    createdAt: "2024-02-03",
    estado: "FACTURADA",
    adquirenteNombre: "Liberty Seguros S.A.",
    adquirenteNumIdentificacion: "830045972",
    steps: {
      dian: { status: "completed", elapsed: 2.5, startedAt: "2024-02-03T09:00:00Z", finishedAt: "2024-02-03T09:00:03Z" },
      minsalud: { status: "pending", elapsed: null, startedAt: null, finishedAt: null },
      porRadicar: { status: "pending", elapsed: null, startedAt: null, finishedAt: null },
    },
  },
];
