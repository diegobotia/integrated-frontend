import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Badge,
  Switch,
  Button,
  Progress,
} from "@/components/ui";
import { LocalResolution } from "@/shared/services/resolucionesService";
import { SedeOption } from "../../hooks/useNumerationRanges";
import { Building2, Calendar, Link2 } from "lucide-react";

interface NumerationRangesTableProps {
  ranges: LocalResolution[];
  sedes: SedeOption[];
  onToggleActive: (numResolucion: number) => void;
  onOpenAssociateDialog: (range: LocalResolution) => void;
}

export function NumerationRangesTable({
  ranges,
  sedes,
  onToggleActive,
  onOpenAssociateDialog,
}: NumerationRangesTableProps) {
  // Helper to format large numbers for display
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("es-CO").format(num);
  };

  // Helper to format dates
  const formatDate = (dateStr: string) => {
    const options: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateStr + "T00:00:00").toLocaleDateString("es-CO", options);
  };

  return (
    <div className="rounded-md border border-border/60 bg-card overflow-x-auto">
      <Table className="min-w-[1000px] w-full">
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead className="font-semibold">Resolución / Prefijo</TableHead>
            <TableHead className="font-semibold">Sede Asociada</TableHead>
            <TableHead className="font-semibold">Rango Autorizado</TableHead>
            <TableHead className="font-semibold w-[220px]">Progreso / Consumo</TableHead>
            <TableHead className="font-semibold">Vigencia</TableHead>
            <TableHead className="font-semibold text-center w-[100px]">Estado</TableHead>
            <TableHead className="font-semibold text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ranges.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                No hay resoluciones registradas localmente. Sincronice con la DIAN para buscar y asociar nuevas resoluciones.
              </TableCell>
            </TableRow>
          ) : (
            ranges.map((range) => {
              const associatedSede = sedes.find((s) => s.id === range.idSede);
              const progressPercent = Math.min(
                100,
                Math.round((range.documentosEmitidos / range.foliosTotales) * 100)
              );

              return (
                <TableRow key={range.numResolucion} className="hover:bg-muted/30">
                  {/* Resolution & Prefix */}
                  <TableCell className="font-medium align-middle">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-semibold text-foreground">
                        {range.numResolucion}
                      </span>
                      <div className="flex">
                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-xs font-semibold py-0">
                          {range.prefijo}
                        </Badge>
                      </div>
                    </div>
                  </TableCell>

                  {/* Sede (Branch) */}
                  <TableCell className="align-middle">
                    {associatedSede ? (
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                        <Building2 className="h-4 w-4 text-emerald-500" />
                        <div className="flex flex-col">
                          <span>{associatedSede.nombre}</span>
                          <span className="text-xs text-muted-foreground font-normal">
                            {associatedSede.direccion.barrio}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <Badge variant="outline" className="bg-muted text-muted-foreground border border-dashed border-muted-foreground/30 font-medium px-2 py-0.5">
                        Sin Asignar
                      </Badge>
                    )}
                  </TableCell>

                  {/* Range Authorized */}
                  <TableCell className="align-middle text-sm text-foreground/80">
                    <div className="flex flex-col">
                      <span className="font-semibold text-xs text-muted-foreground">RANGO</span>
                      <span>
                        {formatNumber(range.rangoDesde)} - {formatNumber(range.rangoHasta)}
                      </span>
                    </div>
                  </TableCell>

                  {/* Consumption Progress */}
                  <TableCell className="align-middle">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs font-semibold text-muted-foreground">
                        <span>
                          {formatNumber(range.documentosEmitidos)} / {formatNumber(range.foliosTotales)} FEV
                        </span>
                        <span className={progressPercent > 90 ? "text-destructive font-bold" : ""}>
                          {progressPercent}%
                        </span>
                      </div>
                      <Progress
                        value={progressPercent}
                        className={`h-2 ${
                          progressPercent > 90
                            ? "[&>div]:bg-destructive bg-destructive/10"
                            : progressPercent > 75
                            ? "[&>div]:bg-amber-500 bg-amber-500/10"
                            : "[&>div]:bg-primary bg-primary/10"
                        }`}
                      />
                      <span className="text-[10px] text-muted-foreground/85 font-semibold">
                        Siguiente factura: #{range.siguienteNumero}
                      </span>
                    </div>
                  </TableCell>

                  {/* Validity Period */}
                  <TableCell className="align-middle text-sm text-foreground/80">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5 text-muted-foreground/70" />
                      <div className="flex flex-col">
                        <span>{formatDate(range.fechaDesde)}</span>
                        <span>{formatDate(range.fechaHasta)}</span>
                      </div>
                    </div>
                  </TableCell>

                  {/* Active Toggle Switch */}
                  <TableCell className="align-middle text-center">
                    <Switch
                      checked={range.activo}
                      onCheckedChange={() => onToggleActive(range.numResolucion)}
                    />
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="align-middle text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onOpenAssociateDialog(range)}
                      className="gap-1.5"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      Cambiar Sede
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
