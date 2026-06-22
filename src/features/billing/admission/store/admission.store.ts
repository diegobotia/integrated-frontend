import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LookupStatus } from "@/features/billing/admission/types/domain";
import {
  emptyPatientMap,
  emptyRecaudoMap,
  emptyRequisitosMedicosMap,
} from "@/features/billing/admission/types/patient-constants";
import type {
  AdmissionAction,
  AdmissionContextState,
  AdmissionFormData,
} from "../types/admission-context.types";
import {
  FormularioPacienteData,
  FormularioPacienteRequisitosMedicosData,
  FormularioRecaudoData,
} from "../types/form.types";
import type { SignaturePoint } from "@/shared/hooks/useWacomTablet";
import { getZodStepValidationErrors } from "../utils/validations/admission.validations";

const TOTAL_STEPS = 6;

/* =========================
   FORM DATA HELPERS
========================= */
const getEmptyFormData = (): AdmissionFormData => ({
  // Step 0
  tipoIdentificacion: "",
  documento: "",
  pacienteId: "",
  estadoBusqueda: "idle",

  // Step 1
  formularioPacienteData: { ...emptyPatientMap },

  // Step 2
  formularioPacienteRequisitosMedicosData: { ...emptyRequisitosMedicosMap },

  // Step 3
  formularioRecaudoData: { ...emptyRecaudoMap },

  // Signature
  firmaBase64: null,
  firmaPoints: null,
  firmaAsistenciaArchivoId: null,
  firmaAsistenciaBiometriaId: null,
});

/* =========================
   STATE FACTORY
========================= */
const createInitialState = (): AdmissionContextState => ({
  formData: getEmptyFormData(),
  validations: {},
  completedSteps: new Set(),
  currentStep: 0,
  isLoading: false,
  error: null,
  openMedicalAccounts: [],
  selectedMedicalAccountId: null,
  accountDecision: null,
  accountLookupStatus: "idle",
  appointments: [],
  selectedAppointmentId: null,
  appointmentDecision: null,
  uploadedFiles: {},
});

/* =========================
   REDUCER
========================= */
function applyAction(
  state: AdmissionContextState,
  action: AdmissionAction,
): AdmissionContextState {
  switch (action.type) {
    /* Step 0 */
    case "SET_DOCUMENTO":
      return {
        ...state,
        formData: { ...state.formData, documento: action.payload },
      };

    case "SET_PACIENTE_ID":
      return {
        ...state,
        formData: { ...state.formData, pacienteId: action.payload },
      };

    case "SET_TIPO_IDENTIFICACION":
      return {
        ...state,
        formData: { ...state.formData, tipoIdentificacion: action.payload },
      };

    case "SET_ESTADO_BUSQUEDA":
      return {
        ...state,
        formData: { ...state.formData, estadoBusqueda: action.payload },
      };

    /* Step 1 */
    case "SET_FORMULARIO_PACIENTE_DATA":
      return {
        ...state,
        formData: {
          ...state.formData,
          formularioPacienteData: {
            ...state.formData.formularioPacienteData,
            ...action.payload,
          },
        },
      };

    /* Step 2 */
    case "SET_FORMULARIO_PACIENTE_REQUISITOS_MEDICOS_DATA":
      return {
        ...state,
        formData: {
          ...state.formData,
          formularioPacienteRequisitosMedicosData: {
            ...state.formData.formularioPacienteRequisitosMedicosData,
            ...action.payload,
          },
        },
      };

    case "SET_FORMULARIO_RECAUDO_DATA":
      return {
        ...state,
        formData: {
          ...state.formData,
          formularioRecaudoData: {
            ...state.formData.formularioRecaudoData,
            ...action.payload,
          },
        },
      };

    case "SET_OPEN_MEDICAL_ACCOUNTS":
      return {
        ...state,
        openMedicalAccounts: action.payload,
      };

    case "SET_SELECTED_MEDICAL_ACCOUNT_ID":
      return {
        ...state,
        selectedMedicalAccountId: action.payload,
      };

    case "SET_ACCOUNT_DECISION":
      return {
        ...state,
        accountDecision: action.payload,
      };

    case "SET_ACCOUNT_LOOKUP_STATUS":
      return {
        ...state,
        accountLookupStatus: action.payload,
      };

    case "SET_APPOINTMENTS":
      return {
        ...state,
        appointments: action.payload,
      };

    case "SET_SELECTED_APPOINTMENT_ID":
      return {
        ...state,
        selectedAppointmentId: action.payload,
      };

    case "SET_APPOINTMENT_DECISION":
      return {
        ...state,
        appointmentDecision: action.payload,
      };

    case "SET_FIRMA_IDS":
      return {
        ...state,
        formData: {
          ...state.formData,
          firmaBase64: action.payload?.firmaBase64 ?? null,
          firmaPoints: action.payload?.firmaPoints ?? null,
          firmaAsistenciaArchivoId: action.payload?.firmaAsistenciaArchivoId ?? null,
          firmaAsistenciaBiometriaId: action.payload?.firmaAsistenciaBiometriaId ?? null,
        },
      };

    case "SET_UPLOADED_FILE":
      if (!action.payload.file) {
        const nextFiles = { ...state.uploadedFiles };
        delete nextFiles[action.payload.id];
        return {
          ...state,
          uploadedFiles: nextFiles,
        };
      }
      return {
        ...state,
        uploadedFiles: {
          ...state.uploadedFiles,
          [action.payload.id]: action.payload.file,
        },
      };

    case "CLEAR_UPLOADED_FILES":
      return {
        ...state,
        uploadedFiles: {},
      };

    /* Flow control */
    case "SET_STEP":
      return {
        ...state,
        currentStep: action.payload,
      };

    case "COMPLETE_CURRENT_STEP":
      return {
        ...state,
        completedSteps: new Set([...state.completedSteps, state.currentStep]),
        currentStep: Math.min(state.currentStep + 1, TOTAL_STEPS - 1),
      };

    case "VALIDATE_STEP":
      return {
        ...state,
        validations: {
          ...state.validations,
          [action.payload.step]: action.payload.validation,
        },
      };

    case "RESET_FORM":
      return createInitialState();

    default:
      return state;
  }
}

