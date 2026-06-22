"use client";

import { Search } from "lucide-react";
import { Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui";
import { getEntidadLabel } from "@/shared/lib/utils/entidad";
import type { EntidadOption, ServicioHabilitado } from "@/features/billing/admin/shared/types/procedimientos.types";

type ProcedimientosFiltersProps = {
  search: string;
  servicio: string;
  entidad: string;
  onSearchChange: (value: string) => void;
  onServicioChange: (value: string) => void;
  onEntidadChange: (value: string) => void;
  servicios: ServicioHabilitado[];
  entidades: EntidadOption[];
};

export function ProcedimientosFilters({
  search,
  servicio,
  entidad,
  onSearchChange,
  onServicioChange,
  onEntidadChange,
  servicios,
  entidades,
}: ProcedimientosFiltersProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-end lg:justify-between">
      <div className="grid flex-1 gap-3 lg:grid-cols-[1.3fr_1fr_1fr]">
        <div className="space-y-1.5">
          <Label htmlFor="procedimiento-search">Búsqueda</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="procedimiento-search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Nombre o código..."
              className="pl-9 border border-slate-200 rounded-md"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Servicio Habilitado</Label>
          <Select value={servicio} onValueChange={onServicioChange}>
            <SelectTrigger className="border border-slate-200 rounded-md">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">Todos</SelectItem>
              {servicios.map((option) => (
                <SelectItem key={option.codigo} value={option.codigo}>
                  {option.descripcion ?? option.codigo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Entidad</Label>
          <Select value={entidad} onValueChange={onEntidadChange}>
            <SelectTrigger className="border border-slate-200 rounded-md">
              <SelectValue placeholder="Todas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">Todas</SelectItem>
              {entidades.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {getEntidadLabel(option)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
