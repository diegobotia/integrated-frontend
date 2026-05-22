import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui";
import { Label } from "@/components/ui/label";

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  locked: boolean;
  type?: string;
  prefix?: React.ReactNode;
  helper?: string;
  lockedStyle?: boolean;
  hasError?: boolean;
  readOnly?: boolean;
};

export default function Field({
  label,
  value,
  onChange,
  locked,
  type = "text",
  prefix,
  helper,
  lockedStyle,
  hasError,
  readOnly,
}: FieldProps) {
  const [localValue, setLocalValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);
  const isFocusedRef = useRef(false);

  // Sincroniza el valor externo (ej: reset del form, prefill desde API)
  // pero solo cuando el campo no está siendo editado activamente
  useEffect(() => {
    if (!isFocusedRef.current) {
      setLocalValue(value);
    }
  }, [value]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setLocalValue(event.target.value);
    // No llama a onChange aquí — evita actualizar el store en cada tecla
  };

  const handleFocus = () => {
    isFocusedRef.current = true;
    setIsFocused(true);
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    setIsFocused(false);
    // Solo actualiza el store al salir del campo, y solo si cambió
    if (localValue !== value) {
      onChange(localValue);
    }
  };

  const displayError = hasError && !isFocused;

  return (
    <div className="space-y-1 w-full">
      <Label className="text-[0.7rem] uppercase tracking-[0.14em] text-slate-500">
        {label}
      </Label>
      <div className="relative">
        {prefix ? (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
            {prefix}
          </span>
        ) : null}
        <Input
          name={label.toLowerCase().replace(/\s+/g, "-")}
          type={type}
          value={localValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={locked}
          className={
            prefix
              ? `h-9 rounded-lg text-sm disabled:cursor-default pl-9 ${lockedStyle ? "bg-slate-50 text-slate-900" : "bg-white"} ${displayError ? "border-yellow-500 border bg-yellow-50/30" : "border-slate-200"}`
              : `h-9 rounded-lg text-sm disabled:cursor-default ${lockedStyle ? "bg-slate-50 text-slate-900" : "bg-white"} ${displayError ? "border-yellow-500 border bg-yellow-50/30" : "border-slate-200"}`
          }
          readOnly={readOnly}
        />
        {helper ? (
          <span className="pointer-events-none absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-[0.64rem] font-semibold text-emerald-700">
            {prefix}
            {helper}
          </span>
        ) : null}
      </div>
    </div>
  );
}