/* =========================
   STORE
========================= */
type AdmissionStore = AdmissionContextState & {
  setDocumento: (value: string) => void;
  setTipoIdentificacion: (value: string) => void;
  setEstadoBusqueda: (value: LookupStatus) => void;
  setPacienteId: (value: string) => void;
  setFormularioPacienteData: (data: Partial<FormularioPacienteData>) => void;
  setFormularioPacienteRequisitosMedicosData: (
    data: Partial<FormularioPacienteRequisitosMedicosData>,
  ) => void;
  setFormularioRecaudoData: (data: Partial<FormularioRecaudoData>) => void;
  setOpenMedicalAccounts: (accounts: AdmissionContextState["openMedicalAccounts"]) => void;
  setSelectedMedicalAccountId: (accountId: string | null) => void;
  setAccountDecision: (decision: AdmissionContextState["accountDecision"]) => void;
  setAccountLookupStatus: (status: AdmissionContextState["accountLookupStatus"]) => void;
  setAppointments: (appointments: AdmissionContextState["appointments"]) => void;
  setSelectedAppointmentId: (appointmentId: string | null) => void;
  setAppointmentDecision: (decision: AdmissionContextState["appointmentDecision"]) => void;
  setFirmaIds: (data: { firmaBase64: string; firmaPoints: SignaturePoint[]; firmaAsistenciaArchivoId: string; firmaAsistenciaBiometriaId: string } | null) => void;
  setUploadedFile: (id: string, file: File | null) => void;
  clearUploadedFiles: () => void;

  reset: () => void;
  dispatch: (action: AdmissionAction) => void;

  isStepValid: (step: number) => boolean;
  isStepCompleted: (step: number) => boolean;
  canAdvance: () => boolean;

  goToStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  validateAndAdvance: () => boolean;
};

