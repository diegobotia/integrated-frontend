import { CommonReference } from "@/shared/types/global.types";
import { FormularioPacienteData } from "@/features/billing/admission/types/form.types";
import {
  Button,
  Label,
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
  Popover,
  PopoverContent,
  PopoverTrigger,
  Calendar,
  Input,
} from "@/components/ui";
import {
  CalendarDays,
  Droplet,
  GemIcon,
  Heart,
  ChevronsUpDown,
  Check,
} from "lucide-react";
import Field from "@/components/shared/field/Field";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { commandIncludesFilter } from "@/shared/lib/utils/search";
import { cn } from "@/shared/lib/utils";
import { useEffect, useId, useMemo, useState } from "react";

type DemographicSectionProps = {
  data: {
    grupoSanguineo: string;
    fechaNacimiento: string;
    genero: string;
    estadoCivil: string;
    paisOrigen: string;
  };
  onChange: <K extends keyof FormularioPacienteData>(
    field: K,
    value: FormularioPacienteData[K],
  ) => void;
  locked: boolean;
  setFocusedSelect: (value: string | null) => void;
  focusedSelect: string | null;
  bloodTypes: CommonReference[];
  genderOptions: CommonReference[];
  estadoCivilOptions: CommonReference[];
  onFechaNacimientoChange: (date: string | undefined) => void;
  paisOrigenPickerOpen: boolean;
  setPaisOrigenPickerOpen: (open: boolean) => void;
  paises: CommonReference[];
  selectedPaisOrigen: CommonReference;
  showSangreError: boolean;
  showGeneroError: boolean;
  showEstadoCivilError: boolean;
  showFechaError: boolean;
  showPaisOrigenError: boolean;
  calendarOpen: boolean;
  setCalendarOpen: (open: boolean) => void;
};

export function dateToISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");

  return `${y}-${m}-${d}`;
}

export function isoToDate(value: string): Date | undefined {
  if (!value) return undefined;

  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return undefined;

  return new Date(y, m - 1, d);
}

