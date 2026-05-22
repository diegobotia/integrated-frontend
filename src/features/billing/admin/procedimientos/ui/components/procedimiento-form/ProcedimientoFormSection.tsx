"use client";

import {
  Input,
  Label,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@/components/ui";
import { CupsComboboxSection } from "@/features/billing/admin/shared/components/cups-combobox/CupsCombobox.section";
import { TarifasEditor } from "@/features/billing/admin/procedimientos/ui/components/shared/tarifas-editor";
import { useClasificacionNormativaLogic } from "../../../hooks/step/clasificacion-normativa/useClasificacionNormativaLogic";
import { useDetallesProcedimientoLogic } from "../../../hooks/step/detalles-procedimiento/useDetallesProcedimientoLogic";
import { useTarifasPorEntidadLogic } from "../../../hooks/step/tarifas-por-entidad/useTarifasPorEntidadLogic";

interface ProcedimientoFormSectionProps {
  highlightCupsError?: boolean;
  highlightServicioError?: boolean;
  highlightCodigoInternoError?: boolean;
  highlightNombreInternoError?: boolean;
  className?: string;
}

export function ProcedimientoFormSection({
  highlightCupsError,
  highlightServicioError,
  highlightCodigoInternoError,
  highlightNombreInternoError,
  className,
}: ProcedimientoFormSectionProps) {
  const clasificacion = useClasificacionNormativaLogic();
  const detalles = useDetallesProcedimientoLogic();
  const tarifas = useTarifasPorEntidadLogic();

  const containerClassName = className
    ? `flex w-full gap-3 ${className}`
    : "flex w-full gap-3";

  return (
    <div className={containerClassName}>
      <div className="h-full min-h-0 w-1/3 shrink-0 overflow-hidden">
        <div className="w-full h-full pr-2 border-r border-slate-200 flex min-h-0 flex-col gap-3">
          <div className="min-h-0 flex-1">
            <div
              className={`h-full min-h-0 rounded-md ${
                highlightCupsError
                  ? "border border-yellow-400 bg-yellow-50/70 p-2"
                  : ""
              }`}
            >
              <CupsComboboxSection
                searchTerm={clasificacion.searchTerm}
                onSearchTermChange={clasificacion.setSearchTerm}
                results={clasificacion.results}
                isLoading={clasificacion.isLoading}
                selectedCups={clasificacion.cupsSeleccionado}
                onSelectCups={clasificacion.selectCups}
                onClear={clasificacion.clearCups}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-full min-h-0 flex-1 flex-col gap-3">
        <div className="flex h-fit gap-3">
          <div className="flex min-h-0 w-1/3 h-fit flex-col gap-3">
            <div>
              <Label
                htmlFor="servicio"
                className="text-sm font-semibold text-slate-700"
              >
                Servicio habilitado
              </Label>
              {clasificacion.cupsSeleccionado ? (
                <div>
                  <div>
                    <Select
                      value={clasificacion.selectedServicio || ""}
                      onValueChange={clasificacion.selectServicio}
                    >
                      <SelectTrigger
                        className={`h-10 w-full rounded-md p-3 text-base focus:outline-none focus:ring-0 focus:ring-primary ${
                          highlightServicioError
                            ? "border-yellow-400 bg-yellow-50"
                            : "border-slate-200 placeholder:text-slate-400"
                        }`}
                      >
                        <SelectValue
                          placeholder={
                            clasificacion.isServiciosLoading
                              ? "Cargando servicios..."
                              : "Seleccionar un servicio habilitado"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent className="max-h-[220px]">
                        {clasificacion.servicios.map((servicio) => (
                          <SelectItem
                            key={servicio.codigo}
                            value={String(servicio.codigo)}
                          >
                            {servicio.descripcion ?? servicio.codigo}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ) : (
                <div className={`h-10 cursor-default flex justify-start items-center rounded-md border border-slate-200 bg-white p-3 text-sm text-slate-500 ${
                          highlightServicioError
                            ? "border-yellow-400 bg-yellow-50"
                            : "border-slate-200 placeholder:text-slate-400 text-slate-500/70"
                        }`}>
                  Selecciona primero un CUPS.
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-700">
                ¿Este procedimiento puede agendarse en varias sesiones?
              </Label>
              <RadioGroup
                value={detalles.tieneSesiones ? "si" : "no"}
                onValueChange={(value) =>
                  detalles.setTieneSesiones(value === "si")
                }
                className="flex items-center gap-4"
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem id="tiene-sesiones-si" value="si" />
                  <Label
                    htmlFor="tiene-sesiones-si"
                    className="text-sm font-normal text-slate-600 cursor-pointer select-none"
                  >
                    Si
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem id="tiene-sesiones-no" value="no" />
                  <Label
                    htmlFor="tiene-sesiones-no"
                    className="text-sm font-normal text-slate-600 cursor-pointer select-none"
                  >
                    No
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </div>

          <div className="flex min-h-0 w-1/3 h-full justify-between flex-col gap-3">
            <div>
              <Label
                htmlFor="codigo"
                className="text-sm font-semibold text-slate-700"
              >
                Código Interno
              </Label>
              <Input
                id="codigo"
                type="text"
                placeholder="Código para identificación interna"
                value={detalles.codigoInterno}
                onChange={(e) => detalles.setCodigoInterno(e.target.value)}
                className={`text-sm ${
                  highlightCodigoInternoError
                    ? "border-yellow-400 bg-yellow-50"
                    : "border-slate-200 placeholder:text-slate-400"
                }`}
              />
            </div>

            <div>
              <Label
                htmlFor="nombre"
                className="text-sm font-semibold text-slate-700"
              >
                Nombre Interno
              </Label>
              <Input
                id="nombre"
                type="text"
                placeholder="Nombre para identificación interna"
                value={detalles.nombreInterno}
                onChange={(e) => detalles.setNombreInterno(e.target.value)}
                className={`text-sm ${
                  highlightNombreInternoError
                    ? "border-yellow-400 bg-yellow-50"
                    : "border-slate-200 placeholder:text-slate-400"
                }`}
              />
            </div>
          </div>

          <div className="flex w-1/3 h-full flex-col gap-3">
            <div className="flex h-full flex-col">
              <Label
                htmlFor="detalles"
                className="text-sm font-semibold text-slate-700"
              >
                Descripción
              </Label>
              <Textarea
                id="detalles"
                placeholder="Describe en detalle qué incluye este procedimiento..."
                value={detalles.detalles}
                onChange={(e) => detalles.setDetalles(e.target.value)}
                className="min-h-0 flex-1 h-full w-full resize-none text-sm border-slate-200 placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        <div className="flex min-h-0 flex-[2] flex-col gap-2">
          <div>
            <p className="text-md uppercase font-semibold text-slate-900/50">
              Tarifas por Entidad
            </p>
          </div>

          <div className="overflow-auto flex-1">
            <TarifasEditor
              tarifas={tarifas.tarifas}
              onAddTarifa={tarifas.addTarifa}
              onUpdateTarifa={tarifas.updateTarifa}
              onRemoveTarifa={tarifas.removeTarifa}
              hasTarifaForEntidad={tarifas.hasTarifaForEntidad}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
