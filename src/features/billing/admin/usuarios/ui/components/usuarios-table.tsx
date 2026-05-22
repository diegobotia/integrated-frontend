"use client";

import { useState } from "react";
import { Pencil, RotateCcw, Copy, Check } from "lucide-react";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Switch,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  Input,
  Label,
} from "@/components/ui";
import { toast } from "@/components/ui/sonner";
import type { Usuario, Rol } from "../../types/usuarios.types";

type UsuariosTableProps = {
  rows: Usuario[];
  roles: Rol[];
  onEdit: (row: Usuario) => void;
  onResetPassword?: (row: Usuario, tempPassword: string) => Promise<void>;
  onToggleActivo?: (usuarioId: string, activo: boolean) => Promise<void>;
};

export function UsuariosTable({
  rows,
  roles,
  onEdit,
  onResetPassword,
  onToggleActivo,
}: UsuariosTableProps) {
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [selectedForReset, setSelectedForReset] = useState<Usuario | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [tempPassword, setTempPassword] = useState("");
  const [copied, setCopied] = useState(false);

  const [toggleDialog, setToggleDialog] = useState<{
    open: boolean;
    usuario: Usuario | null;
  }>({ open: false, usuario: null });
  const [isToggling, setIsToggling] = useState(false);

  const getRoleName = (roleId: string) => {
    return roles.find((r) => r.id === roleId)?.nombre ?? roleId;
  };

  const handleResetClick = (row: Usuario) => {
    setSelectedForReset(row);
    setTempPassword("");
    setCopied(false);
    setResetDialogOpen(true);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTempPassword(e.target.value);
    setCopied(false);
  };

  const handleConfirmReset = async () => {
    const normalizedPassword = tempPassword.trim();
    if (!selectedForReset || !onResetPassword || !normalizedPassword) return;

    setIsResetting(true);
    try {
      await onResetPassword(selectedForReset, normalizedPassword);
      setResetDialogOpen(false);
      setSelectedForReset(null);
      setTempPassword("");
      setCopied(false);
    } finally {
      setIsResetting(false);
    }
  };

  const handleCopyPassword = async () => {
    const normalizedPassword = tempPassword.trim();
    if (!normalizedPassword) return;

    await navigator.clipboard.writeText(normalizedPassword);
    setCopied(true);
    toast.success("Contraseña copiada al portapapeles");
  };

  const handleToggle = (usuario: Usuario) => {
    if (usuario.esta_activo) {
      setToggleDialog({ open: true, usuario });
    } else {
      confirmToggle(usuario);
    }
  };

  const confirmToggle = async (usuario?: Usuario) => {
    const target = usuario ?? toggleDialog.usuario;
    if (!target || !onToggleActivo) return;

    setIsToggling(true);
    try {
      await onToggleActivo(target.id, !target.esta_activo);
    } finally {
      setIsToggling(false);
      setToggleDialog({ open: false, usuario: null });
    }
  };

  return (
    <>
      <div className="overflow-hidden rounded-md bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Creado</TableHead>
              <TableHead>Activo</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((usuario: Usuario) => {
              return (
                <TableRow key={usuario.id}>
                  <TableCell className="font-medium text-slate-950">
                    {usuario.email}
                  </TableCell>
                  <TableCell>{usuario.name || "-"}</TableCell>
                  <TableCell>{getRoleName(usuario.role_id).toUpperCase()}</TableCell>
                  <TableCell className="text-sm text-slate-500">
                    {new Date(usuario.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={usuario.esta_activo}
                      onCheckedChange={() => handleToggle(usuario)}
                      disabled={isToggling || !onToggleActivo}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {onResetPassword && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label="Resetear contraseña"
                          onClick={() => handleResetClick(usuario)}
                          className="text-orange-600 hover:bg-orange-50 hover:text-orange-700"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Editar usuario"
                        onClick={() => onEdit(usuario)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent className="sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Resetear contraseña</AlertDialogTitle>
            <AlertDialogDescription>
              Ingresa la nueva contraseña temporal para <strong>{selectedForReset?.email}</strong>.
              <span className="mt-1 block">El usuario deberá cambiarla al ingresar por primera vez.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="temp-password">Nueva contraseña temporal</Label>
              <div className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/30 p-3">
                <Input
                  id="temp-password"
                  type="password"
                  value={tempPassword}
                  onChange={handlePasswordChange}
                  placeholder="Escribe la contraseña temporal"
                  autoComplete="new-password"
                  className="font-mono"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleCopyPassword}
                  className="shrink-0"
                  disabled={!tempPassword.trim()}
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Usa al menos 8 caracteres. Si la copias, verifica antes de compartirla.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <AlertDialogCancel
                onClick={() => {
                  setTempPassword("");
                  setSelectedForReset(null);
                  setCopied(false);
                }}
                disabled={isResetting}
              >
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmReset}
                disabled={isResetting || !tempPassword.trim()}
                className="bg-orange-600 text-white hover:bg-orange-700"
              >
                {isResetting ? "Reseteando..." : "Resetear"}
              </AlertDialogAction>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={toggleDialog.open}
        onOpenChange={(open) => {
          if (!open) setToggleDialog({ open: false, usuario: null });
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Desactivar usuario</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que deseas desactivar el usuario &quot;{toggleDialog.usuario?.email}&quot;?
              Podrá reactivarse después.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex justify-end gap-3">
            <AlertDialogCancel disabled={isToggling}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => confirmToggle()}
              disabled={isToggling}
            >
              {isToggling ? "Desactivando..." : "Desactivar"}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
