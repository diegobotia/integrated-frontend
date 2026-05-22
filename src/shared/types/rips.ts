// Centralized RIPS domain types
export interface RIPS {
  id: string;
  invoiceId: string;
  patientId: string;
  arlName: string;
  date: string;
  status: string;
  [key: string]: any;
}
