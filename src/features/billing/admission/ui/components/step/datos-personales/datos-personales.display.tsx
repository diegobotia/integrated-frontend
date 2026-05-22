"use client";

import { useState, useEffect } from "react";
import { useDatosPersonalesLogic } from "@/features/billing/admission/hooks/step/datos-personales/useDatosPersonalesLogic";
import { useAdmissionStore } from "@/features/billing/admission/store/admission.store";
import { PersonalDataSection } from "./datos-personales.section";

type StepDatosPersonalesProps = {
  validationErrors?: string[];
};

/**
 * Step 1: Personal Data
 * Edit and confirm patient personal information
 */
export function StepDatosPersonales({ validationErrors = [] }: StepDatosPersonalesProps) {
  const logica = useDatosPersonalesLogic();
  const [isEditing, setIsEditing] = useState(false);
  
  // Get estadoBusqueda from store to detect if patient was found
  const estadoBusqueda = useAdmissionStore((s) => s.formData.estadoBusqueda);
  
  // Auto-lock fields if patient was found
  useEffect(() => {
    if (estadoBusqueda === "found") {
      setIsEditing(true);
    }
  }, [estadoBusqueda]);

  const parseFecha = (fechaStr: string | undefined): Date | undefined => {
    if (!fechaStr) return undefined;
    const [year, month, day] = fechaStr.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  const currentFecha = parseFecha(logica.personalData.fechaNacimiento);

  const handleFechaNacimientoChange = (date: Date | undefined) => {
    if (!date) {
      logica.updateField("fechaNacimiento", "");
      return;
    }

    const formatted = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

    logica.updateField("fechaNacimiento", formatted);
  };

  return (
    <div className="flex h-full w-full min-h-0 items-start justify-center">
      <PersonalDataSection
        data={logica.personalData}
        onChange={logica.updateField}
        setAcompañante={logica.setAcompañante}
        selectContactoExistente={logica.selectContactoExistente}
        fechaNacimiento={currentFecha}
        onFechaNacimientoChange={handleFechaNacimientoChange}
        locked={isEditing}
        onToggleEdit={() => setIsEditing((prev) => !prev)}
        validationErrors={validationErrors}
        constants={logica.options}
        contactosPrevios={logica.contactosPrevios}
      />
    </div>
  );
}