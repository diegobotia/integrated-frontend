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
  Label,
} from "@/components/ui";
import { cn } from "@/shared/lib/utils";
import { useAdminLookups } from "@/shared/hooks/useAdminLookups";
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

function fieldError(form: { formState: { isSubmitted: boolean; errors: Record<string, unknown> } }, name: string): string {
  if (!form.formState.isSubmitted) return "";
  return form.formState.errors[name] ? "border-yellow-500 bg-yellow-50/30" : "";
}

function fieldErrorByValue(form: { formState: { isSubmitted: boolean }; getValues: (name: string) => unknown }, name: string): string {
  if (!form.formState.isSubmitted) return "";
  const value = form.getValues(name);
  if (typeof value === "string" && !value.trim()) return "border-yellow-500 bg-yellow-50/30";
  if (value === undefined || value === null || value === "") return "border-yellow-500 bg-yellow-50/30";
  return "";
}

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
  const { specialties, loadSpecialties } = useAdminLookups();

  useEffect(() => {
    if (specialties.length === 0) {
      void loadSpecialties();
    }
  }, [loadSpecialties, specialties.length]);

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
            role_id: usuario?.role?.id ?? "",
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
          role_id: usuario.role?.id ?? "",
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

  useEffect(() => {
    if (!isMedico) {
      form.clearErrors(["nombre", "apellido", "numDoc", "tipoDoc", "registro", "especialidad"]);
    } else {
      form.clearErrors("name");
    }
  }, [isMedico, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    let hasErrors = false;

    if (mode === "create") {
      if (isMedico) {
        if (!values.nombre?.trim()) { form.setError("nombre", { message: "Requerido" }); hasErrors = true; }
        if (!values.apellido?.trim()) { form.setError("apellido", { message: "Requerido" }); hasErrors = true; }
        if (!values.numDoc?.trim()) { form.setError("numDoc", { message: "Requerido" }); hasErrors = true; }
        if (!values.tipoDoc) { form.setError("tipoDoc", { message: "Requerido" }); hasErrors = true; }
      } else {
        if (!values.name?.trim()) { form.setError("name", { message: "Requerido" }); hasErrors = true; }
      }
    }

    if (hasErrors) {
      setIsSaving(false);
      return;
    }

    if (isMedico && mode === "create") {
      const n = (values.nombre ?? "").trim();
      const a = (values.apellido ?? "").trim();
      values.name = `${n} ${a}`.trim();
    }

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
    } catch (error: any) {
      console.error("Error saving usuario:", error);
      const errorMessage = error?.message || "No se pudo guardar el usuario";
      toast.error(errorMessage);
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
                    <Label>Email</Label>
                    <FormControl>
                      <Input
                        placeholder="usuario@clinica.com"
                        type="email"
                        className={cn(fieldError(form, "email"))}
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="role_id"
              render={({ field }) => (
                <FormItem>
                  <Label>Rol</Label>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className={cn(fieldError(form, "role_id"))}>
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
                        <Label>Nombres</Label>
                        <FormControl>
                          <Input
                            placeholder="Juan Carlos"
                            className={cn(fieldErrorByValue(form, "nombre"))}
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="apellido"
                    render={({ field }) => (
                      <FormItem>
                        <Label>Apellidos</Label>
                        <FormControl>
                          <Input
                            placeholder="Pérez"
                            className={cn(fieldErrorByValue(form, "apellido"))}
                            {...field}
                          />
                        </FormControl>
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
                        <Label>Tipo Doc.</Label>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className={cn(fieldErrorByValue(form, "tipoDoc"))}>
                              <SelectValue placeholder="Selecciona" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="13">CC</SelectItem>
                            <SelectItem value="22">CE</SelectItem>
                            <SelectItem value="41">Pasaporte</SelectItem>
                            <SelectItem value="12">TI</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="numDoc"
                    render={({ field }) => (
                      <FormItem>
                        <Label>N° Documento</Label>
                        <FormControl>
                          <Input
                            placeholder="1234567890"
                            className={cn(fieldErrorByValue(form, "numDoc"))}
                            {...field}
                          />
                        </FormControl>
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
                        <Label>Registro Médico</Label>
                        <FormControl>
                          <Input
                            placeholder="RM-001"
                            className={cn(fieldErrorByValue(form, "registro"))}
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="especialidad"
                    render={({ field }) => (
                      <FormItem>
                        <Label>Especialidad</Label>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className={cn(fieldErrorByValue(form, "especialidad"))}>
                              <SelectValue placeholder="Selecciona especialidad" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {specialties.map((spec) => (
                              <SelectItem key={spec.code} value={spec.displayName}>
                                {spec.displayName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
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
                    <Label>Nombre</Label>
                    <FormControl>
              <Input
                placeholder="Juan Pérez"
                className={cn(fieldErrorByValue(form, "name"))}
                {...field}
              />
                    </FormControl>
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
                    <Label>Contraseña Temporal</Label>
                    <FormControl>
                      <Input
                        placeholder="••••••••"
                        type="password"
                        className={cn(fieldError(form, "password"))}
                        {...field}
                      />
                    </FormControl>
                    <p className="text-xs text-muted-foreground mt-1">
                      El usuario deberá cambiar esta contraseña al primer ingreso.
                    </p>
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
