"use client";

import { useResumenLogic } from "@/features/billing/admission/hooks/step/resumen/useResumenLogic";
import ResumenSection from "./resumen.section";

type StepResumenProps = {
  shouldSkipRecaudo: boolean;
};

/**
 * Step 4: Summary (Read-Only)
 * Display complete form summary for final review
 */
export function StepResumen({ shouldSkipRecaudo }: StepResumenProps) {
  const logica = useResumenLogic();

  return (
    <div className="flex h-full w-full min-h-0 flex-col gap-2 p-6 py-3 overflow-hidden">
      <ResumenSection formData={logica.formData} shouldSkipRecaudo={shouldSkipRecaudo} />
    </div>
  );
}
