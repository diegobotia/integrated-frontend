"use client";

import { useId, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { admissionService } from "@/shared/services/admissionService";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { FilePickerCard } from "../../FilePickerCard";
import { cn, formatCOP } from "@/shared/lib/utils";
import { commandIncludesFilter } from "@/shared/lib/utils/search";
import {
  FormularioPacienteRequisitosMedicosData,
  FormularioRecaudoData,
} from "@/features/billing/admission/types/form.types";
import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";

type RecaudoSectionProps = {
  data: FormularioRecaudoData;
  pagoData: FormularioPacienteRequisitosMedicosData;
  onChange: <K extends keyof FormularioRecaudoData>(
    field: K,
    value: FormularioRecaudoData[K],
  ) => void;
  onPagoChange: <K extends keyof FormularioPacienteRequisitosMedicosData>(
    field: K,
    value: FormularioPacienteRequisitosMedicosData[K],
  ) => void;
  constants: {
    bancos: { id: string; nombre: string }[];
    mediosPago: { cod: number; medio: string }[];
  };
  showMetodoPagoError: boolean;
  showBancoNombreError: boolean;
  showCodigoTransferenciaError: boolean;
  showTieneComprobanteError: boolean;
};

export function RecaudoSection({
  data,
  pagoData,
  onChange,
  onPagoChange,
  constants,
  showMetodoPagoError,
  showBancoNombreError,
  showCodigoTransferenciaError,
  showTieneComprobanteError,
}: RecaudoSectionProps) {
  const [bankPickerOpen, setBankPickerOpen] = useState(false);
  const bankListId = useId();
  const valorUnitario = pagoData?.valorUnitarioProcedimiento ?? 0;
  const valorCopago = pagoData?.valorCopago;
  const esParticular = Boolean(pagoData?.esParticular);
  const tieneCopago = Boolean(pagoData?.tipoRecaudo && pagoData?.tipoRecaudo !== "05");
  const sesiones = 1;

  const montoCobro = valorUnitario * sesiones;
  const montoRecaudo = valorCopago;
  const montoMostrar = esParticular ? montoCobro : montoRecaudo;
  const esMontoEditable = !esParticular && tieneCopago;
  const tituloMonto = esParticular ? "Cobro" : "Recaudo";

  const esTransferencia = data.metodoPago !== "" && data.metodoPago !== "10";

  const bancosOptions = constants.bancos;

  const mediosPagoOptions = constants.mediosPago;

  const uploadedFiles = useAdmissionStore((s) => s.uploadedFiles);
  const setUploadedFile = useAdmissionStore((s) => s.setUploadedFile);
  const comprobanteFile = data.comprobanteArchivoId ? uploadedFiles[data.comprobanteArchivoId] || null : null;

  return (
    <Card
      className={
        "flex h-full w-full bg-transparent border-none min-h-0 flex-col overflow-hidden gap-3"
      }
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-[1rem] font-semibold text-slate-950">
              Módulo de {tituloMonto.toLowerCase()} y comprobantes
            </CardTitle>
            <CardDescription className="text-[0.76rem] text-slate-500">
              {esParticular
                ? "Cobro realizado en el momento."
                : "Cierre financiero visible para toda la admisión."}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="w-full">
            <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
              Monto
            </Label>
            <Input
              type={esMontoEditable ? "number" : "text"}
              inputMode={esMontoEditable ? "numeric" : undefined}
              min={esMontoEditable ? 1 : undefined}
              value={
                esMontoEditable
                  ? montoMostrar
                    ? String(montoMostrar)
                    : ""
                  : montoMostrar
                    ? formatCOP(montoMostrar)
                    : ""
              }
              onChange={
                esMontoEditable
                  ? (e) =>
                      onPagoChange("valorCopago", Number(e.target.value || 0))
                  : undefined
              }
              placeholder={esMontoEditable ? "Ingresa el valor del recaudo" : ""}
              disabled={!esMontoEditable}
              readOnly={!esMontoEditable}
              className={`h-10 rounded-lg placeholder:text-slate-400 text-sm border-slate-200 ${
                esMontoEditable
                  ? "bg-white"
                  : "bg-slate-100 disabled:cursor-not-allowed disabled:opacity-90"
              }`}
            />
          </div>
          <div className="w-full">
            <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
              Método de pago
            </Label>
            <Select
              value={data.metodoPago}
              onValueChange={(value) =>
                onChange("metodoPago", value)
              }
            >
              <SelectTrigger
                className={`h-10 w-full justify-between rounded-lg bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50 hover:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 ${showMetodoPagoError ? "border-yellow-500 border bg-yellow-50/30" : "border-slate-200"}`}
              >
                <SelectValue placeholder="Seleccionar" />
              </SelectTrigger>
              <SelectContent>
                {mediosPagoOptions.map((mp) => (
                  <SelectItem key={mp.cod} value={String(mp.cod)}>
                    {mp.medio}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {esTransferencia ? (
          <>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Banco
                </Label>
                <Popover open={bankPickerOpen} onOpenChange={setBankPickerOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      role="combobox"
                      aria-expanded={bankPickerOpen}
                      aria-controls={bankListId}
                      className={`h-10 w-full justify-between rounded-lg bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50 hover:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 ${showBancoNombreError ? "border-yellow-500 border bg-yellow-50/30" : "border-slate-200"}`}
                    >
                      <span
                        className={cn(
                          "truncate",
                          !data.bancoNombre && "text-slate-400",
                        )}
                      >
                        {data.descBancoNombre || "Seleccionar banco"}
                      </span>
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-slate-500" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[var(--radix-popover-trigger-width)] p-0"
                    align="start"
                  >
                    <Command
                      filter={(value, search) =>
                        commandIncludesFilter(value, search) ? 1 : 0
                      }
                    >
                      <CommandInput placeholder="Buscar o pegar banco..." />
                      <CommandList id={bankListId}>
                        <CommandEmpty>Banco no encontrado.</CommandEmpty>
                        <CommandGroup>
                          {bancosOptions.map(
                            (banco) => (
                              <CommandItem
                                key={banco.id}
                                value={banco.nombre}
                                onSelect={() => {
                                  onChange("bancoNombre", banco.id);
                                  onChange(
                                    "descBancoNombre",
                                    banco.nombre,
                                  );
                                  setBankPickerOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    data.bancoNombre === banco.id
                                      ? "opacity-100"
                                      : "opacity-0",
                                  )}
                                />
                                {banco.nombre}
                              </CommandItem>
                            ),
                          )}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="w-full">
              <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                Código de transacción
              </Label>
              <Input
                value={data.codigoTransferencia}
                onChange={(e) =>
                  onChange("codigoTransferencia", e.target.value)
                }
                placeholder="TX-2026-000123"
                className={`h-10 placeholder:text-slate-400 rounded-lg bg-white text-sm ${showCodigoTransferenciaError ? "border-yellow-500 border bg-yellow-50/30" : "border-slate-200"}`}
              />
            </div>

            <div className={`shrink-0 rounded-lg`}>
              <FilePickerCard
                label="Comprobante de pago"
                description="Arrastra una imagen o PDF del comprobante."
                file={comprobanteFile}
                onFileChange={async (file) => {
                  onChange("tieneComprobante", Boolean(file));
                  if (file) {
                    try {
                      const fileId = await admissionService.uploadFile("comprobantes", file);
                      onChange("comprobanteArchivoId", fileId);
                      onChange("urlComprobante", fileId);
                      setUploadedFile(fileId, file);
                    } catch (error) {
                      console.error("Error uploading payment file:", error);
                    }
                  } else {
                    if (data.comprobanteArchivoId) {
                      setUploadedFile(data.comprobanteArchivoId, null);
                    }
                    onChange("comprobanteArchivoId", null);
                    onChange("urlComprobante", "");
                  }
                }}
                required
                compact
                className={`rounded-lg h-full ${
                  showTieneComprobanteError
                    ? "border-yellow-500 bg-yellow-50/30"
                    : ""
                }`}
              />
            </div>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
