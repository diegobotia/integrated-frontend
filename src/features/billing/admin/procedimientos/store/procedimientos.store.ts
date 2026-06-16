import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  ProcedimientosAction,
  ProcedimientosContextState,
  ProcedimientosFormData,
  ProcedimientosStore,
  ProcedimientosListState,
} from "../types/procedimientos-context.types";

const TOTAL_STEPS = 3;

/* =========================
   FORM DATA HELPERS
========================= */
const getEmptyFormData = (): ProcedimientosFormData => ({
  // Step 0: Clasificación Normativa
  clasificacionNormativaData: {
    cupsSeleccionado: null,
    cod_servicio: "",
  },

  // Step 1: Detalles
  detallesProcedimientoData: {
    codigoInterno: "",
    nombreInterno: "",
    detalles: "",
    tieneSesiones: false,
    requiereConsentimiento: false,
  },

  // Step 2: Tarifas
  tarifasPorEntidadData: {
    tarifas: [],
  },
});

const getEmptyListState = (): ProcedimientosListState => ({
  procedimientos: [],
  procedimientosLoading: false,
  procedimientosError: null,
});

/* =========================
   STATE FACTORY
========================= */
const createInitialState = (): ProcedimientosContextState & ProcedimientosListState => ({
  // Wizard state
  formData: getEmptyFormData(),
  validations: {},
  completedSteps: new Set(),
  currentStep: 0,
  isLoading: false,
  error: null,

  // List state
  ...getEmptyListState(),
});

/* =========================
   REDUCER
========================= */
function applyAction(
  state: ProcedimientosContextState & ProcedimientosListState,
  action: ProcedimientosAction
): ProcedimientosContextState & ProcedimientosListState {
  switch (action.type) {
    /* Step 0 */
    case "SET_CLASIFICACION_NORMATIVA_DATA":
      return {
        ...state,
        formData: {
          ...state.formData,
          clasificacionNormativaData: {
            ...state.formData.clasificacionNormativaData,
            ...action.payload,
          },
        },
      };

    /* Step 1 */
    case "SET_DETALLES_PROCEDIMIENTO_DATA":
      return {
        ...state,
        formData: {
          ...state.formData,
          detallesProcedimientoData: {
            ...state.formData.detallesProcedimientoData,
            ...action.payload,
          },
        },
      };

    /* Step 2 */
    case "SET_TARIFAS_POR_ENTIDAD_DATA":
      return {
        ...state,
        formData: {
          ...state.formData,
          tarifasPorEntidadData: {
            ...state.formData.tarifasPorEntidadData,
            ...action.payload,
          },
        },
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
export const useProcedimientosStore = create<ProcedimientosStore>()(
  persist(
    (set, get) => ({
      ...createInitialState(),

      /* ── WIZARD FORM SETTERS ── */
      setClasificacionNormativaData: (data) =>
        set((state) => ({
          ...state,
          formData: {
            ...state.formData,
            clasificacionNormativaData: {
              ...state.formData.clasificacionNormativaData,
              ...data,
            },
          },
        })),

      setDetallesProcedimientoData: (data) =>
        set((state) => ({
          ...state,
          formData: {
            ...state.formData,
            detallesProcedimientoData: {
              ...state.formData.detallesProcedimientoData,
              ...data,
            },
          },
        })),

      setTarifasPorEntidadData: (data) =>
        set((state) => ({
          ...state,
          formData: {
            ...state.formData,
            tarifasPorEntidadData: {
              ...state.formData.tarifasPorEntidadData,
              ...data,
            },
          },
        })),

      /* ── WIZARD NAVIGATION ── */
      goToStep: (step) => {
        if (step >= 0 && step < TOTAL_STEPS) {
          set((state) => ({
            ...state,
            currentStep: step,
          }));
        }
      },

      nextStep: () => {
        set((state) => ({
          ...state,
          completedSteps: new Set([...state.completedSteps, state.currentStep]),
          currentStep: Math.min(state.currentStep + 1, TOTAL_STEPS - 1),
        }));
      },

      prevStep: () => {
        const prev = Math.max(0, get().currentStep - 1);
        set((state) => ({
          ...state,
          currentStep: prev,
        }));
      },

      validateAndAdvance: () => {
        if (get().canAdvance()) {
          get().nextStep();
          return true;
        }
        return false;
      },

      /* ── VALIDATION ── */
      isStepValid: (step) => get().validations[step]?.isValid ?? false,
      isStepCompleted: (step) => get().completedSteps.has(step),

      canAdvance: () => {
        // TODO: Implement Zod validation
        // For now, always allow advance
        return true;
      },

      /* ── LIST SETTERS ── */
      setProcedimientos: (procedimientos) =>
        set((state) => ({
          ...state,
          procedimientos,
        })),

      setListLoading: (loading) =>
        set((state) => ({
          ...state,
          procedimientosLoading: loading,
        })),

      setListError: (error) =>
        set((state) => ({
          ...state,
          procedimientosError: error,
        })),

      /* ── GENERAL ── */
      resetForm: () => {
        useProcedimientosStore.persist.clearStorage();
        set(createInitialState());
      },

      dispatch: (action) => {
        set((state) => applyAction(state, action));
      },
    }),
    {
      name: "procedimientos_form_data",

      partialize: (state) => {
        // Only persist wizard form data if there's at least one CUPS selected or code entered
        const hasCups =
          state.formData.clasificacionNormativaData.cupsSeleccionado !== null;
        const hasCode =
          state.formData.detallesProcedimientoData.codigoInterno.length > 0;

        if (!hasCups && !hasCode) return {};

        return {
          formData: state.formData,
          currentStep: state.currentStep,
          completedSteps: state.completedSteps,
        };
      },

      onRehydrateStorage: () => (state) => {
        if (state) {
          // Convert completedSteps back to Set after hydration
          state.completedSteps = new Set(
            (state.completedSteps as unknown as number[]) || []
          );
          // Merge with empty form data to ensure all fields exist
          state.formData = {
            ...getEmptyFormData(),
            ...state.formData,
          };
        }
      },
    }
  )
);

export type { ProcedimientosStore };