export default function DemographicSection({
  data,
  onChange,
  locked,
  setFocusedSelect,
  focusedSelect,
  bloodTypes,
  genderOptions,
  estadoCivilOptions,
  onFechaNacimientoChange,
  showFechaError,
  paisOrigenPickerOpen,
  setPaisOrigenPickerOpen,
  paises,
  showPaisOrigenError,
  selectedPaisOrigen,
  showSangreError,
  showGeneroError,
  showEstadoCivilError,
  calendarOpen,
  setCalendarOpen,
}: DemographicSectionProps) {
  const [fechaInput, setFechaInput] = useState("");
  const paisOrigenListId = useId();

  useEffect(() => {
    if (data.fechaNacimiento && isoToDate(data.fechaNacimiento)) {
      const local = isoToDate(data.fechaNacimiento)!;
      setFechaInput(format(local, "dd/MM/yyyy"));
    }
  }, [data.fechaNacimiento]);

  const [calendarMonth, setCalendarMonth] = useState<Date>(
    isoToDate(data.fechaNacimiento) ?? new Date(),
  );

  const grupoSanguineoValue = useMemo(
    () =>
      bloodTypes.find((o) => o.id === data.grupoSanguineo)
        ?.descripcion ?? "",
    [data.grupoSanguineo, bloodTypes],
  );

  const generoValue = useMemo(
    () =>
      genderOptions.find((o) => o.id === data.genero)
        ?.descripcion ?? "",
    [data.genero, genderOptions],
  );

  const estadoCivilValue = useMemo(
    () =>
      estadoCivilOptions.find((o) => o.id === data.estadoCivil)
        ?.descripcion ?? "",
    [data.estadoCivil, estadoCivilOptions],
  );

  return (
    <div>
      <Label className="text-[0.75rem] uppercase tracking-[0.14em] text-slate-500">
        Informacion demográfica
      </Label>
      <div
        className={`sm:grid min-h-0 flex-1 auto-rows-max content-start grid-cols-2 gap-x-2 gap-y-2 overflow-auto border-slate-500/20 border border-dashed p-3 rounded-md`}
      >
        <div className="space-y-1 w-full">
          <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
            Tipo de sangre
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
              <Droplet className="h-4 w-4 text-slate-400" />
            </span>
            <Select
              value={grupoSanguineoValue}
              onValueChange={(descripcion) => {
                const id = bloodTypes.find((o) => o.descripcion === descripcion)?.id ?? "";
                onChange("grupoSanguineo", id);
                onChange("descGrupoSanguineo", descripcion);
              }}
              disabled={locked}
              onOpenChange={(open) =>
                open ? setFocusedSelect("sangre") : setFocusedSelect(null)
              }
            >
              <SelectTrigger
                className={`h-9 rounded-lg border-slate-200 text-sm pl-9 ${locked ? "bg-slate-50 text-slate-900" : "bg-white"} ${showSangreError ? "border-yellow-500 bg-yellow-50/30" : ""}`}
              >
                <SelectValue placeholder="Seleccionar" />
              </SelectTrigger>
              <SelectContent>
                {bloodTypes.map((type: any) => (
                  <SelectItem key={type.id} value={type.descripcion}>
                    {type.descripcion}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1 w-full">
          {locked ? (
            <Field
              label="Fecha de nacimiento"
              locked={locked}
              value={
                data.fechaNacimiento && isoToDate(data.fechaNacimiento)
                  ? format(isoToDate(data.fechaNacimiento)!, "PPP", {
                      locale: es,
                    })
                  : ""
              }
              onChange={() => {}}
              prefix={<CalendarDays className="h-4 w-4 text-slate-400" />}
              lockedStyle={locked}
              hasError={showFechaError}
            />
          ) : (
            <div className="space-y-1 w-full">
              <Label className="text-[0.7rem] uppercase text-slate-500">
                Fecha de nacimiento
              </Label>

              <div className="flex items-center">
                <Input
                  value={fechaInput}
                  placeholder="dd/mm/aaaa"
                  maxLength={10}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\D/g, "").slice(0, 8);
                    const fmt = raw.replace(
                      /^(\d{2})(\d{0,2})(\d{0,4})$/,
                      (_, d, m, y) => [d, m, y].filter(Boolean).join("/"),
                    );
                    setFechaInput(fmt);

                    if (raw.length !== 8) {
                      onFechaNacimientoChange(undefined);
                      return;
                    }

                    const d = parseInt(raw.slice(0, 2));
                    const m = parseInt(raw.slice(2, 4));
                    const y = parseInt(raw.slice(4, 8));
                    const date = new Date(y, m - 1, d);

                    if (!isNaN(date.getTime())) {
                      onFechaNacimientoChange(dateToISO(date));
                      setCalendarMonth(date);
                    } else {
                      onFechaNacimientoChange(undefined);
                    }
                  }}
                  className="h-9 border-r-0 rounded-r-none"
                />

                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-9 w-9 rounded-l-none"
                    >
                      <CalendarDays className="h-4 w-4" />
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent className="p-2">
                    <Calendar
                      mode="single"
                      selected={isoToDate(data.fechaNacimiento)}
                      month={calendarMonth}
                      onMonthChange={setCalendarMonth}
                      onSelect={(date) => {
                        if (date) {
                          onFechaNacimientoChange(dateToISO(date));
                          setCalendarMonth(date); // sincroniza al seleccionar
                          setCalendarOpen(false);
                        }
                      }}
                      captionLayout="dropdown-buttons"
                      fromYear={1930}
                      toYear={new Date().getFullYear()}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          )}
        </div>
        <div className="space-y-1 w-full">
          <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
            Género
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
              <GemIcon className="h-4 w-4 text-slate-400" />
            </span>
            <Select
              value={generoValue}
              onValueChange={(descripcion) => {
                const id = genderOptions.find((o) => o.descripcion === descripcion)?.id ?? "";
                onChange("genero", id);
                onChange("descGenero", descripcion);
              }}
              disabled={locked}
              onOpenChange={(open) =>
                open ? setFocusedSelect("genero") : setFocusedSelect(null)
              }
            >
              <SelectTrigger
                className={`h-9 rounded-lg border-slate-200 text-sm pl-9 ${locked ? "bg-slate-50 text-slate-900" : "bg-white"} ${showGeneroError && focusedSelect !== "genero" ? "border-yellow-500 bg-yellow-50/30" : ""}`}
              >
                <SelectValue placeholder="Seleccionar" />
              </SelectTrigger>
              <SelectContent>
                {genderOptions.map((option: any) => (
                  <SelectItem key={option.id} value={option.descripcion}>
                    {option.descripcion}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1 w-full">
          <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
            Estado civil
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
              <Heart className="h-4 w-4 text-slate-400" />
            </span>
            <Select
              value={estadoCivilValue}
              onValueChange={(descripcion) => {
                const id = estadoCivilOptions.find((o) => o.descripcion === descripcion)?.id ?? "";
                onChange("estadoCivil", id);
                onChange("descEstadoCivil", descripcion);
              }}
              disabled={locked}
              onOpenChange={(open) =>
                open ? setFocusedSelect("estadoCivil") : setFocusedSelect(null)
              }
            >
              <SelectTrigger
                className={`h-9 rounded-lg border-slate-200 text-sm pl-9 ${locked ? "bg-slate-50 text-slate-900" : "bg-white"} ${showEstadoCivilError && focusedSelect !== "estadoCivil" ? "border-yellow-500 bg-yellow-50/30" : ""}`}
              >
                <SelectValue placeholder="Seleccionar" />
              </SelectTrigger>
              <SelectContent>
                {estadoCivilOptions.map((option: any) => (
                  <SelectItem key={option.id} value={option.descripcion}>
                    {option.descripcion}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="w-full">
          <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
            Pais de origen
          </Label>
          <div className={`relative`}>
            <Popover
              open={paisOrigenPickerOpen}
              onOpenChange={setPaisOrigenPickerOpen}
            >
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  role="combobox"
                  aria-expanded={paisOrigenPickerOpen}
                  aria-controls={paisOrigenListId}
                  disabled={locked}
                  className={`h-9 w-full justify-between rounded-lg border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50 hover:text-slate-900 disabled:bg-slate-50 disabled:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 ${locked ? "bg-slate-200 text-slate-900" : ""} ${showPaisOrigenError ? "border-yellow-500 bg-yellow-50/30" : ""}`}
                >
                  <span
                    className={cn(
                      "truncate",
                      !selectedPaisOrigen && "text-slate-900",
                    )}
                  >
                    {selectedPaisOrigen?.descripcion || "Seleccionar"}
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
                  <CommandInput placeholder="Buscar pais..." />
                  <CommandList id={paisOrigenListId}>
                    <CommandEmpty>Pais no encontrado.</CommandEmpty>
                    <CommandGroup>
                      {paises.map((pais: any) => {
                        const value = pais.id;
                        const label = pais.descripcion;

                        return (
                          <CommandItem
                            key={pais.id}
                            value={value}
                            onSelect={() => {
                              onChange("paisOrigen", value);
                              onChange("descPaisOrigen", label);
                              setPaisOrigenPickerOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                data.paisOrigen === value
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
      </div>
    </div>
  );
}
