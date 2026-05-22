"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { cn } from "@/shared/lib/utils";

type FilePickerCardProps = {
  label: string;
  description: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
  required?: boolean;
  compact?: boolean;
  className?: string;
  disabled?: boolean;
};

export function FilePickerCard({
  label,
  description,
  file,
  onFileChange,
  required = false,
  compact = false,
  className,
  disabled = false,
}: FilePickerCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const openFilePicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  return (
    <div
      className={cn(
        "rounded-lg border border-dashed transition-colors hover:border-primary",
        compact ? "p-3" : "p-4",
        disabled ? "hover:border-sale-300 opacity-50 cursor-not-allowed border-slate-300 bg-slate-100/70" : isDragging ? "border-primary bg-primary/5" : "border-border/70",
        className,
      )}
      role={disabled ? undefined : "button"}
      tabIndex={disabled ? undefined : 0}
      onClick={openFilePicker}
      onKeyDown={(event) => {
        if (disabled) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openFilePicker();
        }
      }}
      onDragEnter={(event) => {
        if (disabled) return;
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragOver={(event) => {
        if (disabled) return;
        event.preventDefault();
      }}
      onDragLeave={(event) => {
        if (disabled) return;
        event.preventDefault();
        setIsDragging(false);
      }}
      onDrop={(event) => {
        if (disabled) return;
        event.preventDefault();
        setIsDragging(false);
        const droppedFile = event.dataTransfer.files[0];
        if (droppedFile) onFileChange(droppedFile);
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1 flex flex-col">
          <p className={cn("text-[0.78rem] font-semibold leading-tight text-slate-950", disabled && "text-slate-500")}>
            {label} {required && <span className="text-destructive">*</span>}
          </p>
          <p className={cn("text-[0.7rem]", disabled ? "text-slate-400" : "text-muted-foreground")}>{description}</p>
          <p className={cn("w-full truncate text-[0.7rem]", file ? "text-primary" : "text-muted-foreground", disabled && "text-slate-400")}>
            {file ? file.name : "Sin archivo seleccionado"}
          </p>
        </div>
        <label
          className={cn("shrink-0", disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer")}
          onClick={(event) => event.stopPropagation()}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            disabled={disabled}
            onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
          />
          <span className={cn("inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-2.5 py-1.5 text-[0.68rem] font-medium transition-colors", disabled ? "text-slate-400" : "hover:bg-muted")}>
            <Upload className="h-3.5 w-3.5" />
            Cargar archivo
          </span>
        </label>
      </div>
    </div>
  );
}
