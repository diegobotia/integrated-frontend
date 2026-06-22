import type { LookupStatus } from "@/features/billing/admission/types/domain";
import type { FormularioPacienteData, FormularioPacienteRequisitosMedicosData, FormularioRecaudoData } from "./form.types";
import type { SignaturePoint } from "@/shared/hooks/useWacomTablet";

// ── Admission Form Data ────────────────────────────────────────────────────────

export interface AdmissionFormData {
  // Step 0: Búsqueda
  tipoIdentificacion: string; // codigo del tipo de identificación
  documento: string; // número de identificación
  pacienteId: string; // id del paciente cuando existe

  // Step 1: Datos Personales
  estadoBusqueda: LookupStatus; // Estado del lookup (búsqueda de paciente)
  formularioPacienteData: FormularioPacienteData; // Datos del formulario del Step 1

  // Step 2: Requisitos Médicos
  formularioPacienteRequisitosMedicosData: FormularioPacienteRequisitosMedicosData;

  // Step 2: Recaudo
  formularioRecaudoData: FormularioRecaudoData;

  // Signature
  firmaBase64: string | null;
  firmaPoints: SignaturePoint[] | null;
  firmaAsistenciaArchivoId: string | null;
  firmaAsistenciaBiometriaId: string | null;
}

export type MedicalAccountStatus = "abierta" | "cerrada" | "cancelada" | "facturada";

export type MedicalAccount = {
  id: string;
  id_paciente: string;
  id_entidad: string;
  id_autorizacion: string | null;
  fecha_apertura: string;
  estado: MedicalAccountStatus;
  entidad?: { id: string; razon_social: string } | null;
  autorizacion?: {
    id: string;
    num_autorizacion: string;
    cantidad_autorizada: number;
    cantidad_utilizada: number;
  } | null;
};

export type AppointmentSummary = {
  id: string;
  patient_id: string;
  appointment_date: string;
  appointment_time: string;
  appointment_type: string;
  specialty: string | null;
  doctor_id: string;
  doctor_name: string;
  sede_id: number;
  status: string;
};

export type AccountDecision = "reuse" | "new" | null;
export type AccountLookupStatus = "idle" | "loading" | "error" | "success";
export type AppointmentDecision = "use" | "skip" | null;

// ── Validation State ───────────────────────────────────────────────────────────

export interface StepValidation {
  isValid: boolean;
  errors: Record<string, string>;
}

export type StepValidationMap = Record<number, StepValidation>;

// ── Context Actions ───────────────────────────────────────────────────────────

export type AdmissionAction =
  | { type: "SET_TIPO_IDENTIFICACION"; payload: AdmissionFormData["tipoIdentificacion"] }
  | { type: "SET_DOCUMENTO"; payload: AdmissionFormData["documento"] }
  | { type: "SET_PACIENTE_ID"; payload: AdmissionFormData["pacienteId"] }
  | { type: "SET_ESTADO_BUSQUEDA"; payload: AdmissionFormData["estadoBusqueda"] }
  | { type: "SET_FORMULARIO_PACIENTE_DATA"; payload: Partial<AdmissionFormData["formularioPacienteData"]> }
  | { type: "SET_FORMULARIO_PACIENTE_REQUISITOS_MEDICOS_DATA"; payload: Partial<AdmissionFormData["formularioPacienteRequisitosMedicosData"]> }
  | { type: "SET_FORMULARIO_RECAUDO_DATA"; payload: Partial<AdmissionFormData["formularioRecaudoData"]> }
  | { type: "SET_OPEN_MEDICAL_ACCOUNTS"; payload: MedicalAccount[] }
  | { type: "SET_SELECTED_MEDICAL_ACCOUNT_ID"; payload: string | null }
  | { type: "SET_ACCOUNT_DECISION"; payload: AccountDecision }
  | { type: "SET_ACCOUNT_LOOKUP_STATUS"; payload: AccountLookupStatus }
  | { type: "SET_APPOINTMENTS"; payload: AppointmentSummary[] }
  | { type: "SET_SELECTED_APPOINTMENT_ID"; payload: string | null }
  | { type: "SET_APPOINTMENT_DECISION"; payload: AppointmentDecision }
  | { type: "SET_FIRMA_IDS"; payload: { firmaBase64: string; firmaPoints: SignaturePoint[]; firmaAsistenciaArchivoId: string; firmaAsistenciaBiometriaId: string } | null }
  | { type: "SET_UPLOADED_FILE"; payload: { id: string; file: File | null } }
  | { type: "CLEAR_UPLOADED_FILES" }
  | { type: "SET_STEP"; payload: number }
  | { type: "COMPLETE_CURRENT_STEP" }
  | { type: "VALIDATE_STEP"; payload: { step: number; validation: StepValidation } }
  | { type: "COMPLETE_STEP"; payload: number }
  | { type: "RESET_FORM" };

// ── Context State ──────────────────────────────────────────────────────────────

export interface AdmissionContextState {
  formData: AdmissionFormData;
  validations: StepValidationMap;
  completedSteps: Set<number>;
  currentStep: number;
  isLoading: boolean;
  error: string | null;
  openMedicalAccounts: MedicalAccount[];
  selectedMedicalAccountId: string | null;
  accountDecision: AccountDecision;
  accountLookupStatus: AccountLookupStatus;
  appointments: AppointmentSummary[];
  selectedAppointmentId: string | null;
  appointmentDecision: AppointmentDecision;
  uploadedFiles: Record<string, File>;
}

// ── Context Value ──────────────────────────────────────────────────────────────

export interface AdmissionContextValue extends AdmissionContextState {
  dispatch: (action: AdmissionAction) => void;
  isStepValid: (step: number) => boolean;
  isStepCompleted: (step: number) => boolean;
  canAdvance: () => boolean;
  goToStep: (step: number) => void;
  validateAndAdvance: () => boolean;
  resetForm: () => void;
}
