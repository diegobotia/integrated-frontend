"use client";

import { Pencil, Phone, Mail } from "lucide-react";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import type { Paciente } from "../../types/pacientes.types";

type PacientesTableProps = {
  rows: Paciente[];
  onEdit: (row: Paciente) => void;
};

export function PacientesTable({ rows, onEdit }: PacientesTableProps) {
  const calculateAge = (birthDateString: string) => {
    if (!birthDateString) return "";
    const today = new Date();
    const birthDate = new Date(birthDateString);
    if (isNaN(birthDate.getTime())) return "";
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return `${age} años`;
  };

  const formatLocation = (text?: string) => {
    if (!text) return "";
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  };

  return (
    <div className="overflow-hidden rounded-md bg-white border border-slate-100">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[12%]">Identificación</TableHead>
            <TableHead className="w-[20%]">Nombre Completo</TableHead>
            <TableHead>Género / Edad</TableHead>
            <TableHead className="w-[25%]">Entidad Asociada</TableHead>
            <TableHead>Contacto</TableHead>
            <TableHead>Ubicación</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((paciente: Paciente) => (
            <TableRow key={paciente.id}>
              <TableCell className="font-medium text-slate-900">
                <span className="text-xs font-semibold text-slate-500 mr-1.5 uppercase">
                  {paciente.tipoIdentificacion}
                </span>
                <span>{paciente.numIdentificacion}</span>
              </TableCell>
              <TableCell className="text-slate-700 font-medium w-[20%]">
                {paciente.nombres} {paciente.apellidos}
              </TableCell>
              <TableCell className="text-slate-600">
                <span className="capitalize">{paciente.genero.toLowerCase()}</span>
                {paciente.fechaNacimiento && (
                  <span className="text-slate-400 text-xs block">
                    {paciente.fechaNacimiento} ({calculateAge(paciente.fechaNacimiento)})
                  </span>
                )}
              </TableCell>
              <TableCell className="text-slate-600 min-w-[180px] w-[20%]">
                {paciente.nombreEntidad ? (
                  <span className="inline-flex items-center text-xs font-medium">
                    {paciente.nombreEntidad}
                  </span>
                ) : (
                  <span className="text-slate-400 text-xs italic">Particular</span>
                )}
              </TableCell>
              <TableCell className="text-slate-600 text-xs space-y-1">
                {paciente.telefono && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                    {paciente.telefono}
                  </span>
                )}
                {paciente.email && (
                  <span className="flex items-center gap-1 text-slate-400">
                    <Mail className="h-3 w-3 text-slate-400 shrink-0" />
                    {paciente.email}
                  </span>
                )}
                {!paciente.telefono && !paciente.email && "-"}
              </TableCell>
              <TableCell className="text-slate-600 text-xs">
                <span>
                  {formatLocation(paciente.municipio)}, {formatLocation(paciente.departamento)}
                </span>
                {paciente.barrio && (
                  <span className="text-slate-400 block mt-0.5">
                      {formatLocation(paciente.barrio)}
                  </span>
                )}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(paciente)}
                  className="h-8 w-8 p-0"
                  title="Editar paciente"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
