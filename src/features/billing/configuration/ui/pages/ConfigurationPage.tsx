"use client";

import { useState } from "react";
import { useNumerationRanges } from "../../hooks/useNumerationRanges";
import { NumerationRangesTable } from "../components/NumerationRangesTable";
import { AssociateSedeDialog } from "../components/AssociateSedeDialog";
import { DianSyncDialog } from "../components/DianSyncDialog";
import { Button } from "@/components/ui";
import { RefreshCw, Info } from "lucide-react";
import { useToast } from "@/shared/hooks/use-toast";
import { DianResolution, LocalResolution } from "@/shared/services/resolucionesService";

export function ConfigurationPage() {
  const { toast } = useToast();
  const {
    localRanges,
    dianRanges,
    sedes,
    localLoading,
    dianLoading,
    associateResolution,
    updateResolution,
    fetchDianResolutions,
  } = useNumerationRanges();

  // State for DIAN Sync Dialog
  const [isDianOpen, setIsDianOpen] = useState(false);

  // State for Sede association dialog (edit mapping)
  const [isAssociateOpen, setIsAssociateOpen] = useState(false);
  const [selectedRange, setSelectedRange] = useState<LocalResolution | null>(null);

  const handleOpenAssociate = (range: LocalResolution) => {
    setSelectedRange(range);
    setIsAssociateOpen(true);
  };

  const handleConfirmAssociate = async (sedeId: number | null) => {
    if (!selectedRange) return;
    
    if (sedeId === null) {
      toast({
        title: "Sede requerida",
        description: "Una resolución activa local debe estar asociada a una sede válida.",
        variant: "destructive",
      });
      return;
    }

    try {
      await updateResolution(selectedRange.numResolucion, {
        idSede: sedeId,
        activo: selectedRange.activo,
      });
      toast({
        title: "Asociación actualizada",
        description: `La resolución Nº ${selectedRange.numResolucion} fue asociada a la sede seleccionada.`,
      });
    } catch (err: unknown) {
      const error = err as Error;
      toast({
        title: "Error de actualización",
        description: error.message || "Ocurrió un error al actualizar la sede de la resolución.",
        variant: "destructive",
      });
    }
  };

  const handleToggleActive = async (numResolucion: number) => {
    const range = localRanges.find((r) => r.numResolucion === numResolucion);
    if (!range) return;

    try {
      await updateResolution(numResolucion, {
        idSede: range.idSede,
        activo: !range.activo,
      });
      toast({
        title: !range.activo ? "Resolución activada" : "Resolución desactivada",
        description: `El rango de numeración ahora se encuentra ${!range.activo ? "activo" : "inactivo"}.`,
      });
    } catch (err: unknown) {
      const error = err as Error;
      toast({
        title: "Error al cambiar estado",
        description: error.message || "No se pudo actualizar el estado de la resolución.",
        variant: "destructive",
      });
    }
  };

  const handleSyncDianClick = async () => {
    try {
      await fetchDianResolutions();
      setIsDianOpen(true);
    } catch (err: unknown) {
      const error = err as Error;
      toast({
        title: "Error de sincronización",
        description: error.message || "No se pudieron obtener las resoluciones desde la DIAN.",
        variant: "destructive",
      });
    }
  };

  const handleAssociateDian = async (
    res: DianResolution,
    sedeId: number,
    activo: boolean
  ) => {
    await associateResolution({
      numResolucion: res.numResolucion,
      prefijo: res.prefijo,
      fechaDesde: res.fechaDesde,
      fechaHasta: res.fechaHasta,
      rangoDesde: res.rangoDesde,
      rangoHasta: res.rangoHasta,
      idSede: sedeId,
      activo: activo,
    });
  };

  return (
    <div className="flex-1 p-6 space-y-6 w-full max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between border-b border-border/40 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Rangos de Numeración
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Gestión y asociación de resoluciones de facturación electrónica de la DIAN a sedes.
          </p>
        </div>

        {/* Sync Button with DIAN */}
        <Button
          onClick={handleSyncDianClick}
          disabled={dianLoading}
          variant="outline"
          className="self-start md:self-center gap-2 border-primary/20 hover:bg-primary/5 hover:text-primary transition-all shadow-sm"
        >
          <RefreshCw className={`h-4 w-4 ${dianLoading ? "animate-spin text-primary" : ""}`} />
          {dianLoading ? "Sincronizando..." : "Sincronizar DIAN"}
        </Button>
      </div>

      {/* Full-width content container */}
      <div className="bg-card/50 border border-border/40 rounded-xl shadow-sm p-6 space-y-6 backdrop-blur">
        {localLoading && localRanges.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground">Cargando resoluciones registradas...</p>
          </div>
        ) : (
          <NumerationRangesTable
            ranges={localRanges}
            sedes={sedes}
            onToggleActive={handleToggleActive}
            onOpenAssociateDialog={handleOpenAssociate}
          />
        )}

        {/* Bottom Note */}
        <div className="flex gap-2.5 bg-muted/40 border border-border/60 rounded-lg p-4 text-xs text-muted-foreground">
          <Info className="h-4.5 w-4.5 text-muted-foreground shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-foreground">Nota de resolución no visualizada:</span>
            <p className="leading-relaxed">
              Si una resolución de facturación o rango de numeración autorizado no se refleja en este listado, 
              confirme que el rango correspondiente haya sido debidamente asociado en el portal de la DIAN.
            </p>
          </div>
        </div>
      </div>

      {/* Sede Association Dialog (Local Updates) */}
      <AssociateSedeDialog
        isOpen={isAssociateOpen}
        onClose={() => setIsAssociateOpen(false)}
        onAssociate={handleConfirmAssociate}
        sedes={sedes}
        currentSedeId={selectedRange?.idSede ?? null}
        resolutionNumber={selectedRange ? String(selectedRange.numResolucion) : ""}
        prefix={selectedRange?.prefijo ?? ""}
      />

      {/* Dian Sync Dialog */}
      <DianSyncDialog
        isOpen={isDianOpen}
        onClose={() => setIsDianOpen(false)}
        isLoading={dianLoading}
        resolutions={dianRanges}
        sedes={sedes}
        onAssociate={handleAssociateDian}
        onRefresh={async () => {
          await fetchDianResolutions();
        }}
      />
    </div>
  );
}
