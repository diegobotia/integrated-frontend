"use client";

import React from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import type { BadgeProps } from "@/components/ui/badge";
import { Loader2, Search } from "lucide-react";
import type { LookupStatus } from "@/features/billing/admission/types/domain";

type Option = { value: string; label: string };

type AdmissionSearchSectionProps = {
  tipoIdentificacion: string;
  onTipoIdentificacionChange: (value: string) => void;
  documento: string;
  tiposOptions: Option[];
  onDocumentoChange: (value: string) => void;
  onLookup: () => void;
  status: LookupStatus;
  isLocked?: boolean;
  badge: {
    text: string;
    variant: BadgeProps["variant"];
  } | null;
};

export function AdmissionSearchSection({
  tipoIdentificacion,
  onTipoIdentificacionChange,
  documento,
  tiposOptions,
  onDocumentoChange,
  onLookup,
  status,
  isLocked = false,
  badge,
}: AdmissionSearchSectionProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const secondInputRef = React.useRef<HTMLButtonElement | null>(null);
  const [isTipoOpen, setIsTipoOpen] = React.useState(false);
  const normalizedTipoIdentificacion = tipoIdentificacion.trim();

  return (
    <Card className="w-full border-none bg-transparent">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-[1rem] font-semibold tracking-tight text-slate-950">
              Módulo de Admisión IPS
            </CardTitle>
            <CardDescription className="text-[0.76rem] text-slate-500">
              Búsqueda por documento con estado de carga y edición rápida de
              paciente.
            </CardDescription>
          </div>
          {badge ? (
            <Badge
              className="!uppercase rounded-lg !font-mono"
              variant={badge.variant}
            >
              {badge.text}
            </Badge>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 sm:flex-row">
        <div
          className="flex items-center w-full gap-0 h-10 rounded-lg border border-slate-100 group cursor-text transition-all focus-within:ring-2 focus-within:ring-sky-200 focus-within:border-sky-300"
          tabIndex={0}
          onClick={() => setIsTipoOpen(true)}
          role="button"
          aria-label="Buscar por documento"
        >
          <Label
            htmlFor="documento"
            className="pl-4 pr-3 text-[0.82rem] font-mono tracking-[0.12em] text-slate-500 select-none cursor-pointer min-w-[180px] leading-tight"
            onClick={(e) => {
              e.preventDefault();
              setIsTipoOpen(true);
            }}
          >
            TIPO DE DOCUMENTO
          </Label>
          <Select
            open={isTipoOpen}
            onOpenChange={(open) => {
              setIsTipoOpen(open);
              if (!open) secondInputRef.current?.blur();
            }}
            value={normalizedTipoIdentificacion}
            onValueChange={(value) => onTipoIdentificacionChange(value.trim())}
            disabled={isLocked}
          >
            <SelectTrigger
              ref={secondInputRef}
              className={`h-10 w-full justify-between rounded-lg px-3 text-sm font-normal text-slate-900 focus:ring-0 focus-visible:ring-0 border-none bg-transparent ${normalizedTipoIdentificacion ? "text-slate-900" : "text-slate-400"}`}
            >
              <SelectValue placeholder="Seleccionar" />
            </SelectTrigger>
            <SelectContent>
              {tiposOptions.map((option) => (
                <SelectItem key={option.value} value={option.value.trim()}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div
          className="flex items-center w-full gap-0 h-10 rounded-lg border border-slate-100 group cursor-text transition-all focus-within:ring-2 focus-within:ring-sky-200 focus-within:border-sky-300"
          tabIndex={0}
          onClick={() => inputRef.current?.focus()}
          role="button"
          aria-label="Buscar por documento"
        >
          <Label
            htmlFor="documento"
            className="pl-4 pr-3 text-[0.82rem] font-mono tracking-[0.12em] text-slate-500 select-none cursor-pointer min-w-[110px] leading-tight"
            onClick={(e) => {
              e.preventDefault();
              inputRef.current?.focus();
            }}
          >
            DOCUMENTO
          </Label>
          <Input
            ref={inputRef}
            id="documento"
            value={documento}
            onChange={(event) =>
              onDocumentoChange(
                event.target.value.replace(/\D/g, "").slice(0, 12),
              )
            }
            placeholder="Ej: 1023456789"
            className="flex-1  border-none bg-transparent px-0 text-slate-900 placeholder:text-slate-400 focus:ring-0 focus-visible:ring-0 h-full text-base"
            autoComplete="off"
            inputMode="numeric"
            maxLength={12}
            readOnly={isLocked}
            style={{ minWidth: 0 }}
          />
        </div>
        <Button
          type="button"
          className="h-10 rounded-lg px-4 text-sm font-medium bg-sky-500 hover:bg-sky-600 text-white shadow-sm"
          onClick={onLookup}
          disabled={status === "loading" || !documento.trim() || !tipoIdentificacion.trim()}
          tabIndex={-1}
        >
          {status === "loading" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          <span className="ml-2">
            {status === "loading" ? "Cargando" : "Buscar"}
          </span>
        </Button>
      </CardContent>
    </Card>
  );
}
