import { useQuery } from "@tanstack/react-query";
import { entidadesService } from "../service/entidades.service";

export function useEntidadesList(page: number) {
  const entidadesQuery = useQuery({
    queryKey: ["entidades", page],
    queryFn: () => entidadesService.getEntidades(page, 10),
  });

  const tiposUsuarioQuery = useQuery({
    queryKey: ["tiposUsuario"],
    queryFn: () => entidadesService.getTiposUsuario(),
  });

  const departamentosQuery = useQuery({
    queryKey: ["departamentos"],
    queryFn: () => entidadesService.getDepartamentos(),
  });

  const zonasTerritoralesQuery = useQuery({
    queryKey: ["zonasTerritoriales"],
    queryFn: () => entidadesService.getZonasTerritoriales(),
  });

  const responsabilidadesQuery = useQuery({
    queryKey: ["responsabilidadesTributarias"],
    queryFn: () => entidadesService.getResponsabilidadesTributarias(),
  });

  const visibleEntidades = entidadesQuery.data?.items ?? [];
  const totalEntidades = entidadesQuery.data?.total ?? 0;
  const pageCount = Math.ceil(totalEntidades / 10);

  return {
    entidades: visibleEntidades,
    tiposUsuario: tiposUsuarioQuery.data ?? [],
    departamentos: departamentosQuery.data ?? [],
    zonasTerritoriales: zonasTerritoralesQuery.data ?? [],
    responsabilidadesTributarias: responsabilidadesQuery.data ?? [],
    isLoading:
      entidadesQuery.isLoading ||
      tiposUsuarioQuery.isLoading ||
      departamentosQuery.isLoading ||
      zonasTerritoralesQuery.isLoading ||
      responsabilidadesQuery.isLoading,
    isError:
      entidadesQuery.isError ||
      tiposUsuarioQuery.isError ||
      departamentosQuery.isError ||
      zonasTerritoralesQuery.isError ||
      responsabilidadesQuery.isError,
    isFetching:
      entidadesQuery.isFetching ||
      tiposUsuarioQuery.isFetching ||
      departamentosQuery.isFetching ||
      zonasTerritoralesQuery.isFetching ||
      responsabilidadesQuery.isFetching,
    total: totalEntidades,
    page,
    pageCount,
    refetch: () => {
      entidadesQuery.refetch();
      tiposUsuarioQuery.refetch();
      departamentosQuery.refetch();
      zonasTerritoralesQuery.refetch();
      responsabilidadesQuery.refetch();
    },
  };
}
