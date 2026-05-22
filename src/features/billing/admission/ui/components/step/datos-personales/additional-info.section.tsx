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
} from "@/components/ui";
import { ChevronsUpDown, Check, GraduationCap, Briefcase } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { FormularioPacienteData } from "@/features/billing/admission/types/form.types";
import { CommonReference } from "@/shared/types/global.types";
import { useMemo } from "react";

type AdditionalInfoSectionProps = {
  data: {
    escolaridad: string;
    ocupacion: string;
  };
  onChange: <K extends keyof FormularioPacienteData>(
    field: K,
    value: FormularioPacienteData[K],
  ) => void;
  locked: boolean;
  setFocusedSelect: (value: string | null) => void;
  educationLevelsOptions: CommonReference[];
  occupationOptions: CommonReference[];
  ocupacionPickerOpen: boolean;
  setOcupacionPickerOpen: (open: boolean) => void;
  showOcupacionError: boolean;
  showEscolaridadError: boolean;
};

export default function AdditionalInfoSection({
  data,
  onChange,
  locked,
  setFocusedSelect,
  educationLevelsOptions,
  occupationOptions,
  ocupacionPickerOpen,
  setOcupacionPickerOpen,
  showOcupacionError,
  showEscolaridadError,
}: AdditionalInfoSectionProps) {
  const selectedOcupacion = useMemo(
    () => occupationOptions.find((o) => o.id === data.ocupacion),
    [occupationOptions, data.ocupacion],
  );

  const escolaridadValue = useMemo(
    () =>
      educationLevelsOptions.find((o) => o.id === data.escolaridad)
        ?.descripcion ?? "",
    [data.escolaridad, educationLevelsOptions],
  );

  return (
    <div>
      <Label className="text-[0.75rem] uppercase tracking-[0.14em] text-slate-500">
        Informacion adicional
      </Label>
      <div
        className={`sm:grid min-h-0 flex-1 auto-rows-max content-start grid-cols-2 gap-x-2 gap-y-2 overflow-auto border-slate-500/20 border border-dashed p-3 rounded-md ${locked ? "pointer-events-none" : ""}`}
      >
        {/* Escolaridad */}
        <div className="space-y-1 w-full">
          <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
            Escolaridad
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
              <GraduationCap className="h-4 w-4 text-slate-400" />
            </span>
            <Select
              value={escolaridadValue}
              onValueChange={(descripcion) => {
                const id =
                  educationLevelsOptions.find(
                    (o) => o.descripcion === descripcion,
                  )?.id ?? "";
                onChange("escolaridad", id);
                onChange("descEscolaridad", descripcion);
              }}
              disabled={locked}
              onOpenChange={(open) =>
                open ? setFocusedSelect("escolaridad") : setFocusedSelect(null)
              }
            >
              <SelectTrigger
                className={`h-9 px-3 pl-9 w-full justify-between rounded-lg border-slate-200 bg-white text-sm font-normal text-slate-900 hover:bg-slate-50 hover:text-slate-900 disabled:bg-slate-50 disabled:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 ${locked ? "bg-slate-200 text-slate-900" : ""} ${showEscolaridadError ? "border-yellow-500 bg-yellow-50/30" : ""}`}
              >
                <SelectValue placeholder="Seleccionar" />
              </SelectTrigger>
              <SelectContent>
                {educationLevelsOptions.map((option: CommonReference) => (
                  <SelectItem key={option.id} value={option.descripcion}>
                    {option.descripcion}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        {/* Ocupación */}
        <div className="w-full space-y-1">
          <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
            Ocupacion
          </Label>
          <div className={`relative`}>
            <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
              <Briefcase className="h-4 w-4 text-slate-400" />
            </span>
            <Popover
              open={ocupacionPickerOpen}
              onOpenChange={setOcupacionPickerOpen}
            >
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  disabled={locked}
                  className={`h-9 px-3 pl-9 w-full justify-between rounded-lg border-slate-200 bg-white text-sm font-normal text-slate-900 hover:bg-slate-50 hover:text-slate-900 disabled:bg-slate-50 disabled:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 ${locked ? "bg-slate-200 text-slate-900" : ""} ${showOcupacionError ? "border-yellow-500 bg-yellow-50/30" : ""}`}
                >
                  <div className="flex justify-center items-center gap-3">
                    <span className="font-normal">
                      {selectedOcupacion?.descripcion ?? "Seleccionar"}
                    </span>
                  </div>
                  <ChevronsUpDown className="ml-2 h-4 w-4" />
                </Button>
              </PopoverTrigger>

              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                <Command>
                  <CommandInput placeholder="Buscar ocupacion..." />

                  <CommandList>
                    <CommandEmpty>No encontrada</CommandEmpty>

                    <CommandGroup>
                      {occupationOptions.map((option) => (
                        <CommandItem
                          key={option.id}
                          value={option.descripcion}
                          onSelect={() => {
                            onChange("ocupacion", option.id);
                            onChange("descOcupacion", option.descripcion);
                            setOcupacionPickerOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              data.ocupacion === option.id
                                ? "opacity-100"
                                : "opacity-0",
                            )}
                          />
                          {option.descripcion}
                        </CommandItem>
                      ))}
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
