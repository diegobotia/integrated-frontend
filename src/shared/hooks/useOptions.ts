import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { optionsService } from "@/shared/services/optionsService";

export function useOptions(excluirParticular: boolean = false) {
  const {
    data: departamentosConMunicipios = [],
    isLoading: loadingDepartamentos,
  } = useQuery({
    queryKey: ["departamentos-con-municipios"],
    queryFn: () => optionsService.getDepartamentosConMunicipios(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const departamentosOptions = useMemo(
    () =>
      departamentosConMunicipios.map((departamento) => ({
        value: departamento.codigo,
        label: departamento.nombre,
      })),
    [departamentosConMunicipios],
  );

  const municipiosOptions = useMemo(
    () =>
      departamentosConMunicipios.flatMap((departamento) =>
        departamento.municipio.map((municipio) => ({
          cod: municipio.cod,
          nombre: municipio.nombre,
          cod_departamento: departamento.codigo,
        })),
      ),
    [departamentosConMunicipios],
  );

  const {
    data: tiposIdentificacion = [],
    isLoading: loadingTiposIdentificacion,
  } = useQuery({
    queryKey: ["tipos-identificacion"],
    queryFn: () => optionsService.getTiposIdentificacion(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const { data: paises = [], isLoading: loadingPaises } = useQuery({
    queryKey: ["paises"],
    queryFn: () => optionsService.getPaises(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const { data: escolaridades = [], isLoading: loadingEscolaridades } =
    useQuery({
      queryKey: ["escolaridades"],
      queryFn: () => optionsService.getEscolaridades(),
      staleTime: Infinity,
      gcTime: Infinity,
    });

  const { data: gruposSanguineos = [], isLoading: loadingGruposSanguineos } =
    useQuery({
      queryKey: ["grupos-sanguineos"],
      queryFn: () => optionsService.getGruposSanguineos(),
      staleTime: Infinity,
      gcTime: Infinity,
    });

  const { data: ocupaciones = [], isLoading: loadingOcupaciones } = useQuery({
    queryKey: ["ocupaciones"],
    queryFn: () => optionsService.getOcupaciones(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const { data: estadosCivil = [], isLoading: loadingEstadosCivil } = useQuery({
    queryKey: ["estados-civil"],
    queryFn: () => optionsService.getEstadosCivil(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const { data: generos = [], isLoading: loadingGeneros } = useQuery({
    queryKey: ["generos"],
    queryFn: () => optionsService.getGeneros(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const { data: tiposUsuario = [], isLoading: loadingTiposUsuario } = useQuery({
    queryKey: ["types-usuario"], // keeping existing key
    queryFn: () => optionsService.getTiposUsuario(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const { data: entidades = [], isLoading: loadingEntidades } = useQuery({
    queryKey: ["entidades", excluirParticular],
    queryFn: () => optionsService.getEntidades(excluirParticular),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const { data: entidadParticular = null, isLoading: loadingEntidadParticular } = useQuery({
    queryKey: ["entidad-particular"],
    queryFn: () => optionsService.getEntidadParticular(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const { data: tiposRecaudo = [], isLoading: loadingTiposRecaudo } = useQuery({
    queryKey: ["tipos-recaudo"],
    queryFn: () => optionsService.getTiposRecaudo(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const { data: zonasTerritoriales = [], isLoading: loadingZonasTerritoriales } =
    useQuery({
      queryKey: ["zonas-territoriales"],
      queryFn: () => optionsService.getZonasTerritoriales(),
      staleTime: Infinity,
      gcTime: Infinity,
    });

  const estratos = [
    { id: "1", descripcion: "Estrato 1" },
    { id: "2", descripcion: "Estrato 2" },
    { id: "3", descripcion: "Estrato 3" },
    { id: "4", descripcion: "Estrato 4" },
    { id: "5", descripcion: "Estrato 5" },
    { id: "6", descripcion: "Estrato 6" },
  ];

  const { data: parentescos = [], isLoading: loadingParentescos } = useQuery({
    queryKey: ["parentescos"],
    queryFn: () => optionsService.getParentescos(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  return {
    loadingDepartamentos,
    departamentosConMunicipios,
    departamentosOptions,
    municipiosOptions,
    loadingTiposIdentificacion,
    tiposIdentificacion,
    loadingPaises,
    paises,
    loadingEscolaridades,
    escolaridades,
    loadingGruposSanguineos,
    gruposSanguineos,
    loadingOcupaciones,
    ocupaciones,
    loadingEstadosCivil,
    estadosCivil,
    loadingGeneros,
    generos,
    loadingTiposUsuario,
    tiposUsuario,
    tiposRecaudo,
    estratos,
    parentescos,
    loadingParentescos,
    entidades,
    loadingEntidades,
    entidadParticular,
    loadingEntidadParticular,
    zonasTerritoriales,
    loadingZonasTerritoriales,
    loadingTiposRecaudo,
  };
}
