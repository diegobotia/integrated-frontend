import { IdCard, UserCogIcon, User, User2 } from "lucide-react";
import Field from "@/components/shared/field/Field";
import { TipoIdentificacion } from "@/shared/types/global.types";
import { Label } from "@/components/ui/label";
import { FormularioPacienteData } from "@/features/billing/admission/types/form.types";

type PersonalInfoSectionProps = {
  data: {
    documento: string;
    tipoIdentificacion: string;
    nombres: string;
    apellidos: string;
  };
  onChange: <K extends keyof FormularioPacienteData>(
    field: K,
    value: FormularioPacienteData[K],
  ) => void;
  locked: boolean;
  showNombresError: boolean;
  showApellidosError: boolean;
  tiposIdentificacion: TipoIdentificacion[];
};

export default function PersonalInfoSection({
  data,
  onChange,
  locked,
  showNombresError,
  showApellidosError,
  tiposIdentificacion,
}: PersonalInfoSectionProps) {
  return (
    <div>
      <Label className="text-[0.75rem] uppercase tracking-[0.14em] text-slate-500">
        Informacion Personal
      </Label>
      <div
        className={`sm:grid min-h-0 flex-1 auto-rows-max content-start grid-cols-2 gap-x-2 gap-y-2 overflow-auto border-slate-500/20 border border-dashed p-3 rounded-md`}
      >
        <Field
          label="Documento"
          locked={true}
          value={data.documento}
          onChange={() => {}}
          prefix={<IdCard className="h-4 w-4 text-slate-400" />}
          lockedStyle={true}
          readOnly={true}
        />
        <Field
          label="Tipo de Documento"
          locked={true}
          value={
            tiposIdentificacion.find(
              (t: TipoIdentificacion) => t.codigo === data.tipoIdentificacion,
            )?.descripcion || ""
          }
          onChange={() => {}}
          prefix={<UserCogIcon className="h-4 w-4 text-slate-400" />}
          lockedStyle={true}
          readOnly={true}
        />
        <Field
          label="Nombres"
          locked={locked}
          value={data.nombres}
          onChange={(value) => onChange("nombres", value)}
          prefix={<User className="h-4 w-4 text-slate-400" />}
          lockedStyle={locked}
          hasError={showNombresError}
        />
        <Field
          label="Apellidos"
          locked={locked}
          value={data.apellidos}
          onChange={(value) => onChange("apellidos", value)}
          prefix={<User2 className="h-4 w-4 text-slate-400" />}
          hasError={showApellidosError}
          lockedStyle={locked}
        />
      </div>
    </div>
  );
}
