"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePacientesList } from "../../../hooks/usePacientesList";
import { pacientesService } from "../../../service/pacientes.service";
import { PacientesListLayoutSection } from "./PacientesListLayout.section";
import { PacientesTable } from "../pacientes-table";
import { PacientesLoadingState, PacientesEmptyState } from "../pacientes-empty-state";
import { toast } from "@/components/ui/sonner";
import type { Paciente } from "../../../types/pacientes.types";

export function PacientesListLayoutDisplay() {
  const router = useRouter();

  // State parameters
  const [page, setPage] = useState(0);
  const [idEntidad, setIdEntidad] = useState("");
  const [searchDocType, setSearchDocType] = useState("CC");
  const [searchDocNumber, setSearchDocNumber] = useState("");

  // Search results state
  const [hasActiveSearch, setHasActiveSearch] = useState(false);
  const [searchResults, setSearchResults] = useState<Paciente[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Core list query
  const listLogic = usePacientesList({ idEntidad, page, size: 6 });

  const handleEntidadChange = (newEntidadId: string) => {
    setIdEntidad(newEntidadId === "all" ? "" : newEntidadId);
    setPage(0); // reset page on filter change
    setHasActiveSearch(false); // clear active searches when switching entities
  };

  const handleSearchDoc = async () => {
    if (!searchDocType || !searchDocNumber.trim()) {
      toast.warning("Por favor ingrese el tipo y número de documento.");
      return;
    }

    setIsSearching(true);
    try {
      const paciente = await pacientesService.buscarPacientePorDocumento(
        searchDocNumber.trim(),
        searchDocType
      );

      if (paciente) {
        setSearchResults([paciente]);
        setHasActiveSearch(true);
        toast.success("Paciente encontrado.");
      } else {
        toast.error("No se encontró ningún paciente con los datos ingresados.");
      }
    } catch (error: any) {
      if(error.status === 404){
        toast.error("No se encontró ningún paciente con los datos ingresados.");
      }else{
        toast.error("Error al buscar el paciente. Por favor intente de nuevo.");
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleClearSearch = () => {
    setHasActiveSearch(false);
    setSearchResults([]);
    setSearchDocNumber("");
  };

  const handleCreateClick = () => {
    router.push("/pacientes/form");
  };

  const handleEdit = (paciente: Paciente) => {
    router.push(`/pacientes/form?id=${paciente.id}`);
  };

  // Determine patients to display
  const displayedPacientes = hasActiveSearch ? searchResults : listLogic.pacientes;

  return (
    <PacientesListLayoutSection
      pacientes={displayedPacientes}
      isLoading={listLogic.isLoading || isSearching}
      error={listLogic.isError ? "Error al cargar los pacientes" : null}
      isFetching={listLogic.isFetching}
      onCreateClick={handleCreateClick}
      onRefresh={() => listLogic.refetch()}
      entidades={listLogic.entidades}
      selectedEntidad={idEntidad}
      onEntidadChange={handleEntidadChange}
      tiposIdentificacion={listLogic.tiposIdentificacion}
      searchDocType={searchDocType}
      onSearchDocTypeChange={setSearchDocType}
      searchDocNumber={searchDocNumber}
      onSearchDocNumberChange={setSearchDocNumber}
      onSearchDoc={handleSearchDoc}
      onClearSearch={handleClearSearch}
      hasActiveSearch={hasActiveSearch}
      total={listLogic.total}
      pageCount={listLogic.pageCount}
      page={listLogic.page}
      onPageChange={setPage}
      onEdit={handleEdit}
      TableComponent={PacientesTable}
      LoadingStateComponent={PacientesLoadingState}
      EmptyStateComponent={PacientesEmptyState}
    />
  );
}
