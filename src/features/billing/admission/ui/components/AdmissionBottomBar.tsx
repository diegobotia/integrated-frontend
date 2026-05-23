import { useState } from "react";
import { Button } from "@/components/ui";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui";
import { RotateCcw } from "lucide-react";

type AdmissionBottomBarProps = {
  activeStep: number;
  isNextDisabled: boolean;
  isPrevDisabled: boolean;
  isFinalStep: boolean;
  hideNext?: boolean;
  isSubmitting?: boolean;
  onPrev: () => void;
  onNext: () => void;
  onNewAdmission?: () => void;
};

export function AdmissionBottomBar({
  activeStep,
  isNextDisabled,
  isPrevDisabled,
  isFinalStep,
  hideNext = false,
  isSubmitting = false,
  onPrev,
  onNext,
  onNewAdmission,
}: AdmissionBottomBarProps) {
  const [showResetDialog, setShowResetDialog] = useState(false);

  const handleNewAdmissionClick = () => {
    if (isFinalStep) {
      setShowResetDialog(true);
    } else {
      onNewAdmission?.();
    }
  };

  return (
    <>
      <div className="flex w-full flex-col gap-2 border-t border-slate-200/80 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        {onNewAdmission && activeStep > 0 ? (
          <Button
            type="button"
            variant="ghost"
            onClick={handleNewAdmissionClick}
            className="h-9 w-full rounded-lg border border-primary px-3 text-sm text-primary hover:bg-primary hover:text-primary-foreground sm:w-auto"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Nueva admisión
          </Button>
        ) : null}
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-end">
          {activeStep > 0 && (
            <Button type="button" variant="outline" onClick={onPrev} disabled={isPrevDisabled} className="h-9 w-full rounded-lg px-4 text-sm sm:w-auto">
              Anterior
            </Button>
          )}
          {!hideNext && (
            <Button
              type="button"
              variant="default"
              onClick={onNext}
              disabled={isNextDisabled || isSubmitting}
              className="h-9 w-full rounded-lg px-4 text-sm sm:w-auto"
            >
              {isSubmitting
                ? "Guardando..."
                : isFinalStep
                  ? "Guardar y finalizar"
                  : "Siguiente"}
            </Button>
          )}
        </div>
      </div>

      <AlertDialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Nueva admisión</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro? Los datos actuales se perderán.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex justify-end gap-3">
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => onNewAdmission?.()}>
              Continuar
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
