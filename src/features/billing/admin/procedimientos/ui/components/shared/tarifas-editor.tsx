"use client";

import { useState } from "react";
import {
  Button,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui";
import { Trash2, Plus } from "lucide-react";
import { useOptions } from "@/shared/hooks/useOptions";
interface TarifasEditorProps {
  tarifas: any[];
  onAddTarifa: (tarifa: any) => void;
  onUpdateTarifa?: (index: number, updated: Partial<any>) => void;
  onRemoveTarifa: (index: number) => void;
  hasTarifaForEntidad: (entidadId: string) => boolean;
}

export function TarifasEditor({
  tarifas,
  onAddTarifa,
  onUpdateTarifa: _onUpdateTarifa,
  onRemoveTarifa,
}: TarifasEditorProps) {
  const { entidades, loadingEntidades } = useOptions();
  const [selectedEntidad, setSelectedEntidad] = useState<string>("");
  const [precio, setPrecio] = useState<string>("");
  const [nota, setNota] = useState<string>("");

  const handleAddTarifa = () => {
    if (!selectedEntidad || !precio) return;

    const entidad = entidades.find((e) => e.id === selectedEntidad);
    if (!entidad) return;

    onAddTarifa({
      entidadId: selectedEntidad,
      descEntidad: entidad.razon_social,
      precio: parseFloat(precio),
      nota: nota || undefined,
    });

    setSelectedEntidad("");
    setPrecio("");
    setNota("");
  };

  return (
    <div className="w-full flex-1">
      <div className="border-none bg-transparent">
        <div className="flex flex-col gap-2">
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="font-semibold text-slate-900">
                    Entidad
                  </TableHead>
                  <TableHead className="text-right font-semibold text-slate-900">
                    Precio
                  </TableHead>
                  <TableHead className="font-semibold text-slate-900">
                    Nota
                  </TableHead>
                  <TableHead className="text-center font-semibold text-slate-900">
                    Acción
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {tarifas.map((tarifa, index) => (
                  <TableRow key={index} className="hover:bg-slate-50">
                    <TableCell className="font-medium text-slate-900">
                      {(tarifa as any).entidadNombre || tarifa.descEntidad}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-slate-900">
                      $
                      {tarifa.precio.toLocaleString("es-CO", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {tarifa.nota || "-"}
                    </TableCell>
                    <TableCell className="text-center">
                      <button
                        onClick={() => onRemoveTarifa(index)}
                        className="text-red-600 hover:bg-red-100 p-2 rounded-md hover:text-red-800 transition-colors"
                        type="button"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}

                {/* Add row: inputs inline as the last table row */}
                <TableRow className="bg-slate-50">
                  <TableCell className="w-1/3">
                    <Select value={selectedEntidad} onValueChange={setSelectedEntidad} disabled={loadingEntidades}>
                      <SelectTrigger className="h-9 min-w-96 rounded-md px-3 py-1 text-sm border-slate-200 placeholder:text-slate-400">
                        <SelectValue placeholder={loadingEntidades ? "Cargando entidades..." : "Seleccionar entidad"} />
                      </SelectTrigger>
                      <SelectContent>
                        {entidades.map((e) => (
                          <SelectItem key={e.id} value={e.id}>
                            {e.razon_social}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>

                  <TableCell className="text-right w-1/3">
                    <Input
                      id="precio-add"
                      type="number"
                      placeholder="0.00"
                      value={precio}
                      onChange={(e) => setPrecio(e.target.value)}
                      step="0.01"
                      min="0"
                      className="border-slate-200 placeholder:text-slate-400"
                    />
                  </TableCell>

                  <TableCell className="w-1/3">
                    <Input
                      id="nota-add"
                      type="text"
                      placeholder="Ej: Válido hasta diciembre"
                      value={nota}
                      onChange={(e) => setNota(e.target.value)}
                      className="border-slate-200 placeholder:text-slate-400"
                    />
                  </TableCell>

                  <TableCell className="text-center">
                    <Button
                      type="button"
                      onClick={handleAddTarifa}
                      disabled={!selectedEntidad || !precio}
                      className="h-9 w-9"
                      size="icon"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
