"use client";

import { useState, useEffect, useCallback } from "react";
import { axiosClient } from "@/shared/services/httpClient";
import { ENDPOINTS } from "@/shared/lib/api/config";
import {
  resolucionesService,
  LocalResolution,
  DianResolution,
  AssociateResolutionPayload,
  UpdateResolutionPayload,
} from "@/shared/services/resolucionesService";

export interface SedeOption {
  id: number;
  nombre: string;
  direccion: { detalle: string; barrio: string };
}

interface BackendSede {
  id: number;
  nombre: string;
  direccion?: {
    detalle?: string;
    barrio?: string;
  };
}

const FALLBACK_SEDES: SedeOption[] = [
  { id: 1, nombre: "Sede Belén", direccion: { detalle: "Calle 30 #65-10", barrio: "Belén" } },
  { id: 2, nombre: "Sede Laureles", direccion: { detalle: "Av Nutibara #74-20", barrio: "Laureles" } },
  { id: 3, nombre: "Sede Poblado", direccion: { detalle: "Carrera 43A #10-50", barrio: "Poblado" } },
  { id: 4, nombre: "Sede Norte", direccion: { detalle: "Calle 80 #50-12", barrio: "Robledo" } },
];

export function useNumerationRanges() {
  const [localRanges, setLocalRanges] = useState<LocalResolution[]>([]);
  const [dianRanges, setDianRanges] = useState<DianResolution[]>([]);
  const [sedes, setSedes] = useState<SedeOption[]>([]);
  
  const [localLoading, setLocalLoading] = useState(true);
  const [dianLoading, setDianLoading] = useState(false);
  const [sedesLoading, setSedesLoading] = useState(true);
  
  const [localError, setLocalError] = useState<string | null>(null);
  const [dianError, setDianError] = useState<string | null>(null);

  // Load Sedes
  useEffect(() => {
    let isMounted = true;
    setSedesLoading(true);

    axiosClient
      .get<BackendSede[]>(ENDPOINTS.sedes.list)
      .then(({ data }) => {
        if (!isMounted) return;
        const mappedSedes: SedeOption[] = (data ?? []).map((row: BackendSede) => ({
          id: row.id,
          nombre: row.nombre,
          direccion: {
            detalle: row.direccion?.detalle ?? "",
            barrio: row.direccion?.barrio ?? "",
          },
        }));
        setSedes(mappedSedes.length > 0 ? mappedSedes : FALLBACK_SEDES);
        setSedesLoading(false);
      })
      .catch((err) => {
        console.warn("Could not fetch sedes, falling back to mocks:", err);
        if (!isMounted) return;
        setSedes(FALLBACK_SEDES);
        setSedesLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch registered local resolutions
  const fetchLocalResolutions = useCallback(async () => {
    setLocalLoading(true);
    setLocalError(null);
    try {
      const data = await resolucionesService.getLocalResolutions();
      setLocalRanges(data);
    } catch (err: unknown) {
      const error = err as Error;
      console.error("Error loading local resolutions:", error);
      setLocalError(error.message || "Error al cargar resoluciones locales");
    } finally {
      setLocalLoading(false);
    }
  }, []);

  // Initial fetch of local ranges
  useEffect(() => {
    void fetchLocalResolutions();
  }, [fetchLocalResolutions]);

  // Fetch DIAN resolutions in real-time (Sync)
  const fetchDianResolutions = useCallback(async () => {
    setDianLoading(true);
    setDianError(null);
    try {
      const data = await resolucionesService.getDianResolutions();
      setDianRanges(data);
      return data;
    } catch (err: unknown) {
      const error = err as Error;
      console.error("Error syncing DIAN resolutions:", error);
      const msg = error.message || "Error al sincronizar resoluciones desde la DIAN";
      setDianError(msg);
      throw new Error(msg);
    } finally {
      setDianLoading(false);
    }
  }, []);

  // Register and associate a resolution from DIAN
  const associateResolution = useCallback(
    async (payload: AssociateResolutionPayload) => {
      try {
        const newLocalRange = await resolucionesService.associateResolution(payload);
        
        // Append new range to local list
        setLocalRanges((prev) => {
          // Avoid duplicate entries if already present
          const exists = prev.some((r) => r.numResolucion === newLocalRange.numResolucion);
          if (exists) {
            return prev.map((r) =>
              r.numResolucion === newLocalRange.numResolucion ? newLocalRange : r
            );
          }
          return [...prev, newLocalRange];
        });

        // Update the DIAN ranges status in the background list
        setDianRanges((prev) =>
          prev.map((r) =>
            r.numResolucion === payload.numResolucion
              ? { ...r, registrada: true, idSedeAsociada: payload.idSede }
              : r
          )
        );

        return newLocalRange;
      } catch (err: unknown) {
        const error = err as Error;
        console.error("Error registering resolution:", error);
        throw new Error(error.message || "Error al asociar la resolución");
      }
    },
    []
  );

  // Update a local resolution's properties (toggle active or edit Sede)
  const updateResolution = useCallback(
    async (numResolucion: number | string, payload: UpdateResolutionPayload) => {
      try {
        const updatedRange = await resolucionesService.updateResolution(numResolucion, payload);
        
        // Update local ranges table
        setLocalRanges((prev) =>
          prev.map((r) =>
            String(r.numResolucion) === String(numResolucion) ? updatedRange : r
          )
        );

        return updatedRange;
      } catch (err: unknown) {
        const error = err as Error;
        console.error("Error updating resolution:", error);
        throw new Error(error.message || "Error al actualizar la resolución");
      }
    },
    []
  );

  return {
    localRanges,
    dianRanges,
    sedes,
    localLoading,
    dianLoading,
    sedesLoading,
    localError,
    dianError,
    fetchLocalResolutions,
    fetchDianResolutions,
    associateResolution,
    updateResolution,
  };
}
