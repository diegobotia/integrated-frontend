"use client";

import { useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  FormControl,
  FormField,
  FormItem,
  Label,
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui";
import { ChevronsUpDown, Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { commandIncludesFilter } from "@/shared/lib/utils/search";
import type {
  TipoUsuario,
  ResponsabilidadTributaria,
  Departamento,
  ZonaTerritorial,
} from "../../types/entidades.types";

type EntidadFormProps = {
  form: UseFormReturn<any>;
  mode: "create" | "edit";
  tiposUsuario: TipoUsuario[];
  responsabilidadesTributarias: ResponsabilidadTributaria[];
  departamentos: Departamento[];
  zonasTerritoriales: ZonaTerritorial[];
};

function fieldError(form: UseFormReturn<any>, name: string): string {
  if (!form.formState.isSubmitted) return "";
  return form.formState.errors[name] ? "border-yellow-500 bg-yellow-50/30" : "";
}

export function EntidadForm({
  form,
  mode,
  tiposUsuario,
  responsabilidadesTributarias,
  departamentos,
  zonasTerritoriales,
}: EntidadFormProps) {
  const [departamentoPickerOpen, setDepartamentoPickerOpen] = useState(false);
  const [municipioPickerOpen, setMunicipioPickerOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* ────── Datos Básicos ────── */}
      <div>
        <Label className="text-xs uppercase tracking-widest text-slate-600 font-semibold">
          Información Básica
        </Label>
        <div className="mt-3 grid grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="num_identificacion"
            render={({ field }) => (
              <FormItem>
                <Label>NIT *</Label>
                <FormControl>
                  <Input
                    placeholder="Ej: 1234567890"
                    disabled={mode === "edit"}
                    className={cn(fieldError(form, "num_identificacion"))}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="digito_verificacion"
            render={({ field }) => (
              <FormItem>
                <Label>Dígito de Verificación</Label>
                <FormControl>
                  <Input
                    placeholder="Ej: 5"
                    className={cn(fieldError(form, "digito_verificacion"))}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="id_tipo_usuario"
            render={({ field }) => (
              <FormItem>
                <Label>Tipo de afiliados</Label>
                <Select value={field.value ?? ""} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className={cn(fieldError(form, "id_tipo_usuario"))}>
                      <SelectValue placeholder="Selecciona un tipo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {tiposUsuario.map((tipo) => (
                      <SelectItem key={tipo.cod} value={tipo.cod}>
                        {tipo.descripcion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="razon_social"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <Label>Razón Social *</Label>
                <FormControl>
                  <Input
                    placeholder="Nombre de la entidad"
                    className={cn(fieldError(form, "razon_social"))}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="cod_responsabilidad_tributaria"
            render={({ field }) => (
              <FormItem>
                <Label>Resp. Tributaria</Label>
                <Select value={field.value ?? ""} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className={cn(fieldError(form, "cod_responsabilidad_tributaria"))}>
                      <SelectValue placeholder="Selecciona" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {responsabilidadesTributarias.map((rt) => (
                      <SelectItem key={rt.codigo} value={rt.codigo}>
                        {rt.descripcion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tipo_facturacion"
            render={({ field }) => (
              <FormItem>
                <Label>Tipo Facturación *</Label>
                <Select value={field.value ?? ""} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className={cn(fieldError(form, "tipo_facturacion"))}>
                      <SelectValue placeholder="Selecciona" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="ACUMULADO">Acumulado</SelectItem>
                    <SelectItem value="POR_SESION">Por Sesión</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
        </div>
      </div>

      {/* ────── Dirección ────── */}
      <div>
        <Label className="text-xs uppercase tracking-widest text-slate-600 font-semibold">
          Dirección
        </Label>
        <div className="mt-3 grid grid-cols-3 gap-4">
          {/* Departamento con Popover + Command */}
          <FormField
            control={form.control}
            name="cod_departamento"
            render={({ field }) => {
              const selectedDept = departamentos.find((d) => d.codigo === field.value);
              return (
                <FormItem>
                  <Label>Departamento</Label>
                  <Popover open={departamentoPickerOpen} onOpenChange={setDepartamentoPickerOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={departamentoPickerOpen}
                        className={cn("w-full justify-between", fieldError(form, "cod_departamento"))}
                      >
                        <span className="truncate">
                          {selectedDept?.nombre || "Seleccionar"}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                      <Command
                        filter={(value, search) =>
                          commandIncludesFilter(value, search) ? 1 : 0
                        }
                      >
                        <CommandInput placeholder="Buscar departamento..." />
                        <CommandList>
                          <CommandEmpty>No encontrado.</CommandEmpty>
                          <CommandGroup>
                            {departamentos.map((dept) => (
                              <CommandItem
                                key={dept.codigo}
                                value={`${dept.nombre} ${dept.codigo}`}
                                onSelect={() => {
                                  field.onChange(dept.codigo);
                                  form.setValue("cod_municipio", "");
                                  setDepartamentoPickerOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedDept?.codigo === dept.codigo
                                      ? "opacity-100"
                                      : "opacity-0",
                                  )}
                                />
                                {dept.nombre}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </FormItem>
              );
            }}
          />

          {/* Municipio con Popover + Command (filtrado por departamento) */}
          <FormField
            control={form.control}
            name="cod_municipio"
            render={({ field }) => {
              const selectedDeptCode = form.watch("cod_departamento");
              const selectedDept = departamentos.find((d) => d.codigo === selectedDeptCode);
              const municipiosFiltrados = selectedDept?.municipios ?? [];
              const selectedMun = municipiosFiltrados.find((m) => m.cod === field.value);

              return (
                <FormItem>
                  <Label>Municipio</Label>
                  <Popover open={municipioPickerOpen} onOpenChange={setMunicipioPickerOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={municipioPickerOpen}
                        disabled={!selectedDeptCode}
                        className={cn("w-full justify-between", fieldError(form, "cod_municipio"))}
                      >
                        <span className="truncate">
                          {selectedMun?.nombre ||
                            (selectedDeptCode
                              ? "Seleccionar"
                              : "Elige primero un departamento")}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                      <Command
                        filter={(value, search) =>
                          commandIncludesFilter(value, search) ? 1 : 0
                        }
                      >
                        <CommandInput placeholder="Buscar municipio..." />
                        <CommandList>
                          <CommandEmpty>No encontrado.</CommandEmpty>
                          <CommandGroup>
                            {municipiosFiltrados.map((mun) => (
                              <CommandItem
                                key={mun.cod}
                                value={`${mun.nombre} ${mun.cod}`}
                                onSelect={() => {
                                  field.onChange(mun.cod);
                                  setMunicipioPickerOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedMun?.cod === mun.cod
                                      ? "opacity-100"
                                      : "opacity-0",
                                  )}
                                />
                                {mun.nombre}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </FormItem>
              );
            }}
          />

          <FormField
            control={form.control}
            name="cod_zona_territorial"
            render={({ field }) => (
              <FormItem>
                <Label>Zona Territorial</Label>
                <Select value={field.value ?? ""} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className={cn(fieldError(form, "cod_zona_territorial"))}>
                      <SelectValue placeholder="Selecciona zona" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {zonasTerritoriales.map((zona) => (
                      <SelectItem key={zona.cod} value={zona.cod}>
                        {zona.descripcion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="detalle"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <Label>Dirección</Label>
                <FormControl>
                  <Input
                    placeholder="Calle, número, apto"
                    className={cn(fieldError(form, "detalle"))}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="barrio"
            render={({ field }) => (
              <FormItem>
                <Label>Barrio</Label>
                <FormControl>
                  <Input
                    placeholder="Nombre del barrio"
                    className={cn(fieldError(form, "barrio"))}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      </div>

      {/* ────── Contacto ────── */}
      <div>
        <Label className="text-xs uppercase tracking-widest text-slate-600 font-semibold">
          Información de Contacto
        </Label>
        <div className="mt-3 grid grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <Label>Email</Label>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="contacto@entidad.com"
                    className={cn(fieldError(form, "email"))}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="telefono"
            render={({ field }) => (
              <FormItem>
                <Label>Teléfono</Label>
                <FormControl>
                  <Input
                    placeholder="Número de teléfono"
                    className={cn(fieldError(form, "telefono"))}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>
  );
}