export const useAdmissionStore = create<AdmissionStore>()(
  persist(
    (set, get) => ({
      ...createInitialState(),

      /* setters */
      setDocumento: (value) =>
        get().dispatch({ type: "SET_DOCUMENTO", payload: value }),

      setTipoIdentificacion: (value) =>
        get().dispatch({ type: "SET_TIPO_IDENTIFICACION", payload: value }),

      setEstadoBusqueda: (value) =>
        get().dispatch({ type: "SET_ESTADO_BUSQUEDA", payload: value }),

      setPacienteId: (value) =>
        get().dispatch({ type: "SET_PACIENTE_ID", payload: value }),

      setFormularioPacienteData: (data) =>
        get().dispatch({
          type: "SET_FORMULARIO_PACIENTE_DATA",
          payload: data,
        }),

      setFormularioPacienteRequisitosMedicosData: (data) =>
        get().dispatch({
          type: "SET_FORMULARIO_PACIENTE_REQUISITOS_MEDICOS_DATA",
          payload: data,
        }),

      setFormularioRecaudoData: (data) =>
        get().dispatch({
          type: "SET_FORMULARIO_RECAUDO_DATA",
          payload: data,
        }),

      setOpenMedicalAccounts: (accounts) =>
        get().dispatch({
          type: "SET_OPEN_MEDICAL_ACCOUNTS",
          payload: accounts,
        }),

      setSelectedMedicalAccountId: (accountId) =>
        get().dispatch({
          type: "SET_SELECTED_MEDICAL_ACCOUNT_ID",
          payload: accountId,
        }),

      setAccountDecision: (decision) =>
        get().dispatch({
          type: "SET_ACCOUNT_DECISION",
          payload: decision,
        }),

      setAccountLookupStatus: (status) =>
        get().dispatch({
          type: "SET_ACCOUNT_LOOKUP_STATUS",
          payload: status,
        }),

      setAppointments: (appointments) =>
        get().dispatch({
          type: "SET_APPOINTMENTS",
          payload: appointments,
        }),

      setSelectedAppointmentId: (appointmentId) =>
        get().dispatch({
          type: "SET_SELECTED_APPOINTMENT_ID",
          payload: appointmentId,
        }),

      setAppointmentDecision: (decision) =>
        get().dispatch({
          type: "SET_APPOINTMENT_DECISION",
          payload: decision,
        }),

      setFirmaIds: (data) =>
        get().dispatch({
          type: "SET_FIRMA_IDS",
          payload: data,
        }),

      setUploadedFile: (id, file) =>
        get().dispatch({
          type: "SET_UPLOADED_FILE",
          payload: { id, file },
        }),

      clearUploadedFiles: () =>
        get().dispatch({
          type: "CLEAR_UPLOADED_FILES",
        }),

      /* reset limpio */
      reset: () => {
        useAdmissionStore.persist.clearStorage();
        set(createInitialState());
      },

      /* reducer */
      dispatch: (action) => {
        set((state) => applyAction(state, action));
      },

      /* selectors */
      isStepValid: (step) => get().validations[step]?.isValid ?? false,
      isStepCompleted: (step) => get().completedSteps.has(step),

      canAdvance: () => {
        const { currentStep, formData } = get();
        return getZodStepValidationErrors(currentStep, formData).length === 0;
      },

      /* navigation */
      goToStep: (step) => {
        if (step >= 0 && step < TOTAL_STEPS) {
          get().dispatch({ type: "SET_STEP", payload: step });
        }
      },

      nextStep: () => {
        get().dispatch({ type: "COMPLETE_CURRENT_STEP" });
      },

      prevStep: () => {
        const prev = Math.max(0, get().currentStep - 1);
        get().dispatch({ type: "SET_STEP", payload: prev });
      },

      validateAndAdvance: () => {
        if (get().canAdvance()) {
          get().dispatch({ type: "COMPLETE_CURRENT_STEP" });
          return true;
        }
        return false;
      },
    }),
    {
      name: "admission_form_data",

      partialize: (state) => {
        if (!state.formData.documento) return {};

        return {
          formData: state.formData,
          selectedAppointmentId: state.selectedAppointmentId,
          accountDecision: state.accountDecision,
          selectedMedicalAccountId: state.selectedMedicalAccountId,
        };
      },

      onRehydrateStorage: () => (state) => {
        if (state) {
          state.completedSteps = new Set(
            (state.completedSteps as unknown as number[]) || [],
          );
          state.formData = {
            ...getEmptyFormData(),
            ...state.formData,
          };
        }
      },
    },
  ),
);

export type { AdmissionStore };
