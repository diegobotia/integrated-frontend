import { Label } from "@/components/ui";
import Field from "@/components/shared/field/Field";
import { Mail, Phone } from "lucide-react";
import { FormularioPacienteData } from "@/features/billing/admission/types/form.types";

type ContactSectionProps = {
  data: {
    correo: string;
    telefono: string;
  };
  onChange: <K extends keyof FormularioPacienteData>(
    field: K,
    value: FormularioPacienteData[K],
  ) => void;
  locked: boolean;
  showCorreoError: boolean;
  showTelefonoError: boolean;
};

export default function ContactSection({
  data,
  onChange,
  locked,
  showCorreoError,
  showTelefonoError,
}: ContactSectionProps) {
  return (
    <div>
      <Label className="text-[0.75rem] uppercase tracking-[0.14em] text-slate-500">
        informacion de contacto
      </Label>
      <div
        className={`sm:grid min-h-0 flex-1 auto-rows-max content-start grid-cols-2 gap-x-2 gap-y-2 overflow-auto border-slate-500/20 border border-dashed p-3 rounded-md`}
      >
        <Field
          label="Correo"
          locked={locked}
          type="email"
          value={data.correo}
          onChange={(value) => onChange("correo", value)}
          prefix={<Mail className="h-4 w-4 text-slate-400" />}
          lockedStyle={locked}
          hasError={showCorreoError}
        />
        <Field
          label="Teléfono"
          locked={locked}
          value={data.telefono}
          onChange={(value) => onChange("telefono", value)}
          prefix={<Phone className="h-4 w-4 text-slate-400" />}
          hasError={showTelefonoError}
          lockedStyle={locked}
        />
      </div>
    </div>
  );
}
