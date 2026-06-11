import { useQuery } from "@tanstack/react-query";
import { entidadesService } from "../service/entidades.service";
import { optionsService } from "@/shared/services/optionsService";

export function useEntidadesList(page: number) {
  const entidadesQuery = useQuery({
    queryKey: ["entidades", page],
    queryFn: () => entidadesService.getEntidades(page, 10),
  });

  const tiposUsuarioQuery = useQuery({
    queryKey: ["tiposUsuario"],
    queryFn: () => optionsService.getTiposUsuario(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const departamentosQuery = useQuery({
    queryKey: ["departamentos-con-municipios"],
    queryFn: () => optionsService.getDepartamentosConMunicipios(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const zonasTerritorialesQuery = useQuery({
    queryKey: ["zonas-territoriales"],
    queryFn: () => optionsService.getZonasTerritoriales(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const responsabilidadesQuery = useQuery({
    queryKey: ["responsabilidadesTributarias"],
    queryFn: () => entidadesService.getResponsabilidadesTributarias(),
  });

  const visibleEntidades = entidadesQuery.data?.content ?? [];
  const totalEntidades = entidadesQuery.data?.totalElements ?? 0;
  const pageCount = Math.max(1, Math.ceil(totalEntidades / 10));

  const departamentos = (departamentosQuery.data ?? []).map((dep) => ({
    codigo: dep.codigo,
    nombre: dep.nombre,
    municipios: (dep.municipio ?? []).map((m) => ({
      cod: m.cod,
      nombre: m.nombre,
      cod_departamento: dep.codigo,
    })),
  }));

  return {
    entidades: visibleEntidades,
    tiposUsuario: tiposUsuarioQuery.data ?? [],
    departamentos,
    zonasTerritoriales: zonasTerritorialesQuery.data ?? [],
    responsabilidadesTributarias: responsabilidadesQuery.data ?? [],
    isLoading:
      entidadesQuery.isLoading ||
      tiposUsuarioQuery.isLoading ||
      departamentosQuery.isLoading ||
      zonasTerritorialesQuery.isLoading ||
      responsabilidadesQuery.isLoading,
    isError:
      entidadesQuery.isError ||
      tiposUsuarioQuery.isError ||
      departamentosQuery.isError ||
      zonasTerritorialesQuery.isError ||
      responsabilidadesQuery.isError,
    isFetching:
      entidadesQuery.isFetching ||
      tiposUsuarioQuery.isFetching ||
      departamentosQuery.isFetching ||
      zonasTerritorialesQuery.isFetching ||
      responsabilidadesQuery.isFetching,
    total: totalEntidades,
    page,
    pageCount,
    refetch: () => {
      entidadesQuery.refetch();
      tiposUsuarioQuery.refetch();
      departamentosQuery.refetch();
      zonasTerritorialesQuery.refetch();
      responsabilidadesQuery.refetch();
    },
  };
}
