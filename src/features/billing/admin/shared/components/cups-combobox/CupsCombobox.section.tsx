"use client";

import React from "react";
import {
  Input,
  Label,
} from "@/components/ui";
import { X, Search, Loader2 } from "lucide-react";
import type { CupsResult } from "@/features/billing/admin/shared/types/cups.types";

interface CupsComboboxSectionProps {
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
  results: CupsResult[];
  isLoading: boolean;
  selectedCups: CupsResult | null;
  onSelectCups: (cups: CupsResult) => void;
  onClear: () => void;
}

export function CupsComboboxSection({
  searchTerm,
  onSearchTermChange,
  results,
  isLoading,
  selectedCups,
  onSelectCups,
  onClear,
}: CupsComboboxSectionProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  return (
    <div className="w-full h-full min-h-0 flex flex-col gap-3">
      <div className="shrink-0">
        <div className="flex items-center gap-3">
          <Label className="text-sm font-semibold text-slate-700">
            CUPS (Código de Procedimiento)
          </Label>
        </div>
        <div className="relative flex items-center">
          <Input
            ref={inputRef}
            type="text"
            placeholder="Buscar por CUPS o descripción (ej: 'consulta')"
            value={searchTerm}
            onChange={(e) => onSearchTermChange(e.target.value)}
            className="pr-10 w-full border-slate-200 placeholder:text-slate-400"
          />

          {isLoading ? (
            <Loader2 className="absolute right-3 h-4 w-4 animate-spin text-slate-400" />
          ) : searchTerm ? (
            <button
              onClick={() => {
                onClear();
                inputRef.current?.focus();
              }}
              className="absolute right-3 text-slate-400 hover:text-slate-600"
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <Search className="absolute right-3 h-4 w-4 text-slate-400" />
          )}
        </div>

      </div>

      <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-slate-200 bg-white">
        {isLoading ? (
          <div className="p-3 text-center">
            <Loader2 className="inline h-4 w-4 animate-spin text-slate-400" />
            <span className="ml-2 text-sm text-slate-500">Buscando...</span>
          </div>
        ) : results.length > 0 ? (
          <ul className="flex min-h-0 flex-col">
            {results.map((cups, index) => (
              <li key={`${cups.cups}-${index}`}>
                <button
                  onClick={() => onSelectCups(cups)}
                  className={`flex w-full items-center gap-2 border-b border-slate-100 px-4 py-3 text-left align-middle transition-colors last:border-b-0 ${
                    selectedCups?.cups === cups.cups
                      ? "border border-amber-200 border-dashed bg-amber-100/30 last:border-b hover:bg-amber-100/50"
                      : "hover:bg-slate-100"
                  }`}
                  type="button"
                >
                  <div className="font-mono text-sm font-semibold text-slate-900">
                    {cups.cups}
                  </div>
                  |
                  <div className="text-sm text-slate-600">{cups.descripcion}</div>
                </button>
              </li>
            ))}
          </ul>
        ) : searchTerm.length > 0 ? (
          <div className="p-4 text-center text-sm text-slate-500">
            No se encontraron resultados para "{searchTerm}"
          </div>
        ) : (
          <div className="p-4 text-center text-sm text-slate-500">
            Escribe para buscar un CUPS.
          </div>
        )}
      </div>

    </div>
  );
}
