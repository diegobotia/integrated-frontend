import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Badge,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from "@/components/ui";
import { DianResolution } from "@/shared/services/resolucionesService";
import { SedeOption } from "../../hooks/useNumerationRanges";
import { RefreshCw, CheckCircle2, Link, AlertTriangle } from "lucide-react";
import { useToast } from "@/shared/hooks/use-toast";

interface DianSyncDialogProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  resolutions: DianResolution[];
  sedes: SedeOption[];
  onAssociate: (
    res: DianResolution,
    sedeId: number,
    activo: boolean
  ) => Promise<void>;
  onRefresh: () => Promise<void>;
}

export function DianSyncDialog({
  isOpen,
  onClose,
  isLoading,
  resolutions,
  sedes,
  onAssociate,
  onRefresh,
}: DianSyncDialogProps) {
  const { toast } = useToast();
  const [associatingId, setAssociatingId] = useState<number | null>(null);
  
  // Local states for row inputs (keyed by resolution number)
  const [selectedSedes, setSelectedSedes] = useState<Record<number, string>>({});
  const [activeStates, setActiveStates] = useState<Record<number, boolean>>({});

  const handleSedeChange = (resNum: number, value: string) => {
    setSelectedSedes((prev) => ({ ...prev, [resNum]: value }));
  };

  const handleActiveChange = (resNum: number, value: boolean) => {
    setActiveStates((prev) => ({ ...prev, [resNum]: value }));
  };

  const handleRegister = async (res: DianResolution) => {
    const resNum = res.numResolucion;
    const sedeIdStr = selectedSedes[resNum];
    if (!sedeIdStr) {
      toast({
        title: "Selección requerida",
        description: "Debe seleccionar una sede para realizar la asociación.",
        variant: "destructive",
      });
      return;
    }

    const sedeId = Number(sedeIdStr);
    const active = activeStates[resNum] !== false; // defaults to true

    setAssociatingId(resNum);
    try {
      await onAssociate(res, sedeId, active);
      toast({
        title: "Resolución asociada",
        description: `La resolución Nº ${resNum} fue vinculada exitosamente.`,
      });
    } catch (err: unknown) {
      const error = err as Error;
      toast({
        title: "Error de asociación",
        description: error.message || "Ocurrió un error al registrar la resolución.",
        variant: "destructive",
      });
    } finally {
      setAssociatingId(null);
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("es-CO").format(num);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[90vw] max-w-[1200px] max-h-[85vh] flex flex-col p-6">
        <DialogHeader className="flex flex-row items-center justify-between gap-4 border-b border-border/40 pb-4">
          <div className="space-y-1">
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <RefreshCw className={`h-5 w-5 text-primary ${isLoading ? "animate-spin" : ""}`} />
              Sincronizar Resoluciones DIAN
            </DialogTitle>
            <DialogDescription>
              A continuación se listan las resoluciones de facturación reportadas por la DIAN.
            </DialogDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
            className="gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Sincronizar
          </Button>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <p className="text-sm text-muted-foreground">Consultando base de datos DIAN...</p>
            </div>
          ) : resolutions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center space-y-2">
              <AlertTriangle className="h-8 w-8 text-amber-500" />
              <p className="text-sm font-semibold text-foreground">No se encontraron resoluciones</p>
              <p className="text-xs text-muted-foreground max-w-sm">
                No existen resoluciones de facturación vigentes pendientes de sincronizar para el NIT de la IPS.
              </p>
            </div>
          ) : (
            <div className="border border-border/60 rounded-lg overflow-hidden">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-muted/50 text-left border-b border-border/60">
                    <th className="p-3 font-semibold text-xs text-muted-foreground">Resolución / Prefijo</th>
                    <th className="p-3 font-semibold text-xs text-muted-foreground">Rango Autorizado</th>
                    <th className="p-3 font-semibold text-xs text-muted-foreground">Vigencia</th>
                    <th className="p-3 font-semibold text-xs text-muted-foreground">Sede / Estado</th>
                    <th className="p-3 font-semibold text-xs text-right text-muted-foreground">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {resolutions.map((res) => {
                    const isRegistered = res.registrada;
                    const resNum = res.numResolucion;
                    const associatedSede = sedes.find((s) => s.id === res.idSedeAsociada);
                    
                    const isSaving = associatingId === resNum;
                    const selectedSede = selectedSedes[resNum] ?? "";
                    const isActive = activeStates[resNum] !== false;

                    return (
                      <tr key={resNum} className="border-b border-border/40 hover:bg-muted/20">
                        {/* Resolution & Prefix */}
                        <td className="p-3 align-middle font-medium">
                          <div className="flex flex-col">
                            <span className="font-semibold text-foreground">{resNum}</span>
                            <div className="flex mt-1">
                              <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-xs font-semibold py-0">
                                {res.prefijo}
                              </Badge>
                            </div>
                          </div>
                        </td>

                        {/* Authorized Range */}
                        <td className="p-3 align-middle text-foreground/80">
                          <span>
                            {formatNumber(res.rangoDesde)} - {formatNumber(res.rangoHasta)}
                          </span>
                        </td>

                        {/* Validity Dates */}
                        <td className="p-3 align-middle text-muted-foreground text-xs">
                          <div className="flex flex-col">
                            <span>Desde: {res.fechaDesde}</span>
                            <span>Hasta: {res.fechaHasta}</span>
                          </div>
                        </td>

                        {/* Sede & Active Input */}
                        <td className="p-3 align-middle">
                          {isRegistered ? (
                            <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold bg-emerald-50 border border-emerald-100 rounded px-2.5 py-1 w-fit">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Registrada en {associatedSede?.nombre ?? `Sede ${res.idSedeAsociada}`}</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-3">
                              <Select
                                value={selectedSede}
                                onValueChange={(val) => handleSedeChange(resNum, val)}
                              >
                                <SelectTrigger className="w-[260px] h-8 text-xs">
                                  <SelectValue placeholder="Seleccione Sede" />
                                </SelectTrigger>
                                <SelectContent>
                                  {sedes.map((s) => (
                                    <SelectItem key={s.id} value={String(s.id)}>
                                      {s.nombre} ({s.direccion.barrio})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>

                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-muted-foreground font-semibold uppercase">Activo</span>
                                <Switch
                                  checked={isActive}
                                  onCheckedChange={(val) => handleActiveChange(resNum, val)}
                                  className="scale-75"
                                />
                              </div>
                            </div>
                          )}
                        </td>

                        {/* Action Buttons */}
                        <td className="p-3 align-middle text-right">
                          {isRegistered ? (
                            <Badge variant="outline" className="text-muted-foreground bg-muted border-border/40 font-normal">
                              Completado
                            </Badge>
                          ) : (
                            <Button
                              size="sm"
                              disabled={isSaving || !selectedSede}
                              onClick={() => handleRegister(res)}
                              className="h-8 gap-1"
                            >
                              <Link className="h-3.5 w-3.5" />
                              {isSaving ? "Vinculando..." : "Vincular"}
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
