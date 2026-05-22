import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";

/**
 * Encapsulates all logic for the resumen (summary) section
 *
 * Handles:
 * - Computing summary data from form state
 * - Formatting data for display
 * - Read-only presentation logic
 */
export function useResumenLogic() {
  const summaryData = useAdmissionStore(
    (s) => s.formData,
  );

  return {
    formData: summaryData,
  };
}
