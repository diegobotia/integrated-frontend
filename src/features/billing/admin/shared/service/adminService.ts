import { supabase } from "@/shared/lib/supabase/client";
import type { CupsResult, CupsSearchResult } from "@/features/billing/admin/shared/types/cups.types";

/**
 * Admin shared services - Used across multiple admin features
 */

export const adminService = {
  /**
   * Search CUPS by código (cups) or descripción
   * - Uses .ilike() for case-insensitive substring matching
   * - Limits results to 20 per query
   * - Only fetches when query length > 0
   */
  async searchCups(query: string): Promise<CupsSearchResult> {
    if (!query || query.trim().length === 0) {
      return [];
    }

    const trimmedQuery = query.trim();

    const [descripcionResponse, cupsResponse] = await Promise.all([
      supabase
        .schema("servicios_salud")
        .from("cups")
        .select("cups, descripcion, categoria_rips")
        .textSearch("descripcion", trimmedQuery, {
          type: "websearch",
          config: "spanish",
        })
        .limit(20),
      supabase
        .schema("servicios_salud")
        .from("cups")
        .select("cups, descripcion, categoria_rips")
        .ilike("cups", `%${trimmedQuery}%`)
        .limit(20),
    ]);

    if (descripcionResponse.error) {
      console.error("Error searching CUPS by descripcion:", {
        query,
        error: descripcionResponse.error,
      });
    }

    if (cupsResponse.error) {
      console.error("Error searching CUPS by codigo:", {
        query,
        error: cupsResponse.error,
      });
    }

    const merged = new Map<string, CupsResult>();
    (descripcionResponse.data as CupsResult[] | null)?.forEach((item) => {
      merged.set(item.cups, item);
    });
    (cupsResponse.data as CupsResult[] | null)?.forEach((item) => {
      merged.set(item.cups, item);
    });

    return Array.from(merged.values()).slice(0, 20);
  },
};
