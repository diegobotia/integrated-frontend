import type {
  FormularioClasificacionNormativa,
  FormularioDetallesProcedimiento,
  FormularioTarifasPorEntidad,
} from "./form.types";

// ── Procedimientos Form Data ───────────────────────────────────────────────────

export interface ProcedimientosFormData {
  // Step 0: Clasificación Normativa
  clasificacionNormativaData: FormularioClasificacionNormativa;

  // Step 1: Detalles
  detallesProcedimientoData: FormularioDetallesProcedimiento;

  // Step 2: Tarifas
  tarifasPorEntidadData: FormularioTarifasPorEntidad;
}

// ── Validation State ───────────────────────────────────────────────────────────

export interface StepValidation {
  isValid: boolean;
  errors: Record<string, string>;
}

export type StepValidationMap = Record<number, StepValidation>;

// ── Context Actions ───────────────────────────────────────────────────────────

export type ProcedimientosAction =
  | {
      type: "SET_CLASIFICACION_NORMATIVA_DATA";
      payload: Partial<FormularioClasificacionNormativa>;
    }
  | {
      type: "SET_DETALLES_PROCEDIMIENTO_DATA";
      payload: Partial<FormularioDetallesProcedimiento>;
    }
  | {
      type: "SET_TARIFAS_POR_ENTIDAD_DATA";
      payload: Partial<FormularioTarifasPorEntidad>;
    }
  | { type: "SET_STEP"; payload: number }
  | { type: "COMPLETE_CURRENT_STEP" }
  | { type: "VALIDATE_STEP"; payload: { step: number; validation: StepValidation } }
  | { type: "RESET_FORM" };

// ── Context State ──────────────────────────────────────────────────────────────

export interface ProcedimientosContextState {
  formData: ProcedimientosFormData;
  validations: StepValidationMap;
  completedSteps: Set<number>;
  currentStep: number;
  isLoading: boolean;
  error: string | null;
}

// ── Procedimientos List State ──────────────────────────────────────────────────

export interface ProcedimientosListState {
  procedimientos: any[]; // TODO: Define Procedimiento type from DB
  procedimientosLoading: boolean;
  procedimientosError: string | null;
}

// ── Full Store State ───────────────────────────────────────────────────────────

export interface ProcedimientosStoreState
  extends ProcedimientosContextState,
    ProcedimientosListState {}

// ── Store Methods ──────────────────────────────────────────────────────────────

export interface ProcedimientosStore extends ProcedimientosStoreState {
  // Wizard form methods
  setClasificacionNormativaData: (
    data: Partial<FormularioClasificacionNormativa>
  ) => void;
  setDetallesProcedimientoData: (
    data: Partial<FormularioDetallesProcedimiento>
  ) => void;
  setTarifasPorEntidadData: (data: Partial<FormularioTarifasPorEntidad>) => void;

  // Wizard navigation
  goToStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  validateAndAdvance: () => boolean;

  // Validation
  isStepValid: (step: number) => boolean;
  isStepCompleted: (step: number) => boolean;
  canAdvance: () => boolean;

  // List methods
  setProcedimientos: (procedimientos: any[]) => void;
  setListLoading: (loading: boolean) => void;
  setListError: (error: string | null) => void;

  // General
  resetForm: () => void;
  dispatch: (action: ProcedimientosAction) => void;
}
