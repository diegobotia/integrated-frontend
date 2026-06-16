import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui";
import { FilePickerCard } from "../../FilePickerCard";
import { getEntidadLabel } from "@/shared/lib/utils/entidad";
import { admissionService, dataUrlToFile, jsonToFile } from "@/shared/services/admissionService";
import { WacomSignaturePad } from "@/components/shared/wacom/WacomSignaturePad";
import type { SignaturePadData } from "@/components/shared/wacom/WacomSignaturePad";
import type { FormularioPacienteRequisitosMedicosData } from "../../../../types/form.types";
import { useEffect, useMemo, useRef } from "react";
import type { MouseEvent } from "react";

type MedicalRequirementsSectionProps = {
  data: FormularioPacienteRequisitosMedicosData;
  constants: any;
  onChange: <K extends keyof FormularioPacienteRequisitosMedicosData>(
    field: K,
    value: FormularioPacienteRequisitosMedicosData[K],
  ) => void;
  medicalVariables: {
    tarifasPorEntidad: any;
    categoriasRips: any;
  };
  showEntityErrors: boolean;
  showServiceErrors: boolean;
  showAuthorizationErrors: boolean;
  showConsentErrors: boolean;
  showSupportErrors: boolean;
  showCupErrors: boolean;
  showSesionesErrors: boolean;
  showRecaudoErrors: boolean;
  accountReusePrompt?: React.ReactNode;
  reuseAccountCard?: React.ReactNode;
  hideFormFields?: boolean;
};

