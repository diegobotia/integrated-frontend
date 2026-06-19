"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { WacomSignaturePad } from "@/components/shared/wacom/WacomSignaturePad";
import type { SignaturePadData } from "@/components/shared/wacom/WacomSignaturePad";
import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";
import { admissionService, dataUrlToFile, jsonToFile } from "@/shared/services/admissionService";

type StepFirmaProps = {
  validationErrors?: string[];
};

export function StepFirma({ validationErrors = [] }: StepFirmaProps) {
  const firmaBase64 = useAdmissionStore((s) => s.formData.firmaBase64);
  const firmaPoints = useAdmissionStore((s) => s.formData.firmaPoints);
  const setFirmaIds = useAdmissionStore((s) => s.setFirmaIds);
  const setFormularioPacienteRequisitosMedicosData = useAdmissionStore(
    (s) => s.setFormularioPacienteRequisitosMedicosData,
  );
  
  const isReuse = useAdmissionStore(
    (s) => s.accountDecision === "reuse" && Boolean(s.selectedMedicalAccountId),
  );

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
    setFormularioPacienteRequisitosMedicosData({ tieneConsentimiento: true });
  };

  const handleClearSignature = () => {
    setFirmaIds(null);
    setFormularioPacienteRequisitosMedicosData({ tieneConsentimiento: false });
  };

  const hasValidationError = validationErrors.includes("tieneConsentimiento");

  return (
    <div className="flex h-full w-full min-h-0 items-start justify-center">
      <Card className="flex h-full min-h-0 w-full flex-col gap-3 border-none bg-transparent overflow-hidden">
        <CardContent className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
          <div className="flex flex-col gap-3">
            <WacomSignaturePad
              onSave={handleSaveSignature}
              onClear={handleClearSignature}
              value={signatureValue}
              label="Firma del paciente"
            />
            {hasValidationError && (
              <p className="text-xs font-medium text-yellow-600 bg-yellow-50 border border-yellow-200 rounded px-2.5 py-1.5 mt-1">
                La firma del paciente es obligatoria para continuar con la admisión.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
