"use client";

import { useState, useMemo, useEffect } from "react";
import { useOptions } from "@/shared/hooks/useOptions";
import { format } from "date-fns";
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
  Card,
  CardContent,
} from "@/components/ui";
import {
  CalendarDays,
  Droplet,
  GemIcon,
  Heart,
  ChevronsUpDown,
  Check,
  MapPin,
  ChartNoAxesCombined,
  IdCard,
  User,
  User2,
  Phone,
  Mail,
} from "lucide-react";
import Field from "@/components/shared/field/Field";
import { cn } from "@/shared/lib/utils";
import { commandIncludesFilter } from "@/shared/lib/utils/search";
import { pacienteFormSchema } from "../../utils/validations/pacientes.schemas";
import type { Paciente, PacienteFormValues } from "../../types/pacientes.types";

type PacienteFormProps = {
  mode: "create" | "edit";
  initialData?: Paciente | null;
  onSubmit: (values: PacienteFormValues) => void;
  isSaving: boolean;
  onCancel: () => void;
};

// Date helper conversions
function dateToISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isoToDate(value: string): Date | undefined {
  if (!value) return undefined;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
}

export function PacienteForm({
  mode,
  initialData,
  onSubmit,
  isSaving,
  onCancel,
}: PacienteFormProps) {
  const options = useOptions();

  // Local state for the patient data, mirroring the structure
  const [formData, setFormData] = useState({
    nombres: "",
    apellidos: "",
    numIdentificacion: "",
    codTipoIdentificacion: "",
    fechaNacimiento: "",
    idGenero: "",
    idEstadoCivil: "",
    idOcupacion: "",
    idGrupoSanguineo: "",
    idEscolaridad: "",
    estrato: 1,
    idPaisOrigen: 170, // default Colombia
    idEntidad: null as string | null,
    codMunicipio: "",
    codDepartamento: "",
    codZonaTerritorial: "U", // default Urbana
    detalle: "",
    barrio: "",
    email: "",
    telefono: "",
  });

  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  
  // Picker opens
  const [departamentoPickerOpen, setDepartamentoPickerOpen] = useState(false);
  const [municipioPickerOpen, setMunicipioPickerOpen] = useState(false);
  const [paisOrigenPickerOpen, setPaisOrigenPickerOpen] = useState(false);
  const [ocupacionPickerOpen, setOcupacionPickerOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const [fechaInput, setFechaInput] = useState("");
  const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());

  // Prefill when editing
  useEffect(() => {
    if (initialData) {
      // Find matching IDs from descriptions/codes
      const tipoDoc = options.tiposIdentificacion.find(
        (t) => t.codigo === initialData.codTipoIdentificacion
      )?.codigo ?? "";

      const gender = options.generos.find(
        (g) => g.descripcion === initialData.genero
      )?.id ?? "";

      const estadoCivil = options.estadosCivil.find(
        (e) => e.descripcion === initialData.estadoCivil
      )?.id ?? "";

      const ocupacion = options.ocupaciones.find(
        (o) => o.descripcion === initialData.ocupacion
      )?.id ?? "";

      const grupoSangre = options.gruposSanguineos.find(
        (s) => s.descripcion === initialData.grupoSanguineo
      )?.id ?? "";

      const escolaridad = options.escolaridades.find(
        (e) => e.descripcion === initialData.escolaridad
      )?.id ?? "";

      const pais = options.paises.find(
        (p) => p.descripcion === initialData.paisOrigen
      )?.id ?? 170;

      // Find department code for the municipality
      let deptCode = "";
      if (options.departamentosConMunicipios.length > 0) {
        const matchingDept = options.departamentosConMunicipios.find((dep) =>
          dep.municipio.some((mun) => mun.nombre.toLowerCase() === initialData.municipio.toLowerCase())
        );
        if (matchingDept) {
          deptCode = matchingDept.codigo;
        }
      }

      // Find municipality code
      let munCode = "";
      if (deptCode && options.departamentosConMunicipios.length > 0) {
        const dept = options.departamentosConMunicipios.find(d => d.codigo === deptCode);
        const mun = dept?.municipio.find(m => m.nombre.toLowerCase() === initialData.municipio.toLowerCase());
        if (mun) munCode = mun.cod;
      }

      const zona = options.zonasTerritoriales.find(
        (z) => z.descripcion === initialData.zonaTerritorial
      )?.cod ?? "U";

      setFormData({
        nombres: initialData.nombres || "",
        apellidos: initialData.apellidos || "",
        numIdentificacion: initialData.numIdentificacion || "",
        codTipoIdentificacion: tipoDoc,
        fechaNacimiento: initialData.fechaNacimiento || "",
        idGenero: gender,
        idEstadoCivil: estadoCivil,
        idOcupacion: ocupacion,
        idGrupoSanguineo: grupoSangre,
        idEscolaridad: escolaridad,
        estrato: Number(initialData.estrato) || 1,
        idPaisOrigen: Number(pais),
        idEntidad: initialData.idEntidad || null,
        codDepartamento: deptCode,
        codMunicipio: munCode,
        codZonaTerritorial: zona,
        detalle: initialData.direccionDetalle || "",
        barrio: initialData.barrio || "",
        email: initialData.email || "",
        telefono: initialData.telefono || "",
      });
      if (initialData.fechaNacimiento) {
        const dateObj = isoToDate(initialData.fechaNacimiento);
        if (dateObj) {
          setFechaInput(format(dateObj, "dd/MM/yyyy"));
          setCalendarMonth(dateObj);
        }
      }
    }
  }, [
    initialData,
    options.tiposIdentificacion,
    options.generos,
    options.estadosCivil,
    options.ocupaciones,
    options.gruposSanguineos,
    options.escolaridades,
    options.paises,
    options.departamentosConMunicipios,
    options.zonasTerritoriales
  ]);

  // Sync date input when date state changes externally
  useEffect(() => {
    if (formData.fechaNacimiento && isoToDate(formData.fechaNacimiento)) {
      const local = isoToDate(formData.fechaNacimiento)!;
      const formatted = format(local, "dd/MM/yyyy");
      if (fechaInput !== formatted) {
        setFechaInput(formatted);
      }
    }
  }, [formData.fechaNacimiento]);

  const updateField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear validation error when field is updated
    setValidationErrors((prev) => prev.filter((err) => err !== field));
  };

  // Filtered municipalities
  const municipiosFiltrados = useMemo(() => {
    if (!formData.codDepartamento) return [];
    const dept = options.departamentosConMunicipios.find(
      (d) => d.codigo.toString() === formData.codDepartamento
    );
    return dept?.municipio ?? [];
  }, [options.departamentosConMunicipios, formData.codDepartamento]);

  const selectedDepartamento = useMemo(() => {
    return options.departamentosConMunicipios.find(
      (d) => d.codigo.toString() === formData.codDepartamento
    );
  }, [options.departamentosConMunicipios, formData.codDepartamento]);

  const selectedMunicipio = useMemo(() => {
    return municipiosFiltrados.find(
      (m) => m.cod.toString() === formData.codMunicipio
    );
  }, [municipiosFiltrados, formData.codMunicipio]);

  const selectedPaisOrigen = useMemo(() => {
    return options.paises.find((p) => Number(p.id) === formData.idPaisOrigen);
  }, [options.paises, formData.idPaisOrigen]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate with Zod
    const result = pacienteFormSchema.safeParse(formData);
    if (!result.success) {
      const paths = result.error.issues.map((issue) => issue.path.join("."));
      setValidationErrors(paths);
      console.warn("Patient form validation errors:", result.error.issues);
      return;
    }

    // Call submit handler with nested structure matching API
    const payload: PacienteFormValues = {
      nombres: formData.nombres,
      apellidos: formData.apellidos,
      numIdentificacion: formData.numIdentificacion,
      codTipoIdentificacion: formData.codTipoIdentificacion,
      fechaNacimiento: formData.fechaNacimiento,
      idGenero: formData.idGenero,
      idEstadoCivil: formData.idEstadoCivil,
      idOcupacion: formData.idOcupacion,
      idGrupoSanguineo: formData.idGrupoSanguineo,
      idEscolaridad: formData.idEscolaridad,
      estrato: formData.estrato,
      idPaisOrigen: formData.idPaisOrigen,
      idEntidad: formData.idEntidad || null,
      direccion: {
        codMunicipio: formData.codMunicipio,
        codZonaTerritorial: formData.codZonaTerritorial,
        detalle: formData.detalle,
        barrio: formData.barrio,
      },
      contacto: {
        email: formData.email,
        telefono: formData.telefono,
      },
    };

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
      <Card className="border-slate-200 shadow-sm bg-white">
        <CardContent className="p-6 space-y-6">
          {/* ────── Información Personal ────── */}
          <div>
            <Label className="text-[0.75rem] uppercase tracking-[0.14em] text-slate-500 font-semibold">
              Información Personal
            </Label>
            <div className="mt-3 grid auto-rows-max lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-3 p-3 border border-dashed border-slate-200 rounded-md">
              <div className="space-y-1 w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Tipo de Documento
                </Label>
                <div className="relative">
                  <Select
                    value={formData.codTipoIdentificacion}
                    onValueChange={(val) => updateField("codTipoIdentificacion", val)}
                    disabled={mode === "edit"}
                  >
                    <SelectTrigger
                      className={cn(
                        "h-9 rounded-lg text-sm bg-white border-slate-200",
                        validationErrors.includes("codTipoIdentificacion") && "border-yellow-500 bg-yellow-50/30"
                      )}
                    >
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      {options.tiposIdentificacion.map((type) => (
                        <SelectItem key={type.codigo} value={type.codigo}>
                          {type.descripcion}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Field
                label="Documento"
                locked={mode === "edit"}
                value={formData.numIdentificacion}
                onChange={(val) => updateField("numIdentificacion", val)}
                prefix={<IdCard className="h-4 w-4 text-slate-400" />}
                lockedStyle={mode === "edit"}
                hasError={validationErrors.includes("numIdentificacion")}
              />

              <Field
                label="Nombres"
                locked={false}
                value={formData.nombres}
                onChange={(val) => updateField("nombres", val)}
                prefix={<User className="h-4 w-4 text-slate-400" />}
                hasError={validationErrors.includes("nombres")}
              />

              <Field
                label="Apellidos"
                locked={false}
                value={formData.apellidos}
                onChange={(val) => updateField("apellidos", val)}
                prefix={<User2 className="h-4 w-4 text-slate-400" />}
                hasError={validationErrors.includes("apellidos")}
              />

              {/* Entidad Asociada */}
              <div className="space-y-1 w-full sm:col-span-2">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Entidad Asociada (Opcional)
                </Label>
                <div className="relative">
                  <Select
                    value={formData.idEntidad || "none"}
                    onValueChange={(val) => updateField("idEntidad", val === "none" ? null : val)}
                  >
                    <SelectTrigger className="h-9 rounded-lg border-slate-200 text-sm bg-white">
                      <SelectValue placeholder="Particular / Ninguna" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Particular / Ninguna</SelectItem>
                      {options.entidades
                        .filter((e) => e.razon_social?.toLowerCase() !== "particular")
                        .map((entidad) => (
                          <SelectItem key={entidad.id} value={entidad.id}>
                            {entidad.razon_social}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* ────── Residencia ────── */}
          <div>
            <Label className="text-[0.75rem] uppercase tracking-[0.14em] text-slate-500 font-semibold">
              Información de Residencia
            </Label>
            <div className="mt-3 grid auto-rows-max lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-3 p-3 border border-dashed border-slate-200 rounded-md">
              <div className="w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Departamento
                </Label>
                <div className="relative">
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
                        className={cn(
                          "h-9 w-full justify-between rounded-lg border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50",
                          validationErrors.includes("codDepartamento") && "border-yellow-500 bg-yellow-50/30"
                        )}
                      >
                        <span className="truncate">
                          {selectedDepartamento?.nombre || "Seleccionar"}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-slate-500" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                      <Command
                        filter={(value, search) =>
                          commandIncludesFilter(value, search) ? 1 : 0
                        }
                      >
                        <CommandInput placeholder="Buscar departamento..." />
                        <CommandList>
                          <CommandEmpty>No encontrado.</CommandEmpty>
                          <CommandGroup>
                            {options.departamentosConMunicipios.map((dept) => (
                              <CommandItem
                                key={dept.codigo}
                                value={`${dept.nombre} ${dept.codigo}`}
                                onSelect={() => {
                                  updateField("codDepartamento", dept.codigo);
                                  updateField("codMunicipio", "");
                                  setDepartamentoPickerOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    formData.codDepartamento === dept.codigo ? "opacity-100" : "opacity-0"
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
                </div>
              </div>

              <div className="w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Municipio
                </Label>
                <div className="relative">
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
                        disabled={!formData.codDepartamento}
                        className={cn(
                          "h-9 w-full justify-between rounded-lg border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50",
                          validationErrors.includes("codMunicipio") && "border-yellow-500 bg-yellow-50/30"
                        )}
                      >
                        <span className="truncate">
                          {selectedMunicipio?.nombre ||
                            (formData.codDepartamento
                              ? "Seleccionar"
                              : "Elige primero un departamento")}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-slate-500" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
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
                                  updateField("codMunicipio", mun.cod);
                                  setMunicipioPickerOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    formData.codMunicipio === mun.cod ? "opacity-100" : "opacity-0"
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
                </div>
              </div>

              <div className="space-y-1 w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Zona Territorial
                </Label>
                <div className="relative">
                  <Select
                    value={formData.codZonaTerritorial}
                    onValueChange={(val) => updateField("codZonaTerritorial", val)}
                  >
                    <SelectTrigger
                      className={cn(
                        "h-9 rounded-lg border-slate-200 text-sm bg-white",
                        validationErrors.includes("codZonaTerritorial") && "border-yellow-500 bg-yellow-50/30"
                      )}
                    >
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      {options.zonasTerritoriales.map((zona) => (
                        <SelectItem key={zona.cod} value={zona.cod}>
                          {zona.descripcion}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Field
                label="Barrio"
                locked={false}
                value={formData.barrio}
                onChange={(val) => updateField("barrio", val)}
                prefix={<MapPin className="h-4 w-4 text-slate-400" />}
                hasError={validationErrors.includes("barrio")}
              />

              <Field
                label="Dirección"
                locked={false}
                value={formData.detalle}
                onChange={(val) => updateField("detalle", val)}
                prefix={<MapPin className="h-4 w-4 text-slate-400" />}
                hasError={validationErrors.includes("detalle")}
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
                    value={formData.estrato.toString()}
                    onValueChange={(val) => updateField("estrato", Number(val))}
                  >
                    <SelectTrigger
                      className={cn(
                        "h-9 rounded-lg border-slate-200 text-sm pl-9 bg-white",
                        validationErrors.includes("estrato") && "border-yellow-500 bg-yellow-50/30"
                      )}
                    >
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      {options.estratos.map((opt) => (
                        <SelectItem key={opt.id} value={opt.id}>
                          {opt.descripcion}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* ────── Contacto ────── */}
          <div>
            <Label className="text-[0.75rem] uppercase tracking-[0.14em] text-slate-500 font-semibold">
              Información de Contacto
            </Label>
            <div className="mt-3 grid auto-rows-max md:grid-cols-2 grid-cols-1 gap-3 p-3 border border-dashed border-slate-200 rounded-md">
              <Field
                label="Teléfono"
                locked={false}
                value={formData.telefono}
                onChange={(val) => updateField("telefono", val)}
                prefix={<Phone className="h-4 w-4 text-slate-400" />}
                hasError={validationErrors.includes("telefono")}
              />

              <Field
                label="Email"
                locked={false}
                value={formData.email}
                onChange={(val) => updateField("email", val)}
                prefix={<Mail className="h-4 w-4 text-slate-400" />}
                hasError={validationErrors.includes("email")}
              />
            </div>
          </div>

          {/* ────── Demográfico ────── */}
          <div>
            <Label className="text-[0.75rem] uppercase tracking-[0.14em] text-slate-500 font-semibold">
              Información Demográfica
            </Label>
            <div className="mt-3 grid auto-rows-max lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-3 p-3 border border-dashed border-slate-200 rounded-md">
              
              {/* Fecha Nacimiento */}
              <div className="space-y-1 w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Fecha de Nacimiento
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
                        (_, d, m, y) => [d, m, y].filter(Boolean).join("/")
                      );
                      setFechaInput(fmt);

                      if (raw.length !== 8) {
                        updateField("fechaNacimiento", "");
                        return;
                      }

                      const d = parseInt(raw.slice(0, 2));
                      const m = parseInt(raw.slice(2, 4));
                      const y = parseInt(raw.slice(4, 8));
                      const date = new Date(y, m - 1, d);

                      if (!isNaN(date.getTime())) {
                        updateField("fechaNacimiento", dateToISO(date));
                        setCalendarMonth(date);
                      } else {
                        updateField("fechaNacimiento", "");
                      }
                    }}
                    className={cn(
                      "h-9 border-r-0 rounded-r-none border-slate-200 bg-white",
                      validationErrors.includes("fechaNacimiento") && "border-yellow-500 bg-yellow-50/30"
                    )}
                  />
                  <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className={cn(
                          "h-9 w-9 rounded-l-none border-slate-200 bg-white px-2",
                          validationErrors.includes("fechaNacimiento") && "border-yellow-500 border-l-0"
                        )}
                      >
                        <CalendarDays className="h-4 w-4 text-slate-500" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="p-2 w-auto">
                      <Calendar
                        mode="single"
                        selected={isoToDate(formData.fechaNacimiento)}
                        month={calendarMonth}
                        onMonthChange={setCalendarMonth}
                        onSelect={(date) => {
                          if (date) {
                            updateField("fechaNacimiento", dateToISO(date));
                            setCalendarMonth(date);
                            setCalendarOpen(false);
                          }
                        }}
                        captionLayout="dropdown-buttons"
                        fromYear={1900}
                        toYear={new Date().getFullYear()}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {/* País de origen */}
              <div className="w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  País de origen
                </Label>
                <div className="relative">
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
                        className={cn(
                          "h-9 w-full justify-between rounded-lg border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50",
                          validationErrors.includes("idPaisOrigen") && "border-yellow-500 bg-yellow-50/30"
                        )}
                      >
                        <span className="truncate">
                          {selectedPaisOrigen?.descripcion || "Seleccionar"}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-slate-500" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                      <Command
                        filter={(value, search) =>
                          commandIncludesFilter(value, search) ? 1 : 0
                        }
                      >
                        <CommandInput placeholder="Buscar país..." />
                        <CommandList>
                          <CommandEmpty>No encontrado.</CommandEmpty>
                          <CommandGroup>
                            {options.paises.map((pais) => (
                              <CommandItem
                                key={pais.id}
                                value={`${pais.descripcion} ${pais.id}`}
                                onSelect={() => {
                                  updateField("idPaisOrigen", Number(pais.id));
                                  setPaisOrigenPickerOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    formData.idPaisOrigen === Number(pais.id) ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {pais.descripcion}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {/* Género */}
              <div className="space-y-1 w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Género
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
                    <GemIcon className="h-4 w-4 text-slate-400" />
                  </span>
                  <Select
                    value={formData.idGenero}
                    onValueChange={(val) => updateField("idGenero", val)}
                  >
                    <SelectTrigger
                      className={cn(
                        "h-9 rounded-lg border-slate-200 text-sm pl-9 bg-white",
                        validationErrors.includes("idGenero") && "border-yellow-500 bg-yellow-50/30"
                      )}
                    >
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      {options.generos.map((opt) => (
                        <SelectItem key={opt.id} value={opt.id}>
                          {opt.descripcion}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Estado civil */}
              <div className="space-y-1 w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Estado civil
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
                    <Heart className="h-4 w-4 text-slate-400" />
                  </span>
                  <Select
                    value={formData.idEstadoCivil}
                    onValueChange={(val) => updateField("idEstadoCivil", val)}
                  >
                    <SelectTrigger
                      className={cn(
                        "h-9 rounded-lg border-slate-200 text-sm pl-9 bg-white",
                        validationErrors.includes("idEstadoCivil") && "border-yellow-500 bg-yellow-50/30"
                      )}
                    >
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      {options.estadosCivil.map((opt) => (
                        <SelectItem key={opt.id} value={opt.id}>
                          {opt.descripcion}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Grupo sanguíneo */}
              <div className="space-y-1 w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Grupo Sanguíneo
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
                    <Droplet className="h-4 w-4 text-slate-400" />
                  </span>
                  <Select
                    value={formData.idGrupoSanguineo}
                    onValueChange={(val) => updateField("idGrupoSanguineo", val)}
                  >
                    <SelectTrigger
                      className={cn(
                        "h-9 rounded-lg border-slate-200 text-sm pl-9 bg-white",
                        validationErrors.includes("idGrupoSanguineo") && "border-yellow-500 bg-yellow-50/30"
                      )}
                    >
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      {options.gruposSanguineos.map((opt) => (
                        <SelectItem key={opt.id} value={opt.id}>
                          {opt.descripcion}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* ────── Educación y Ocupación ────── */}
          <div>
            <Label className="text-[0.75rem] uppercase tracking-[0.14em] text-slate-500 font-semibold">
              Información Adicional
            </Label>
            <div className="mt-3 sm:grid auto-rows-max grid-cols-2 gap-3 p-3 border border-dashed border-slate-200 rounded-md">
              {/* Escolaridad */}
              <div className="space-y-1 w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Nivel de Escolaridad
                </Label>
                <div className="relative">
                  <Select
                    value={formData.idEscolaridad}
                    onValueChange={(val) => updateField("idEscolaridad", val)}
                  >
                    <SelectTrigger
                      className={cn(
                        "h-9 rounded-lg border-slate-200 text-sm bg-white",
                        validationErrors.includes("idEscolaridad") && "border-yellow-500 bg-yellow-50/30"
                      )}
                    >
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      {options.escolaridades.map((opt) => (
                        <SelectItem key={opt.id} value={opt.id}>
                          {opt.descripcion}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Ocupación */}
              <div className="w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Ocupación
                </Label>
                <div className="relative">
                  <Popover
                    open={ocupacionPickerOpen}
                    onOpenChange={setOcupacionPickerOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        role="combobox"
                        aria-expanded={ocupacionPickerOpen}
                        className={cn(
                          "h-9 w-full justify-between rounded-lg border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50",
                          validationErrors.includes("idOcupacion") && "border-yellow-500 bg-yellow-50/30"
                        )}
                      >
                        <span className="truncate">
                          {options.ocupaciones.find((o) => o.id === formData.idOcupacion)?.descripcion || "Seleccionar"}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-slate-500" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                      <Command
                        filter={(value, search) =>
                          commandIncludesFilter(value, search) ? 1 : 0
                        }
                      >
                        <CommandInput placeholder="Buscar ocupación..." />
                        <CommandList>
                          <CommandEmpty>No encontrada.</CommandEmpty>
                          <CommandGroup>
                            {options.ocupaciones.map((ocu) => (
                              <CommandItem
                                key={ocu.id}
                                value={`${ocu.descripcion} ${ocu.id}`}
                                onSelect={() => {
                                  updateField("idOcupacion", ocu.id);
                                  setOcupacionPickerOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    formData.idOcupacion === ocu.id ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {ocu.descripcion}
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
        </CardContent>
      </Card>

      {/* Buttons */}
      <div className="flex justify-end gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Guardando..." : "Guardar Paciente"}
        </Button>
      </div>
    </form>
  );
}
