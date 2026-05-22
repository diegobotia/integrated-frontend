import { RPAStatus, GlosaStatus } from "@/shared/types/billing-status";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, Send, AlertCircle, HelpCircle, XCircle, FileQuestion } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface StatusBadgeProps {
  status: RPAStatus | GlosaStatus;
  type?: "rpa" | "glosa";
}

const rpaConfig: Record<RPAStatus, { label: string; icon: React.ElementType; className: string }> = {
  ready: {
    label: "Listo",
    icon: Clock,
    className: "bg-info/10 text-info border-info/20 hover:bg-info/20",
  },
  processing: {
    label: "Procesando",
    icon: Clock,
    className: "bg-warning/10 text-warning border-warning/20 hover:bg-warning/20 animate-pulse-ring",
  },
  sent: {
    label: "Enviado",
    icon: Send,
    className: "bg-success/10 text-success border-success/20 hover:bg-success/20",
  },
  error: {
    label: "Error",
    icon: AlertCircle,
    className: "bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20",
  },
};

const glosaConfig: Record<GlosaStatus, { label: string; icon: React.ElementType; className: string }> = {
  pending: {
    label: "Pendiente",
    icon: HelpCircle,
    className: "bg-muted text-muted-foreground border-muted-foreground/20",
  },
  accepted: {
    label: "Aceptada",
    icon: CheckCircle2,
    className: "bg-success/10 text-success border-success/20",
  },
  rejected: {
    label: "Rechazada",
    icon: XCircle,
    className: "bg-destructive/10 text-destructive border-destructive/20",
  },
  glosa: {
    label: "Glosa",
    icon: FileQuestion,
    className: "bg-warning/10 text-warning border-warning/20",
  },
};

export function StatusBadge({ status, type = "rpa" }: StatusBadgeProps) {
  const config = type === "rpa" 
    ? rpaConfig[status as RPAStatus] 
    : glosaConfig[status as GlosaStatus];

  if (!config) return null;

  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 font-medium transition-colors",
        config.className
      )}
      role="status"
      aria-label={`Estado: ${config.label}`}
      tabIndex={0}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" focusable="false" />
      <span>{config.label}</span>
    </Badge>
  );
}
