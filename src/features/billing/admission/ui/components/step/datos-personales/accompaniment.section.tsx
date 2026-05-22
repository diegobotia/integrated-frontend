import {
  Checkbox,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import Field from "@/components/shared/field/Field";
import { FormularioPacienteData } from "@/features/billing/admission/types/form.types";
import {
  Acompañante,
  ContactoPacienteOption,
} from "@/features/billing/admission/hooks/step/datos-personales/useDatosPersonalesLogic";
import { User, Phone, UsersRound } from "lucide-react";
import { CommonReference } from "@/shared/types/medicalAttention";

type AccompanimentSectionProps = {
  data: {
    tieneAcompañante: boolean;
    acompañante?: Acompañante;
    acompañanteId?: string;
  };
  onChange: <K extends keyof FormularioPacienteData>(
    field: K,
    value: FormularioPacienteData[K],
  ) => void;
  setAcompañante: (data: Partial<Acompañante>) => void;
  selectContactoExistente: (contacto: ContactoPacienteOption | null) => void;
  contactosPrevios: ContactoPacienteOption[];
  showAcudienteNombresError: boolean;
  showAcudienteTelefonoError: boolean;
  showAcudienteParentescoError: boolean;
  locked: boolean;
  setFocusedSelect: (value: string | null) => void;
  parentescoOptions: CommonReference[];
};

const NEW_CONTACT_VALUE = "__new__";

export default function AccompanimentSection({
  data,
  onChange,
  setAcompañante,
  selectContactoExistente,
  contactosPrevios,
  showAcudienteNombresError,
  showAcudienteTelefonoError,
  showAcudienteParentescoError,
  locked,
  setFocusedSelect,
  parentescoOptions,
}: AccompanimentSectionProps) {
  const hasExistingContacts = contactosPrevios.length > 0;
  const isExistingSelected = Boolean(data.acompañanteId);

  return (
    <div>
      <div className="mt-2 sm:grid min-h-0 flex-1 auto-rows-max content-start grid-cols-2 gap-x-2 gap-y-2 overflow-auto border-slate-500/20 border border-dashed p-3 rounded-md">
        <div className="flex items-center gap-2">
          <Checkbox
            id="tiene-acompañante-checkbox"
            checked={data.tieneAcompañante}
            onCheckedChange={(value) =>
              onChange("tieneAcompañante", value === true)
            }
            disabled={locked}
          />
          <Label
            htmlFor="tiene-acompañante-checkbox"
            className="text-slate-500 text-sm font-normal cursor-pointer select-none"
          >
            ¿Tiene acudiente por ser menor de edad o viene con algún
            acompañante?
          </Label>
        </div>

        {data.tieneAcompañante && hasExistingContacts && (
          <div className="col-span-2 space-y-1 w-full">
            <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
              Acompañante
            </Label>
            <Select
              value={data.acompañanteId ? data.acompañanteId : NEW_CONTACT_VALUE}
              onValueChange={(value) => {
                if (value === NEW_CONTACT_VALUE) {
                  selectContactoExistente(null);
                } else {
                  const contacto = contactosPrevios.find(
                    (c) => c.id === value,
                  );
                  if (contacto) {
                    selectContactoExistente(contacto);
                  }
                }
              }}
              disabled={locked}
            >
              <SelectTrigger className="h-9 rounded-lg border-slate-200 text-sm bg-white">
                <SelectValue placeholder="Seleccionar acompañante..." />
              </SelectTrigger>
              <SelectContent>
                {contactosPrevios.map((contacto) => (
                  <SelectItem key={contacto.id} value={contacto.id}>
                    {contacto.nombres} ({contacto.parentescoNombre})
                  </SelectItem>
                ))}
                <SelectItem value={NEW_CONTACT_VALUE}>
                  + Agregar nuevo acompañante
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {data.tieneAcompañante && isExistingSelected && (
          <div className="col-span-2 rounded-md border border-slate-200 bg-slate-50/80 p-3">
            <p className="text-xs text-slate-600 font-medium">
              {data.acompañante?.nombres}
            </p>
            {data.acompañante?.telefono && (
              <p className="text-xs text-slate-500 mt-0.5">
                Tel: {data.acompañante.telefono}
              </p>
            )}
            {data.acompañante?.parentesco && (
              <p className="text-xs text-slate-400 mt-0.5">
                Parentesco: {data.acompañante.parentesco}
              </p>
            )}
          </div>
        )}

        {data.tieneAcompañante && !isExistingSelected && (
          <>
            <Field
              label="Nombre del acompañante"
              locked={locked}
              value={data.acompañante?.nombres ?? ""}
              onChange={(value) => setAcompañante({ nombres: value })}
              prefix={<User className="h-4 w-4 text-slate-400" />}
              lockedStyle={locked}
              hasError={showAcudienteNombresError && data.tieneAcompañante}
            />
            <Field
              label="Teléfono del acompañante"
              locked={locked}
              value={data.acompañante?.telefono ?? ""}
              onChange={(value) => setAcompañante({ telefono: value })}
              prefix={<Phone className="h-4 w-4 text-slate-400" />}
              lockedStyle={locked}
              hasError={showAcudienteTelefonoError && data.tieneAcompañante}
            />
            <div className="space-y-1 w-full">
              <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
                Parentesco
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
                  <UsersRound className="h-4 w-4 text-slate-400" />
                </span>
                <Select
                  value={data.acompañante?.id_parentesco ?? ""}
                  onValueChange={(value) => {
                    const parentesco = parentescoOptions.find(
                      (p) => p.id === value,
                    );
                    setAcompañante({
                      id_parentesco: value,
                      parentesco: parentesco?.descripcion ?? "",
                    });
                  }}
                  disabled={locked}
                  onOpenChange={(open) =>
                    open
                      ? setFocusedSelect("parentesco")
                      : setFocusedSelect(null)
                  }
                >
                  <SelectTrigger
                    className={`h-9 rounded-lg border-slate-200 text-sm pl-9 bg-white ${showAcudienteParentescoError ? "border-yellow-500 bg-yellow-50/30" : ""}`}
                  >
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    {parentescoOptions.map((option: CommonReference) => (
                      <SelectItem key={option.id} value={option.id}>
                        {option.descripcion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