export function MedicalRequirementsSection({
  data,
  constants,
  medicalVariables,
  onChange,
  showEntityErrors,
  showServiceErrors,
  showAuthorizationErrors,
  showConsentErrors,
  showSupportErrors,
  showCupErrors,
  showSesionesErrors,
  showRecaudoErrors,
  accountReusePrompt,
  reuseAccountCard,
  hideFormFields = false,
}: MedicalRequirementsSectionProps) {
  const entityOptions: { id: string; razon_social: string }[] =
    constants.entidades;
  const patientData = useAdmissionStore((s) => s.formData.formularioPacienteData);
  const patientIdEntidad = patientData?.idEntidad;

  const firmaBase64 = useAdmissionStore((s) => s.formData.firmaBase64);
  const firmaPoints = useAdmissionStore((s) => s.formData.firmaPoints);
  const setFirmaIds = useAdmissionStore((s) => s.setFirmaIds);

  const signatureValue: SignaturePadData | null =
    firmaBase64 && firmaPoints
      ? { dataUrl: firmaBase64, points: firmaPoints }
      : null;

  const handleSaveSignature = async (data: SignaturePadData) => {
    const pngFile = dataUrlToFile(data.dataUrl, "firma.png");
    const bioFile = jsonToFile(data.points, "biometria.json");
    const [firmaId, bioId] = await Promise.all([
      admissionService.uploadFile("firmas_asistencia", pngFile),
      admissionService.uploadFile("biometria_firmas", bioFile),
    ]);
    setFirmaIds({
      firmaBase64: data.dataUrl,
      firmaPoints: data.points,
      firmaAsistenciaArchivoId: firmaId,
      firmaAsistenciaBiometriaId: bioId,
    });
    onChange("tieneConsentimiento", true);
  };

  const handleClearSignature = () => {
    setFirmaIds(null);
    onChange("tieneConsentimiento", false);
  };

  const filteredEntityOptions = useMemo(() => {
    const filtered = entityOptions.filter((e) => e.razon_social?.toLowerCase() !== "particular");
    if (patientIdEntidad) {
      const found = filtered.find((e) => e.id === patientIdEntidad);
      return found ? [found] : filtered;
    }
    return filtered;
  }, [entityOptions, patientIdEntidad]);

  const tarifasEntityData = medicalVariables.tarifasPorEntidad.data ?? [];

  const authFileRef = useRef<File | null>(null);
  const consentFileRef = useRef<File | null>(null);

  const particularId = entityOptions.find(
    (e) => e.razon_social?.toLowerCase() === "particular",
  ) || constants.entidadParticular;

  useEffect(() => {
    if (data.esParticular && particularId && data.entidad !== particularId.id) {
      onChange("entidad", particularId.id);
      onChange("descEntidad", particularId.razon_social);
    }
  }, [data.esParticular, particularId, data.entidad, onChange]);

  const isEntityMode = !data.esParticular;
  const isEntitySelected = !data.esParticular && data.entidad !== "";

  const showConsentField = data.esTerapias;

  const serviceOptions = useMemo(() => {
    const uniqueServices = new Map<string, { codigo: string; descripcion: string }>();

    tarifasEntityData.forEach((tarifa: any) => {
      const servicio = tarifa.procedimiento?.servicio;
      if (!servicio?.codigo) return;

      if (!uniqueServices.has(servicio.codigo)) {
        uniqueServices.set(servicio.codigo, {
          codigo: servicio.codigo,
          descripcion: servicio.descripcion ?? servicio.codigo,
        });
      }
    });

    return Array.from(uniqueServices.values());
  }, [tarifasEntityData]);

  const procedimientosOptions = useMemo(() => {
    const uniqueProcedimientos = new Map<string, any>();

    tarifasEntityData.forEach((tarifa: any) => {
      const procedimiento = tarifa.procedimiento;
      if (!procedimiento?.id) return;

      if (data.tipoServicio && procedimiento.servicio?.codigo !== data.tipoServicio) {
        return;
      }

      if (!uniqueProcedimientos.has(procedimiento.id)) {
        uniqueProcedimientos.set(procedimiento.id, {
          value: procedimiento.id,
          codigo: procedimiento.codigo_interno,
          label: `${procedimiento.codigo_interno} - ${procedimiento.nombre_interno}`,
          precio: tarifa.precio ?? 0,
          tieneSesiones: Boolean(procedimiento.tiene_sesiones),
        });
      }
    });

    return Array.from(uniqueProcedimientos.values());
  }, [data.tipoServicio, tarifasEntityData]);

  const selectedProcedimiento = useMemo(() => {
    return procedimientosOptions.find(
      (option: any) => option.value === data.codigo_cups,
    );
  }, [procedimientosOptions, data.codigo_cups]);

  const showSesionesField = Boolean(selectedProcedimiento?.tieneSesiones);

  const handleValorFromProcedimiento = (procedimientoId: string) => {
    const selected = procedimientosOptions.find(
      (option: any) => option.value === procedimientoId,
    );

    const precio = selected?.precio ?? 0;
    onChange("valorUnitarioProcedimiento", precio);
    onChange("valorCopago", null);
  };

  const handleTipoRecaudoChange = (value: string) => {
    const selected = constants.tiposRecaudo?.find(
      (option: any) => option.codigo === value,
    );
    onChange("tipoRecaudo", value);
    onChange("descTipoRecaudo", selected?.descripcion ?? "");
    if (value === "05") {
      onChange("valorCopago", null);
    }
  };

  const entityOptionsValues = useMemo(
    () => entityOptions.find((e) => e.id === data.entidad)?.razon_social ?? "",
    [data.entidad, entityOptions],
  );

  return (
    <Card className="flex h-full min-h-0 w-full flex-col gap-3 border-none bg-transparent overflow-hidden">
      <CardHeader>
        <CardTitle className="text-[1rem] font-semibold text-slate-950">
          Requisitos médicos
        </CardTitle>
        <CardDescription className="text-[0.76rem] text-slate-500">
          Configuración condicional por tipo de usuario y servicio.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
        {/* Tipo de usuario */}
        <div>
          <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
            Tipo de usuario
          </Label>
          <Tabs
            value={data.esParticular ? "particular" : "entidad"}
            onValueChange={(value) => {
              if (value === "particular") {
                onChange("entidad", particularId?.id ?? "");
                onChange("descEntidad", particularId?.razon_social ?? "");
                onChange("esParticular", true);
                onChange("tipoRecaudo", "05");
                onChange("descTipoRecaudo", "No Aplica");
                onChange("valorCopago", null);
              } else {
                onChange("entidad", "");
                onChange("descEntidad", "");
                onChange("esParticular", false);
                onChange("tipoRecaudo", "05");
                onChange("descTipoRecaudo", "No Aplica");
                onChange("valorCopago", null);
              }
            }}
          >
            <TabsList className="grid h-10 w-full grid-cols-2 rounded-lg bg-slate-200/80 p-1">
              <TabsTrigger
                value="particular"
                className="rounded-md h-full text-xs text-slate-600 data-[state=active]:bg-white data-[state=active]:border data-[state=active]:border-primary data-[state=active]:text-slate-950 data-[state=active]:shadow-sm"
              >
                Particular
              </TabsTrigger>
              <TabsTrigger
                value="entidad"
                className="rounded-md h-full text-xs text-slate-600 data-[state=active]:bg-white data-[state=active]:border data-[state=active]:border-primary data-[state=active]:text-slate-950 data-[state=active]:shadow-sm"
              >
                Entidad
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Sección entidad */}
        {isEntityMode ? (
          <>
            <div className="flex flex-col">
              <div className="flex justify-between items-center">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Entidad
                </Label>
                {patientIdEntidad && (
                  <span className="text-[0.68rem] text-slate-400 font-medium">
                    Paciente con Entidad Registrada
                  </span>
                )}
              </div>
              <Select
                value={entityOptionsValues}
                onValueChange={(descripcion) => {
                  const id =
                    entityOptions.find((e) => e.razon_social === descripcion)
                      ?.id ?? "";
                  onChange("entidad", id);
                  onChange("descEntidad", descripcion);
                  onChange("esParticular", false);
                  onChange("tipoRecaudo", "05");
                  onChange("descTipoRecaudo", "No Aplica");
                  onChange("valorCopago", null);
                  onChange("valorUnitarioProcedimiento", 0);
                  onChange("codigo_cups", "");
                  onChange("descCUPS", "");
                  onChange("tieneSesiones", false);
                  onChange("cantidadSesiones", 0);
                }}
              >
                <SelectTrigger
                  className={`h-10 w-full justify-between rounded-lg px-3 text-sm font-normal text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 hover:bg-slate-50 hover:text-slate-900 ${
                    showEntityErrors
                      ? "border-yellow-500 border bg-yellow-50/30"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <SelectValue placeholder="Seleccionar" />
                </SelectTrigger>
                <SelectContent>
                  {filteredEntityOptions.map((option) => (
                    <SelectItem key={option.id} value={option.razon_social}>
                      {getEntidadLabel(option)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {accountReusePrompt}
            {reuseAccountCard}

            {!hideFormFields && isEntitySelected && isEntityMode ? (
              <>
                {/* ¿Tiene autorización física? */}
                <div className="flex flex-col">
                  <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                    ¿Tiene autorización física?
                  </Label>
                  <div
                    className={`flex h-10 select-none items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 ${
                      !isEntitySelected
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                    onClick={() => {
                      if (!isEntitySelected) return;
                      const newValue = !data.tieneSoporteFisico;
                      onChange("tieneSoporteFisico", newValue);
                      if (!newValue) onChange("tieneSoporte", false);
                    }}
                  >
                    <Checkbox
                      checked={data.tieneSoporteFisico}
                      onCheckedChange={(checked: boolean | "indeterminate") =>
                        onChange("tieneSoporteFisico", checked === true)
                      }
                      onClick={(e: MouseEvent) => e.stopPropagation()}
                      disabled={!isEntitySelected}
                    />
                    <span className="text-[0.8rem] text-slate-500">
                      Marque si el paciente cuenta con autorización física
                      previa.
                    </span>
                  </div>
                </div>

                {/* Número de autorización */}
                <div className="sm:col-span-2 grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2">
                  <div className="flex flex-col">
                    <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                      Número de autorización
                    </Label>
                    <Input
                      value={data.numAutorizacion}
                      onChange={(e) =>
                        onChange("numAutorizacion", e.target.value)
                      }
                      placeholder="AUT-98452"
                      disabled={!isEntitySelected}
                      className={`h-10 w-full rounded-lg bg-white text-sm placeholder:text-slate-400 ${
                        showAuthorizationErrors
                          ? "border-yellow-500 border bg-yellow-50/30"
                          : "border-slate-200"
                      }`}
                    />
                  </div>

                  {data.tieneSoporteFisico ? (
                    <div className="rounded-lg h-14">
                      <FilePickerCard
                        label="Soporte de autorización"
                        description=""
                        file={authFileRef.current}
                        onFileChange={async (file) => {
                          authFileRef.current = file;
                          onChange("tieneSoporte", Boolean(file));
                          if (file) {
                            try {
                              const fileId = await admissionService.uploadFile("autorizaciones", file);
                              onChange("autorizacionArchivoId", fileId);
                            } catch (error) {
                              console.error("Error uploading auth file:", error);
                            }
                          } else {
                            onChange("autorizacionArchivoId", null);
                          }
                        }}
                        required
                        compact
                        disabled={!isEntitySelected}
                        className={`rounded-lg h-full ${
                          showSupportErrors
                            ? "border-yellow-500 bg-yellow-50/30"
                            : ""
                        }`}
                      />
                    </div>
                  ) : null}
                </div>
              </>
            ) : null}
          </>
        ) : null}

        {!hideFormFields && isEntitySelected && isEntityMode ? (
          <>
            {/* Tipo de servicio y procedimiento (entidad) */}
            <div className="flex sm:flex-row flex-col gap-3">
              <div className="w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Tipo de servicio
                </Label>
                <Select
                  value={data.tipoServicio}
                  onValueChange={(value) => {
                    onChange("tipoServicio", value);
                    const desc =
                      serviceOptions.find((s) => s.codigo === value)
                        ?.descripcion ?? "";
                    onChange("descTipoServicio", desc);
                    onChange("esTerapias", desc.toLowerCase() === "terapias");
                    onChange("codigo_cups", "");
                    onChange("descCUPS", "");
                    onChange("valorUnitarioProcedimiento", 0);
                    onChange("tieneSesiones", false);
                    onChange("cantidadSesiones", 0);
                  }}
                  disabled={isEntityMode ? !isEntitySelected : false}
                >
                  <SelectTrigger
                      className="h-10 w-full justify-between rounded-lg bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50 hover:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed border-slate-200"
                  >
                    <SelectValue placeholder="Seleccionar tipo de servicio" />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceOptions.map((option) => (
                      <SelectItem key={option.codigo} value={option.codigo}>
                        {option.descripcion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Procedimiento
                </Label>
                <Select
                  value={data.codigo_cups}
                  onValueChange={(value) => {
                    onChange("codigo_cups", value);
                    const desc =
                      procedimientosOptions.find((c: any) => c.value === value)
                        ?.label ?? "";
                    onChange("descCUPS", desc);
                    handleValorFromProcedimiento(value);
                    const hasSesiones =
                      procedimientosOptions.find((c: any) => c.value === value)
                        ?.tieneSesiones ?? false;
                    onChange("tieneSesiones", hasSesiones);
                    onChange("cantidadSesiones", hasSesiones ? 1 : 0);
                    onChange("sesionesAUtilizar", hasSesiones ? 1 : 0);
                  }}
                  disabled={!data.tipoServicio || procedimientosOptions.length === 0}
                >
                  <SelectTrigger
                    className={`h-10 w-full justify-between rounded-lg bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50 hover:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed ${
                      showCupErrors
                        ? "border-yellow-500 border bg-yellow-50/30"
                        : "border-slate-200"
                    }`}
                  >
                    <SelectValue placeholder="Seleccionar procedimiento" />
                  </SelectTrigger>
                  <SelectContent>
                    {procedimientosOptions.map((option: any) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {showSesionesField ? (
              <div className="w-full sm:w-1/2">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Total Autorizadas
                </Label>
                <Input
                  type="number"
                  min={1}
                  value={data.cantidadSesiones || ""}
                  onChange={(e) =>
                    onChange(
                      "cantidadSesiones",
                      Math.max(1, Number(e.target.value || 0)),
                    )
                  }
                  placeholder="Ej: 10"
                  className={`h-10 w-full rounded-lg bg-white text-sm placeholder:text-slate-400 ${
                    showSesionesErrors
                      ? "border-yellow-500 border bg-yellow-50/30"
                      : "border-slate-200"
                  }`}
                />
              </div>
            ) : null}

            {showConsentField ? (
              <div className="shrink-0 rounded-lg">
                <FilePickerCard
                  label="Consentimiento informado"
                  description="Obligatorio para servicios de terapias."
                  file={consentFileRef.current}
                  onFileChange={async (file) => {
                    consentFileRef.current = file;
                    onChange("tieneConsentimiento", Boolean(file));
                    if (file) {
                      try {
                        const fileId = await admissionService.uploadFile("consentimientos", file);
                        onChange("consentimientoArchivoId", fileId);
                      } catch (error) {
                        console.error("Error uploading consent file:", error);
                      }
                    } else {
                      onChange("consentimientoArchivoId", null);
                    }
                  }}
                  required
                  compact
                  className={`col-span-2 rounded-lg ${
                    showConsentErrors
                      ? "border-yellow-500 bg-yellow-50/30 p-3"
                      : ""
                  }`}
                />
              </div>
            ) : null}

            {/* Tipo de recaudo — solo en modo entidad */}
            {isEntityMode ? (
              <div className="flex flex-col">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Tipo de recaudo
                </Label>
                <Select
                  value={data.tipoRecaudo || "05"}
                  onValueChange={(value) => handleTipoRecaudoChange(value)}
                  disabled={!isEntitySelected}
                >
                  <SelectTrigger
                    className={`h-10 w-full justify-between rounded-lg bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50 hover:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed ${
                      showRecaudoErrors
                        ? "border-yellow-500 border bg-yellow-50/30"
                        : "border-slate-200"
                    }`}
                  >
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    {(constants.tiposRecaudo ?? []).map(
                      (option: { codigo: string; descripcion: string }) => (
                        <SelectItem key={option.codigo} value={option.codigo}>
                          {option.descripcion}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </div>
            ) : null}
          </>
        ) : (!hideFormFields && !isEntityMode) ? (
          <>
            {/* Tipo de servicio y procedimiento (particular) */}
            <div className="flex sm:flex-row flex-col gap-3">
              <div className="w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Tipo de servicio
                </Label>
                <Select
                  value={data.tipoServicio}
                  onValueChange={(value) => {
                    onChange("tipoServicio", value);
                    const desc =
                      serviceOptions.find((s) => s.codigo === value)
                        ?.descripcion ?? "";
                    onChange("descTipoServicio", desc);
                    onChange("esTerapias", desc.toLowerCase() === "terapias");
                    onChange("codigo_cups", "");
                    onChange("descCUPS", "");
                    onChange("valorUnitarioProcedimiento", 0);
                    onChange("tieneSesiones", false);
                    onChange("cantidadSesiones", 0);
                  }}
                  disabled={isEntityMode ? !isEntitySelected : false}
                >
                  <SelectTrigger
                    className={`h-10 w-full justify-between rounded-lg bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50 hover:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed ${
                      showServiceErrors
                        ? "border-yellow-500 border bg-yellow-50/30"
                        : "border-slate-200"
                    }`}
                  >
                    <SelectValue placeholder="Seleccionar tipo de servicio" />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceOptions.map((option) => (
                      <SelectItem key={option.codigo} value={option.codigo}>
                        {option.descripcion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-full">
                <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                  Procedimiento
                </Label>
                <Select
                  value={data.codigo_cups}
                  onValueChange={(value) => {
                    onChange("codigo_cups", value);
                    const desc =
                      procedimientosOptions.find((c: any) => c.value === value)
                        ?.label ?? "";
                    onChange("descCUPS", desc);
                    handleValorFromProcedimiento(value);
                    const hasSesiones =
                      procedimientosOptions.find((c: any) => c.value === value)
                        ?.tieneSesiones ?? false;
                    onChange("tieneSesiones", hasSesiones);
                    onChange("cantidadSesiones", hasSesiones ? 1 : 0);
                    onChange("sesionesAUtilizar", hasSesiones ? 1 : 0);
                  }}
                  disabled={!data.tipoServicio || procedimientosOptions.length === 0}
                >
                  <SelectTrigger
                    className={`h-10 w-full justify-between rounded-lg bg-white px-3 text-sm font-normal text-slate-900 hover:bg-slate-50 hover:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed ${
                      showCupErrors
                        ? "border-yellow-500 border bg-yellow-50/30"
                        : "border-slate-200"
                    }`}
                  >
                    <SelectValue placeholder="Seleccionar procedimiento" />
                  </SelectTrigger>
                  <SelectContent>
                    {procedimientosOptions.map((option: any) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {showConsentField ? (
              <div className="shrink-0 rounded-lg">
                <FilePickerCard
                  label="Consentimiento informado"
                  description="Obligatorio para servicios de terapias."
                  file={consentFileRef.current}
                  onFileChange={async (file) => {
                    consentFileRef.current = file;
                    onChange("tieneConsentimiento", Boolean(file));
                    if (file) {
                      try {
                        const fileId = await admissionService.uploadFile("consentimientos", file);
                        onChange("consentimientoArchivoId", fileId);
                      } catch (error) {
                        console.error("Error uploading consent file:", error);
                      }
                    } else {
                      onChange("consentimientoArchivoId", null);
                    }
                  }}
                  required
                  compact
                  className={`col-span-2 rounded-lg ${
                    showConsentErrors
                      ? "border-yellow-500 bg-yellow-50/30 p-3"
                      : ""
                  }`}
                />
              </div>
            ) : null}
          </>
        ) : null}

        <WacomSignaturePad
          onSave={handleSaveSignature}
          onClear={handleClearSignature}
          value={signatureValue}
          label="Firma del paciente"
        />
      </CardContent>
    </Card>
  );
}
