"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { format } from "date-fns";
import { Lock, Pencil } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import type { FormularioPacienteData } from "@/features/billing/admission/types/form.types";
import type { Acompañante, ContactoPacienteOption } from "@/features/billing/admission/hooks/step/datos-personales/useDatosPersonalesLogic";
import AccompanimentSection from "./accompaniment.section";
import AdditionalInfoSection from "./additional-info.section";
import DemographicSection, { isoToDate } from "./demographic.section";
import ContactSection from "./contact.section";
import ResidenceSection from "./residence.section";
import PersonalInfoSection from "./personal-info.section";

type PersonalDataSectionProps = {
  data: FormularioPacienteData;
  constants: any;
  onChange: <K extends keyof FormularioPacienteData>(
    field: K,
    value: FormularioPacienteData[K],
  ) => void;
  setAcompañante: (data: Partial<Acompañante>) => void;
  selectContactoExistente: (contacto: ContactoPacienteOption | null) => void;
  fechaNacimiento: Date | undefined;
  onFechaNacimientoChange: (value: Date | undefined) => void;
  locked: boolean;
  onToggleEdit: () => void;
  validationErrors?: string[];
  contactosPrevios: ContactoPacienteOption[];
};

export function PersonalDataSection({
  data,
  constants,
  onChange,
  setAcompañante,
  selectContactoExistente,
  fechaNacimiento,
  onFechaNacimientoChange,
  locked,
  onToggleEdit,
  validationErrors = [],
  contactosPrevios = [],
}: PersonalDataSectionProps) {
  const bloodTypes = constants.gruposSanguineos;
  const educationLevels = constants.escolaridades;
  const genderOptions = constants.generos;
  const estadoCivilOptions = constants.estadosCivil;
  const estratoOptions = constants.estratos;
  const occupationOptions = constants.ocupaciones;
  const parentescoOptions = constants.parentescos;
  const paises = constants.paises;
  const departamentos = constants.departamentosConMunicipios;

  const [departamentoPickerOpen, setDepartamentoPickerOpen] = useState(false);
  const [municipioPickerOpen, setMunicipioPickerOpen] = useState(false);
  const [fechaInputValue, setFechaInputValue] = useState(
    fechaNacimiento ? format(fechaNacimiento, "dd/MM/yyyy") : "",
  );
  const contentRef = useRef<HTMLDivElement>(null);

  const [calendarOpen, setCalendarOpen] = useState(false);

  useEffect(() => {
    if (fechaNacimiento) {
      const formatted = format(fechaNacimiento, "dd/MM/yyyy");
      if (fechaInputValue !== formatted) {
        setFechaInputValue(formatted);
      }
    } else {
      if (fechaInputValue.length === 10) {
        setFechaInputValue("");
      }
    }
  }, [fechaNacimiento]);

  // Lock scroll of the scrollable container when combobox popovers are open
  useEffect(() => {
    if (contentRef.current) {
      if (departamentoPickerOpen || municipioPickerOpen || calendarOpen) {
        contentRef.current.style.overflow = "hidden";
      } else {
        contentRef.current.style.overflow = "";
      }
    }
    return () => {
      if (contentRef.current) {
        contentRef.current.style.overflow = "";
      }
    };
  }, [departamentoPickerOpen, municipioPickerOpen, calendarOpen]);

  const selectedDepartamentoCodigo = data.departamento;
  const selectedDepartamento = useMemo(
    () =>
      departamentos.find(
        (d: any) => d.codigo.toString() === selectedDepartamentoCodigo,
      ),
    [departamentos, selectedDepartamentoCodigo],
  );

  const municipiosFiltrados = useMemo(() => {
    return selectedDepartamento?.municipio ?? [];
  }, [selectedDepartamento]);

  const selectedMunicipio = useMemo(() => {
    return municipiosFiltrados.find(
      (municipio: any) => municipio.cod.toString() === data.municipio,
    );
  }, [municipiosFiltrados, data.municipio]);

  const selectedPaisOrigen = useMemo(() => {
    return paises.find((pais: any) => pais.id === data.paisOrigen);
  }, [paises, data.paisOrigen]);

  const [paisOrigenPickerOpen, setPaisOrigenPickerOpen] = useState(false);

  const [ocupacionPickerOpen, setOcupacionPickerOpen] = useState(false);

  const [focusedSelect, setFocusedSelect] = useState<string | null>(null);

  // En PersonalDataSection, crea un wrapper:
  const handleFechaNacimientoChange = (isoString: string | undefined) => {
    if (!isoString) {
      onFechaNacimientoChange(undefined);
      return;
    }
    const date = isoToDate(isoString); // ya la tienes exportada de demographic.section
    onFechaNacimientoChange(date);
  };

  return (
    <Card className="flex h-full min-h-0 border-none bg-transparent w-full flex-col overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-[1rem] font-semibold text-slate-950">
              Datos personales
            </CardTitle>
            <CardDescription className="text-[0.76rem] text-slate-500">
              Información básica del paciente para identificación y contacto.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant={locked ? "outline" : "secondary"}
            size="sm"
            className={`h-9 rounded-lg text-xs flex items-center gap-2 ${locked ? "border-slate-300 bg-white" : "bg-sky-500 hover:bg-sky-600 text-white border-sky-500"}`}
            onClick={onToggleEdit}
          >
            {locked ? (
              <Pencil className="h-4 w-4" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            {locked ? "Editar" : "Bloquear"}
          </Button>
        </div>
      </CardHeader>
      <CardContent
        ref={contentRef}
        className={`flex-1 overflow-auto flex gap-3 flex-col`}
      >
        <PersonalInfoSection
          data={{
            nombres: data.nombres,
            apellidos: data.apellidos,
            tipoIdentificacion: data.tipoIdentificacion,
            documento: data.documento,
          }}
          onChange={onChange}
          locked={locked}
          showNombresError={validationErrors.includes("nombres")}
          showApellidosError={validationErrors.includes("apellidos")}
          tiposIdentificacion={constants.tiposIdentificacion}
        />

        <ResidenceSection
          data={{
            departamento: data.departamento,
            municipio: data.municipio,
            codZonaTerritorial: data.codZonaTerritorial,
            barrio: data.barrio,
            detalles: data.detalles,
            estrato: data.estrato,
          }}
          departamentos={departamentos}
          estratoOptions={estratoOptions}
          zonasTerritoriales={constants.zonasTerritoriales}
          locked={locked}
          onChange={onChange}
          setFocusedSelect={setFocusedSelect}
          showDeptoError={validationErrors.includes("departamento")}
          showMunicipioError={validationErrors.includes("municipio")}
          showZonaError={validationErrors.includes("codZonaTerritorial")}
          showEstratoError={validationErrors.includes("estrato")}
          showBarrioError={validationErrors.includes("barrio")}
          showDetallesError={validationErrors.includes("detalles")}
          setMunicipioPickerOpen={setMunicipioPickerOpen}
          municipioPickerOpen={municipioPickerOpen}
          setDepartamentoPickerOpen={setDepartamentoPickerOpen}
          departamentoPickerOpen={departamentoPickerOpen}
          municipiosFiltrados={municipiosFiltrados}
          selectedDepartamento={selectedDepartamento}
          selectedMunicipio={selectedMunicipio}
          selectedDepartamentoCodigo={selectedDepartamentoCodigo}
        />

        <ContactSection
          data={{
            correo: data.correo,
            telefono: data.telefono,
          }}
          locked={locked}
          onChange={onChange}
          showCorreoError={validationErrors.includes("correo")}
          showTelefonoError={validationErrors.includes("telefono")}
        />

        <DemographicSection
          data={{
            fechaNacimiento: data.fechaNacimiento,
            paisOrigen: data.paisOrigen,
            genero: data.genero,
            grupoSanguineo: data.grupoSanguineo,
            estadoCivil: data.estadoCivil,
          }}
          bloodTypes={bloodTypes}
          genderOptions={genderOptions}
          estadoCivilOptions={estadoCivilOptions}
          paises={paises}
          locked={locked}
          onChange={onChange}
          setFocusedSelect={setFocusedSelect}
          focusedSelect={focusedSelect}
          onFechaNacimientoChange={handleFechaNacimientoChange}
          setPaisOrigenPickerOpen={setPaisOrigenPickerOpen}
          paisOrigenPickerOpen={paisOrigenPickerOpen}
          selectedPaisOrigen={selectedPaisOrigen}
          showSangreError={validationErrors.includes("grupoSanguineo")}
          showGeneroError={validationErrors.includes("genero")}
          showEstadoCivilError={validationErrors.includes("estadoCivil")}
          showFechaError={validationErrors.includes("fechaNacimiento")}
          showPaisOrigenError={validationErrors.includes("paisOrigen")}
          calendarOpen={calendarOpen}
          setCalendarOpen={setCalendarOpen}
        />

        <AdditionalInfoSection
          data={{ escolaridad: data.escolaridad, ocupacion: data.ocupacion }}
          educationLevelsOptions={educationLevels}
          occupationOptions={occupationOptions}
          locked={locked}
          onChange={onChange}
          setFocusedSelect={setFocusedSelect}
          ocupacionPickerOpen={ocupacionPickerOpen}
          setOcupacionPickerOpen={setOcupacionPickerOpen}
          showEscolaridadError={validationErrors.includes("escolaridad")}
          showOcupacionError={validationErrors.includes("ocupacion")}
        />

        <AccompanimentSection
          data={{
            tieneAcompañante: data.tieneAcompañante,
            acompañante: data.acompañante,
            acompañanteId: data.acompañanteId,
          }}
          parentescoOptions={parentescoOptions}
          contactosPrevios={contactosPrevios}
          selectContactoExistente={selectContactoExistente}
          locked={false}
          onChange={onChange}
          setAcompañante={setAcompañante}
          setFocusedSelect={setFocusedSelect}
          showAcudienteNombresError={validationErrors.some(
            (e) => e.includes("acompañante") && e.includes("nombres"),
          )}
          showAcudienteTelefonoError={validationErrors.includes(
            "acompañante.telefono",
          )}
          showAcudienteParentescoError={validationErrors.includes(
            "acompañante.parentesco",
          )}
        />
      </CardContent>
    </Card>
  );
}
