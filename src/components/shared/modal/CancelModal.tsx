import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Ban, AlertTriangle } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { DrawerInfoBox } from "@/components/shared/drawer/DrawerInfoBox";
import * as React from "react";

interface CancelModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  motivo: string;
  setMotivo: (motivo: string) => void;
  motivoMax?: number;
  title?: string;
  info?: {
    id?: string;
    patientName?: string;
    amount?: React.ReactNode;
  };
  onConfirm: () => void;
}

export function CancelModal({
  open,
  onOpenChange,
  motivo,
  setMotivo,
  motivoMax = 300,
  title = "Cancelar ante la DIAN",
  info,
  onConfirm,
}: CancelModalProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md max-h-[calc(100dvh-2rem)] gap-0 p-0 overflow-y-auto">
        {/* Icon + title */}
        <div className="flex items-start gap-4 p-5 pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 border border-destructive/20">
            <AlertTriangle className="h-5 w-5 text-destructive" />
          </div>
          <div className="flex-1">
            <AlertDialogTitle className="text-sm font-semibold text-foreground">{title}</AlertDialogTitle>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Solicitud de anulación irreversible. No puede deshacerse una vez confirmada.
            </p>
          </div>
        </div>
        {/* Info box */}
        {info && (info.id || info.patientName || info.amount) && (
          <div className="mx-5 mb-4">
            <DrawerInfoBox
              id={info.id}
              patientName={info.patientName}
              amount={<span className="text-destructive/80">{info.amount}</span>}
              className="border-destructive/20 bg-destructive/5 divide-y divide-destructive/10"
            />
          </div>
        )}
        {/* Motivo with char counter */}
        <div className="px-5 pb-5">
          <label className="block text-xs font-semibold text-foreground mb-1.5">
            Motivo de cancelación <span className="text-destructive">*</span>
          </label>
          <div className="relative">
            <Textarea
              placeholder="Describa detalladamente el motivo de la anulación..."
              value={motivo}
              onChange={(e) => setMotivo(e.target.value.slice(0, motivoMax))}
              className="text-xs resize-none h-24 pb-7"
            />
            <span
              className={cn(
                "absolute bottom-2 right-3 text-[0.625rem] tabular-nums pointer-events-none",
                motivo.length >= motivoMax
                  ? "text-destructive font-semibold"
                  : motivo.length > motivoMax * 0.85
                  ? "text-amber-500"
                  : "text-muted-foreground/50",
              )}
            >
              {motivo.length}/{motivoMax}
            </span>
          </div>
        </div>
        <AlertDialogFooter className="px-5 pb-5 pt-3.5 gap-2 sm:gap-2 border-t border-border/40 bg-muted/10">
          <AlertDialogCancel className="flex-1" onClick={() => setMotivo("")}>No cancelar</AlertDialogCancel>
          <AlertDialogAction
            className="flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground gap-2"
            disabled={!motivo.trim()}
            onClick={onConfirm}
          >
            <Ban className="h-3.5 w-3.5" />
            Confirmar anulación
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
