"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@/components/ui/sonner";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui";
import { usuarioFormSchema, usuarioEditFormSchema } from "../../utils/validations/usuarios.schemas";
import type { Usuario, Rol, UsuarioFormValues, UsuarioEditFormValues } from "../../types/usuarios.types";

type UsuarioFormDialogProps = {
  open: boolean;
  mode: "create" | "edit";
  usuario: Usuario | null;
  roles: Rol[];
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
  onSave?: (values: UsuarioFormValues | UsuarioEditFormValues, usuarioId?: string) => Promise<void>;
};

export function UsuarioFormDialog({
  open,
  mode,
  usuario,
  roles,
  onOpenChange,
  onSaved,
  onSave,
}: UsuarioFormDialogProps) {
  const [isSaving, setIsSaving] = useState(false);

  const schema = mode === "create" ? usuarioFormSchema : usuarioEditFormSchema;

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues:
      mode === "create"
        ? {
            email: "",
            name: "",
            role_id: "",
            password: "",
            nombre: "",
            apellido: "",
            numDoc: "",
            tipoDoc: "13",
            registro: "",
            especialidad: "",
          }
        : {
            name: usuario?.name ?? "",
            role_id: usuario?.role_id ?? "",
          },
  });

  const selectedRoleId = form.watch("role_id");
  const selectedRole = roles.find((r) => r.id === selectedRoleId);
  const isMedico = selectedRole?.nombre === "Medico";

  useEffect(() => {
    if (open) {
      if (mode === "edit" && usuario) {
        form.reset({
          name: usuario.name ?? "",
          role_id: usuario.role_id,
        });
      } else if (mode === "create") {
        form.reset({
          email: "",
          name: "",
          role_id: "",
          password: "",
          nombre: "",
          apellido: "",
          numDoc: "",
          tipoDoc: "13",
          registro: "",
          especialidad: "",
        });
      }
    }
  }, [open, mode, usuario]);

  const handleSubmit = form.handleSubmit(async (values) => {
    setIsSaving(true);
    try {
      await onSave?.(values, usuario?.id);
      toast.success(
        mode === "create"
          ? "Usuario creado correctamente"
          : "Usuario actualizado correctamente",
      );
      onSaved?.();
      onOpenChange(false);
    } catch (error) {
      console.error("Error saving usuario:", error);
      toast.error("No se pudo guardar el usuario");
    } finally {
      setIsSaving(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Nuevo Usuario" : "Editar Usuario"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Crea una nueva cuenta de usuario con una contraseña temporal."
              : "Actualiza los datos del usuario."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "create" && (
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="usuario@clinica.com"
                        type="email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="role_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rol</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un rol" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role.id} value={role.id}>
                          {role.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {mode === "create" && isMedico ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="nombre"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombres</FormLabel>
                        <FormControl>
                          <Input placeholder="Juan Carlos" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="apellido"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Apellidos</FormLabel>
                        <FormControl>
                          <Input placeholder="Pérez" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="tipoDoc"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo Doc.</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="CC" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="13">CC</SelectItem>
                            <SelectItem value="22">CE</SelectItem>
                            <SelectItem value="41">Pasaporte</SelectItem>
                            <SelectItem value="12">TI</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="numDoc"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>N° Documento</FormLabel>
                        <FormControl>
                          <Input placeholder="1234567890" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="registro"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Registro Médico</FormLabel>
                        <FormControl>
                          <Input placeholder="RM-001" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="especialidad"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especialidad</FormLabel>
                        <FormControl>
                          <Input placeholder="Fisiatria" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            ) : (
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                      <Input placeholder="Juan Pérez" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {mode === "create" && (
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contraseña Temporal</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="••••••••"
                        type="password"
                        {...field}
                      />
                    </FormControl>
                    <p className="text-xs text-muted-foreground mt-1">
                      El usuario deberá cambiar esta contraseña al primer ingreso.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSaving}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Guardando..." : "Guardar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
