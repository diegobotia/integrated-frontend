"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@/components/ui";
import { SedeOption } from "../../hooks/useNumerationRanges";
import { Building2 } from "lucide-react";

interface AssociateSedeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAssociate: (sedeId: number | null) => void;
  sedes: SedeOption[];
  currentSedeId: number | null;
  resolutionNumber: string;
  prefix: string;
}

export function AssociateSedeDialog({
  isOpen,
  onClose,
  onAssociate,
  sedes,
  currentSedeId,
  resolutionNumber,
  prefix,
}: AssociateSedeDialogProps) {
  const [selectedSede, setSelectedSede] = useState<string>("");

  // Update selected Sede when currentSedeId changes or dialog opens
  useEffect(() => {
    if (isOpen) {
      setSelectedSede(currentSedeId ? String(currentSedeId) : "unassigned");
    }
  }, [isOpen, currentSedeId]);

  const handleSave = () => {
    if (selectedSede === "unassigned") {
      onAssociate(null);
    } else {
      onAssociate(Number(selectedSede));
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Building2 className="h-5 w-5 text-primary" />
            Asociar Sede a Resolución
          </DialogTitle>
          <DialogDescription>
            Selecciona la sede a la cual deseas asignar el rango de numeración. La facturación electrónica con el prefijo <strong>{prefix}</strong> se emitirá desde esta sede.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="flex flex-col gap-2">
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
              Resolución DIAN
            </span>
            <span className="text-sm font-medium text-foreground bg-muted p-2 rounded border">
              Nº {resolutionNumber} ({prefix})
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="sede-select" className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
              Sede Destino
            </Label>
            <Select value={selectedSede} onValueChange={setSelectedSede}>
              <SelectTrigger id="sede-select" className="w-full">
                <SelectValue placeholder="Seleccione una sede" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned" className="text-destructive font-medium">
                  -- Sin Asignar (Desvincular) --
                </SelectItem>
                {sedes.map((sede) => (
                  <SelectItem key={sede.id} value={String(sede.id)}>
                    {sede.nombre} ({sede.direccion.barrio})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>
            Confirmar Asociación
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
