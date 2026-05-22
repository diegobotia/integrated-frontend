import { XCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { NotifType, Notification } from "@/components/layout/app-layout.types";

export const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: "n1", type: "error", title: "FAC-2024-012 rechazada", desc: "Error de validacion DIAN · XSD-002", time: "10 min", read: false },
  { id: "n2", type: "warning", title: "Glosa sin respuesta", desc: "FAC-2024-001 · Positiva ARL · vence en 2 dias", time: "1 h", read: false },
  { id: "n3", type: "success", title: "FAC-2024-009 radicada", desc: "Radicacion exitosa en portal Colmena ARL", time: "2 h", read: false },
  { id: "n4", type: "info", title: "RPA nocturno completado", desc: "47 facturas procesadas sin errores", time: "6 h", read: true },
  { id: "n5", type: "warning", title: "Cartera Sura ARL", desc: "3 facturas con mas de 30 dias pendientes", time: "1 dia", read: true },
];

export const NOTIFICATION_ICON: Record<NotifType, React.ElementType> = {
  error: XCircle,
  warning: AlertTriangle,
  success: CheckCircle2,
  info: Info,
};

export const NOTIFICATION_DOT: Record<NotifType, string> = {
  error: "text-destructive",
  warning: "text-amber-500",
  success: "text-emerald-500",
  info: "text-blue-500",
};
