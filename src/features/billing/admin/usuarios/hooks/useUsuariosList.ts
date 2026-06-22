import { useQuery } from "@tanstack/react-query";
import { usuariosService } from "../service/usuarios.service";

export function useUsuariosList(page: number) {
  const usuariosQuery = useQuery({
    queryKey: ["usuarios", page],
    queryFn: () => usuariosService.getUsuarios(page, 10),
  });

  const rolesQuery = useQuery({
    queryKey: ["roles"],
    queryFn: () => usuariosService.getRoles(),
  });

  const visibleUsuarios = usuariosQuery.data?.content ?? [];
  const totalUsuarios = usuariosQuery.data?.totalElements ?? 0;
  const pageCount = Math.max(1, Math.ceil(totalUsuarios / 10));

  return {
    usuarios: visibleUsuarios,
    roles: rolesQuery.data ?? [],
    isLoading: usuariosQuery.isLoading || rolesQuery.isLoading,
    isError: usuariosQuery.isError || rolesQuery.isError,
    isFetching: usuariosQuery.isFetching || rolesQuery.isFetching,
    total: totalUsuarios,
    page,
    pageCount,
    refetch: () => {
      usuariosQuery.refetch();
      rolesQuery.refetch();
    },
  };
}
