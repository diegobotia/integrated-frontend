"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "@/components/ui/sonner";
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from "@/components/ui";
import { supabase } from "@/shared/lib/supabase/client";
import {
  useAuth,
  ROLE_DEFAULT_ROUTE,
} from "@/features/login/context/AuthContext";

const schema = z
  .object({
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres"),
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, {
    message: "Las contraseñas no coinciden",
    path: ["confirm"],
  });

type FormValues = z.infer<typeof schema>;

export default function ChangePasswordPage() {
  const router = useRouter();
  const { role, clearPasswordChangeRequired } = useAuth();
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setIsSaving(true);
    try {
      // Update password in Supabase Auth for current user
      const { error: updateError } = await supabase.auth.updateUser({
        password: values.password,
      });

      if (updateError) {
        console.error("Error updating auth password:", updateError);
        toast.error("No se pudo actualizar la contraseña");
        setIsSaving(false);
        return;
      }

      // Get current user to obtain id
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        console.error("Error getting user after password update:", userError);
        toast.error("No se pudo verificar el usuario");
        setIsSaving(false);
        return;
      }

      // Clear password_change_required in profiles
      const { error: profileError } = await supabase
        .schema("core")
        .from("profiles")
        .update({ password_change_required: false })
        .eq("id", user.id);

      if (profileError) {
        console.warn(
          "Could not clear password_change_required flag:",
          profileError,
        );
      }

      clearPasswordChangeRequired();

      toast.success("Contraseña actualizada correctamente");

      // Redirect to role default route or billing
      const target = role
        ? (ROLE_DEFAULT_ROUTE[role] ?? "/billing")
        : "/billing";
      router.replace(target);
    } catch (err) {
      console.error(err);
      toast.error("Ocurrió un error");
    } finally {
      setIsSaving(false);
    }
  });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="w-1/4 border-border/50 shadow-lg rounded-lg p-12">
        <h1 className="text-2xl font-semibold mb-4">Cambiar contraseña</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Debes cambiar tu contraseña antes de continuar.
        </p>

        <Form {...form}>
          <form onSubmit={onSubmit} className="space-y-4">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nueva contraseña</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Nueva contraseña"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirm"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirmar contraseña</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Confirmar contraseña"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center justify-end">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Guardando..." : "Cambiar contraseña"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
