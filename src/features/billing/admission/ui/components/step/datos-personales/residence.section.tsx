import {
  Button,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui";
import {
  ChevronsUpDown,
  MapPin,
  ChartNoAxesCombined,
  Check,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { commandIncludesFilter } from "@/shared/lib/utils/search";
import { FormularioPacienteData } from "@/features/billing/admission/types/form.types";
import Field from "@/components/shared/field/Field";
import { useId } from "react";

type ResidenceSectionProps = {
  data: {
    departamento: string;
    municipio: string;
    codZonaTerritorial: string;
    barrio: string;
    detalles: string;
    estrato: number;
  };
  onChange: <K extends keyof FormularioPacienteData>(
    field: K,
    value: FormularioPacienteData[K],
  ) => void;
  locked: boolean;
  setFocusedSelect: (value: string) => void;
  departamentos: any[];
  municipiosFiltrados: any[]; //TODO: tipado
  selectedDepartamentoCodigo: string;
  selectedDepartamento: any;
  selectedMunicipio: any;
  departamentoPickerOpen: boolean;
  setDepartamentoPickerOpen: (open: boolean) => void;
  municipioPickerOpen: boolean;
  setMunicipioPickerOpen: (open: boolean) => void;
  zonasTerritoriales: any[];
  estratoOptions: any[];
  showDeptoError: boolean;
  showMunicipioError: boolean;
  showZonaError: boolean;
  showEstratoError: boolean;
  showBarrioError: boolean;
  showDetallesError: boolean;
};

export default function ResidenceSection({
  data,
  onChange,
  locked,
  setFocusedSelect,
  departamentos,
  municipiosFiltrados,
  selectedDepartamentoCodigo,
  selectedDepartamento,
  selectedMunicipio,
  departamentoPickerOpen,
  setDepartamentoPickerOpen,
  municipioPickerOpen,
  setMunicipioPickerOpen,
  zonasTerritoriales,
  estratoOptions,
  showDeptoError,
  showMunicipioError,
  showZonaError,
  showEstratoError,
  showBarrioError,
  showDetallesError,
}: ResidenceSectionProps) {
  const departamentoListId = useId();
  const municipioListId = useId();
  const normalizeCode = (value: unknown): string =>
    String(value ?? "")
      .trim()
      .replace(/^0+/, "") || "0";

  return (
    <div>
      <Label className="text-[0.75rem] uppercase tracking-[0.14em] text-slate-500">
        informacion de residencia
      </Label>
      <div
        className={`sm:grid min-h-0 flex-1 auto-rows-max content-start grid-cols-2 gap-x-2 gap-y-2 overflow-auto border-slate-500/20 border border-dashed p-3 rounded-md`}
      >
        <div className="w-full">
          <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
            Departamento
          </Label>
          <div className={`relative`}>
            <Popover
              open={departamentoPickerOpen}
              onOpenChange={setDepartamentoPickerOpen}
            >
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  role="combobox"
                  aria-expanded={departamentoPickerOpen}
                  aria-controls={departamentoListId}
                  disabled={locked}
                  className={`h-9 w-full justify-between rounded-lg border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50 hover:text-slate-900 disabled:bg-slate-50 disabled:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 ${locked ? "bg-slate-200 text-slate-900" : ""} ${showDeptoError ? "border-yellow-500 bg-yellow-50/30" : ""}`}
                >
                  <span
                    className={cn(
                      "truncate",
                      !selectedDepartamento && "text-slate-900",
                    )}
                  >
                    {selectedDepartamento?.nombre || "Seleccionar"}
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
                  <CommandInput placeholder="Buscar departamento..." />
                  <CommandList id={departamentoListId}>
                    <CommandEmpty>Departamento no encontrado.</CommandEmpty>
                    <CommandGroup>
                      {departamentos.map((departamento: any) => {
                        const value = departamento.codigo.toString();
                        const label = departamento.nombre;
                        const searchValue = `${label} ${value}`;

                        return (
                          <CommandItem
                            key={departamento.codigo}
                            value={searchValue}
                            onSelect={() => {
                              onChange("departamento", value);
                              onChange("descDepartamento", label);
                              setDepartamentoPickerOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedDepartamentoCodigo === value
                                  ? "opacity-100"
                                  : "opacity-0",
                              )}
                            />
                            {label}
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <div className="w-full">
          <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
            Municipio
          </Label>
          <div className={`relative`}>
            <Popover
              open={municipioPickerOpen}
              onOpenChange={setMunicipioPickerOpen}
            >
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  role="combobox"
                  aria-expanded={municipioPickerOpen}
                  aria-controls={municipioListId}
                  disabled={locked || !selectedDepartamentoCodigo}
                  className={`h-9 w-full justify-between rounded-lg border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50 hover:text-slate-900 disabled:bg-slate-50 disabled:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 ${locked ? "bg-slate-200 text-slate-900" : ""} ${showMunicipioError ? "border-yellow-500 bg-yellow-50/30" : ""}`}
                >
                  <span
                    className={cn(
                      "truncate",
                      !selectedMunicipio && "text-slate-900",
                    )}
                  >
                    {selectedMunicipio?.nombre ||
                      (selectedDepartamentoCodigo
                        ? "Seleccionar"
                        : "Elige primero un departamento")}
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
                  <CommandInput placeholder="Buscar municipio..." />
                  <CommandList id={municipioListId}>
                    <CommandEmpty>Municipio no encontrado.</CommandEmpty>
                    <CommandGroup>
                      {municipiosFiltrados.map((municipio: any) => {
                        const value = municipio.cod.toString();
                        const label = municipio.nombre;
                        const searchValue = `${label} ${value}`;

                        return (
                          <CommandItem
                            key={municipio.cod}
                            value={searchValue}
                            onSelect={() => {
                              onChange("municipio", value);
                              onChange("descMunicipio", label);
                              setMunicipioPickerOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                data.municipio === value
                                  ? "opacity-100"
                                  : "opacity-0",
                              )}
                            />
                            {label}
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <div className="space-y-1 w-full">
          <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
            Zona Territorial
          </Label>
          <div className="relative">
            <Select
              value={normalizeCode(data.codZonaTerritorial)}
              onValueChange={(value) => {
                const selectedZona = zonasTerritoriales.find(
                  (z: any) => normalizeCode(z.cod) === normalizeCode(value),
                );

                onChange(
                  "codZonaTerritorial",
                  (selectedZona?.cod ?? value) as any,
                );
                onChange(
                  "descZonaTerritorial",
                  selectedZona?.descripcion || "",
                );
              }}
              disabled={locked}
              onOpenChange={(open) =>
                open ? setFocusedSelect("zona") : setFocusedSelect("")
              }
            >
              <SelectTrigger
                className={`h-9 rounded-lg border-slate-200 text-sm ${
                  locked ? "bg-slate-50 text-slate-900" : "bg-white"
                } ${showZonaError ? "border-yellow-500 bg-yellow-50/30" : ""}`}
              >
                <SelectValue placeholder="Seleccionar" />
              </SelectTrigger>

              <SelectContent>
                {zonasTerritoriales.map((zona: any) => (
                  <SelectItem key={zona.cod} value={normalizeCode(zona.cod)}>
                    {zona.descripcion}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Field
          label="Barrio"
          locked={locked}
          value={data.barrio}
          onChange={(value) => onChange("barrio", value)}
          prefix={<MapPin className="h-4 w-4 text-slate-400" />}
          lockedStyle={locked}
          hasError={showBarrioError}
        />
        <Field
          label="Dirección"
          locked={locked}
          value={data.detalles}
          onChange={(value) => onChange("detalles", value)}
          prefix={<MapPin className="h-4 w-4 text-slate-400" />}
          lockedStyle={locked}
          hasError={showDetallesError}
        />
        <div className="space-y-1 w-full">
          <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
            Estrato
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
              <ChartNoAxesCombined className="h-4 w-4 text-slate-400" />
            </span>
            <Select
              value={data.estrato?.toString()}
              onValueChange={(value) => onChange("estrato", Number(value))}
              disabled={locked}
              onOpenChange={(open) =>
                open ? setFocusedSelect("estrato") : setFocusedSelect("")
              }
            >
              <SelectTrigger
                className={`h-9 rounded-lg border-slate-200 text-sm pl-9 ${locked ? "bg-slate-50 text-slate-900" : "bg-white"} ${showEstratoError ? "border-yellow-500 bg-yellow-50/30" : ""}`}
              >
                <SelectValue placeholder="Seleccionar" />
              </SelectTrigger>
              <SelectContent>
                {estratoOptions.map((option: any) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.descripcion}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
