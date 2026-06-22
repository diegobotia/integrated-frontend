import { useQuery } from "@tanstack/react-query";
import { pacientesService } from "../service/pacientes.service";
import { optionsService } from "@/shared/services/optionsService";

export function usePacientesList(filters: {
  idEntidad?: string;
  page: number;
  size?: number;
}) {
  const page = filters.page;
  const size = filters.size ?? 10;
  const idEntidad = filters.idEntidad;

  const pacientesQuery = useQuery({
    queryKey: ["pacientes", idEntidad, page, size],
    queryFn: () => pacientesService.getPacientes({ idEntidad, page, size }),
  });

  const tiposIdentificacionQuery = useQuery({
    queryKey: ["tiposIdentificacion"],
    queryFn: () => optionsService.getTiposIdentificacion(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const generosQuery = useQuery({
    queryKey: ["generos"],
    queryFn: () => optionsService.getGeneros(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const estadosCivilQuery = useQuery({
    queryKey: ["estados-civil"],
    queryFn: () => optionsService.getEstadosCivil(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const ocupacionesQuery = useQuery({
    queryKey: ["ocupaciones"],
    queryFn: () => optionsService.getOcupaciones(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const gruposSanguineosQuery = useQuery({
    queryKey: ["grupos-sanguineos"],
    queryFn: () => optionsService.getGruposSanguineos(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const escolaridadesQuery = useQuery({
    queryKey: ["escolaridades"],
    queryFn: () => optionsService.getEscolaridades(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const paisesQuery = useQuery({
    queryKey: ["paises"],
    queryFn: () => optionsService.getPaises(),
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

  const entidadesQuery = useQuery({
    queryKey: ["entidades-options"],
    queryFn: () => optionsService.getEntidades(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const visiblePacientes = pacientesQuery.data?.content ?? [];
  const totalPacientes = pacientesQuery.data?.totalElements ?? 0;
  const pageCount = pacientesQuery.data?.totalPages ?? 1;

  const departamentos = (departamentosQuery.data ?? []).map((dep) => ({
    codigo: dep.codigo,
    nombre: dep.nombre,
    municipios: (dep.municipio ?? []).map((m) => ({
      cod: m.cod,
      nombre: m.nombre,
      cod_departamento: dep.codigo,
    })),
  }));

  const isLoading =
    pacientesQuery.isLoading ||
    tiposIdentificacionQuery.isLoading ||
    generosQuery.isLoading ||
    estadosCivilQuery.isLoading ||
    ocupacionesQuery.isLoading ||
    gruposSanguineosQuery.isLoading ||
    escolaridadesQuery.isLoading ||
    paisesQuery.isLoading ||
    departamentosQuery.isLoading ||
    zonasTerritorialesQuery.isLoading ||
    entidadesQuery.isLoading;

  const isError =
    pacientesQuery.isError ||
    tiposIdentificacionQuery.isError ||
    generosQuery.isError ||
    estadosCivilQuery.isError ||
    ocupacionesQuery.isError ||
    gruposSanguineosQuery.isError ||
    escolaridadesQuery.isError ||
    paisesQuery.isError ||
    departamentosQuery.isError ||
    zonasTerritorialesQuery.isError ||
    entidadesQuery.isError;

  const isFetching =
    pacientesQuery.isFetching ||
    tiposIdentificacionQuery.isFetching ||
    generosQuery.isFetching ||
    estadosCivilQuery.isFetching ||
    ocupacionesQuery.isFetching ||
    gruposSanguineosQuery.isFetching ||
    escolaridadesQuery.isFetching ||
    paisesQuery.isFetching ||
    departamentosQuery.isFetching ||
    zonasTerritorialesQuery.isFetching ||
    entidadesQuery.isFetching;

  return {
    pacientes: visiblePacientes,
    tiposIdentificacion: tiposIdentificacionQuery.data ?? [],
    generos: generosQuery.data ?? [],
    estadosCivil: estadosCivilQuery.data ?? [],
    ocupaciones: ocupacionesQuery.data ?? [],
    gruposSanguineos: gruposSanguineosQuery.data ?? [],
    escolaridades: escolaridadesQuery.data ?? [],
    paises: paisesQuery.data ?? [],
    departamentos,
    zonasTerritoriales: zonasTerritorialesQuery.data ?? [],
    entidades: entidadesQuery.data ?? [],
    total: totalPacientes,
    page,
    pageCount,
    isLoading,
    isError,
    isFetching,
    refetch: () => {
      pacientesQuery.refetch();
    },
  };
}
