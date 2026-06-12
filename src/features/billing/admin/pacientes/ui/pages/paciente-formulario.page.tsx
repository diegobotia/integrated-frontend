"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "@/components/ui/sonner";
import { Loader2 } from "lucide-react";
import { PacienteForm } from "../components/paciente-form";
import { pacientesService } from "../../service/pacientes.service";
import type { Paciente, PacienteFormValues } from "../../types/pacientes.types";

export function PacienteFormularioPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const patientId = searchParams.get("id");
  const mode = patientId ? "edit" : "create";

  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [loadingPatient, setLoadingPatient] = useState(!!patientId);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!patientId) return;

    setLoadingPatient(true);
    pacientesService
      .getPacienteById(patientId)
      .then((data) => {
        if (!data) {
          toast.error("Paciente no encontrado.");
          router.push("/pacientes");
          return;
        }
        setPaciente(data);
      })
      .catch((error) => {
        console.error("Error loading patient data:", error);
        toast.error("Error al cargar los datos del paciente.");
        router.push("/pacientes");
      })
      .finally(() => {
        setLoadingPatient(false);
      });
  }, [patientId]);

  const handleSubmit = async (values: PacienteFormValues) => {
    setIsSaving(true);
    try {
      if (mode === "edit" && patientId) {
        await pacientesService.updatePaciente(patientId, values);
        toast.success("Paciente actualizado correctamente.");
      } else {
        await pacientesService.createPaciente(values);
        toast.success("Paciente creado correctamente.");
      }
      router.push("/pacientes");
    } catch (error: any) {
      console.error("Error saving patient:", error);
      toast.error(error?.message ?? "No se pudo guardar la información del paciente.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    router.push("/pacientes");
  };

  if (loadingPatient) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-slate-500">Cargando datos del paciente...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 lg:px-6 flex-1">
      
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <h1 className="text-xl font-bold tracking-tight text-slate-950">
            {mode === "edit" ? "Editar Paciente" : "Registrar Paciente"}
          </h1>
          <p className="max-w-2xl text-sm text-slate-500">
            {mode === "edit"
              ? "Actualiza la información personal, de contacto y residencia del paciente."
              : "Completa el formulario para registrar un nuevo paciente en el sistema."}
          </p>
        </div>
        <button
          type="button"
          onClick={handleCancel}
          className="text-sm font-medium text-slate-600 hover:text-slate-900 border border-slate-200 px-3 py-1.5 rounded-lg bg-white shadow-sm"
        >
          Volver
        </button>
      </div>

      {/* Form Card */}
      <div className="flex-1">
        <PacienteForm
          mode={mode}
          initialData={paciente}
          onSubmit={handleSubmit}
          isSaving={isSaving}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
}
