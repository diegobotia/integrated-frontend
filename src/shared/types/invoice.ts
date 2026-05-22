// Centralized Invoice domain types
export interface Invoice {
  id: string;
  patientName: string;
  patientId: string;
  arlName: string;
  date: string;
  totalAmount: number;
  status: InvoiceStatus;
  [key: string]: any;
}

export type InvoiceStatus =
  | "pending_billing"
  | "billed"
  | "cancelled"
  | "processing"
  | "error"
  | "approved"
  | "valid"
  | "filed";
