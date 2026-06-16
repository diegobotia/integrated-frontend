import { axiosClient } from "@/shared/services/httpClient";
import { ENDPOINTS } from "@/shared/lib/api/config";
import type { CupsResult, CupsSearchResult } from "@/features/billing/admin/shared/types/cups.types";

interface BackendCupsResult {
  cups: string;
  descripcion: string;
  categoriaRips: { codigo: string; descripcion: string } | null;
}

function mapToCupsResult(item: BackendCupsResult): CupsResult {
  return {
    cups: item.cups,
    descripcion: item.descripcion,
    categoria_rips: item.categoriaRips?.codigo ?? "",
  };
}

export const adminService = {
  async searchCups(query: string): Promise<CupsSearchResult> {
    if (!query || query.trim().length === 0) return [];

    try {
      const { data } = await axiosClient.get<BackendCupsResult[]>(
        ENDPOINTS.serviciosSalud.catalogos.cups,
        { params: { q: query.trim() } },
      );
      return (data ?? []).map(mapToCupsResult);
    } catch (error) {
      console.error("Error searching CUPS:", error);
      return [];
    }
  },
};
