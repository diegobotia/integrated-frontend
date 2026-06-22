"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Label,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { ShieldCheck, LogIn } from "lucide-react";
import { useToast } from "@/shared/hooks/use-toast";
import { useAuth, ROLE_DEFAULT_ROUTE, sedeStorage } from "@/features/login/context/AuthContext";
import { axiosClient } from "@/shared/services/httpClient";
import { ENDPOINTS } from "@/shared/lib/api/config";

const loginSchema = z.object({
  email: z.string().min(1, "El correo es obligatorio").email("Ingrese un correo válido"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

type SedeOption = {
  id: number;
  nombre: string;
  direccion: { detalle: string; barrio: string };
};

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const {
    login,
    isAuthenticated,
    role,
    isRoleLoading,
    passwordChangeRequired,
    refreshSede,
  } = useAuth();

  const [loginPhase, setLoginPhase] = useState<"idle" | "authenticated" | "selectingSede">("idle");
  const [sedes, setSedes] = useState<SedeOption[]>([]);
  const [selectedSede, setSelectedSede] = useState<string>("");
  const [sedesLoading, setSedesLoading] = useState(false);
  const [sedesError, setSedesError] = useState<string | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const redirectToApp = () => {
    const targetRoute = role ? ROLE_DEFAULT_ROUTE[role] : "/billing";
    router.push(targetRoute ?? "/billing");
  };

  useEffect(() => {
    if (!isAuthenticated || isRoleLoading) return;
    if (loginPhase !== "authenticated") return;
    if (passwordChangeRequired) {
      router.push("/change-password");
      return;
    }

    setSedesLoading(true);
    setSedesError(null);

    axiosClient
      .get<SedeOption[]>(ENDPOINTS.sedes.list)
      .then(({ data }) => {
        setSedesLoading(false);

        // Backend: { id: number, nombre: string, matriculaMercantil: string, direccion: { detalle, barrio, ... } }
        const sedeList: SedeOption[] = (data ?? []).map((row: any) => ({
          id: row.id,
          nombre: row.nombre,
          direccion: {
            detalle: row.direccion?.detalle ?? "",
            barrio: row.direccion?.barrio ?? "",
          },
        }));

        if (sedeList.length === 0) {
          sedeStorage.remove();
          redirectToApp();
          return;
        }

        if (sedeList.length === 1) {
          sedeStorage.set(String(sedeList[0].id), sedeList[0].nombre, sedeList[0].direccion.barrio);
          refreshSede();
          redirectToApp();
          return;
        }

        setSedes(sedeList);
        setSelectedSede("");
        setLoginPhase("selectingSede");
      })
      .catch((err: any) => {
        setSedesLoading(false);
        const message = err?.response?.data?.message ?? err?.message ?? "Error al cargar sedes";
        console.error("Error fetching sedes:", err);
        setSedesError(message);
      });
  }, [isAuthenticated, isRoleLoading, loginPhase, role, passwordChangeRequired, router]);

  const onSubmit = async ({ email, password }: LoginFormValues) => {
    try {
      await login(email, password);
      setLoginPhase("authenticated");
    } catch (err: any) {
      const message = err?.message || "Ocurrió un error inesperado. Intente nuevamente.";
      toast({ title: "Error de autenticación", description: message, variant: "destructive" });
    }
  };

  const handleSedeConfirm = () => {
    if (!selectedSede) return;
    const sede = sedes.find((s) => String(s.id) === selectedSede);
    sedeStorage.set(selectedSede, sede?.nombre ?? "", sede?.direccion.barrio ?? "");
    refreshSede();
    redirectToApp();
  };

  const showSedePanel = loginPhase === "selectingSede";

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md overflow-hidden">
        <div
          className="flex w-[200%] transition-transform duration-500 ease-in-out"
          style={{ transform: showSedePanel ? "translateX(-50%)" : "translateX(0)" }}
        >
          {/* Panel 1: Login form — visible inicialmente */}
          <div className="w-1/2 shrink-0">
            <Card className="border-border/50 shadow-lg">
              <CardHeader className="text-center pb-4 gap-12">
                <div className="flex justify-start items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded bg-primary">
                    <ShieldCheck className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div className="flex flex-col justify-center items-start">
                    <h1 className="text-[0.9375rem] font-bold text-foreground">Centir Billing System</h1>
                    <p className="text-xs text-left text-muted-foreground">Sistema de Facturación Electrónica</p>
                  </div>
                </div>
                <div>
                  <CardTitle className="text-xl">Iniciar Sesión</CardTitle>
                  <CardDescription>Ingrese sus credenciales para acceder al sistema</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Correo electrónico</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              autoComplete="email"
                              {...field}
                              placeholder="Ingresa tu correo"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contraseña</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="••••••••"
                              autoComplete="current-password"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      className="w-full gap-2"
                      disabled={form.formState.isSubmitting}
                    >
                      <LogIn className="h-4 w-4" />
                      {form.formState.isSubmitting ? "Iniciando sesión..." : "Iniciar sesión"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          {/* Panel 2: Sede selector — visible tras login exitoso */}
          <div className="w-1/2 shrink-0">
            <Card className="border-border/50 shadow-lg h-full ">
              <CardHeader className="text-center pb-4 gap-12">
                <div className="flex justify-start items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded bg-primary">
                    <ShieldCheck className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div className="flex flex-col justify-center items-start">
                    <h1 className="text-[0.9375rem] font-bold text-foreground">Centir Billing System</h1>
                    <p className="text-xs text-left text-muted-foreground">Sistema de Facturación Electrónica</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-10">
                <div className="flex flex-col justify-center items-center gap-1">
                  <CardTitle className="text-xl">Seleccionar sede</CardTitle>
                  <CardDescription>¿Desde qué sede estás ingresando?</CardDescription>
                </div>
                {sedesLoading ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Cargando sedes...
                  </p>
                ) : sedesError ? (
                  <p className="text-sm text-destructive text-center py-4">{sedesError}</p>
                ) : (
                  <>
                    <Label>Sede</Label>
                    <Select value={selectedSede} onValueChange={setSelectedSede}>
                      <SelectTrigger className="w-full h-10">
                        <SelectValue placeholder="Selecciona una sede" />
                      </SelectTrigger>
                      <SelectContent>
                        {sedes.map((sede) => (
                          <SelectItem key={sede.id} value={String(sede.id)}>
                            <span className="flex flex-col items-start gap-0.5 py-1">
                              <span className="text-sms">
                                {sede.direccion.detalle} - {sede.direccion.barrio}
                              </span>
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      className="w-full gap-2"
                      disabled={!selectedSede}
                      onClick={handleSedeConfirm}
                    >
                      <LogIn className="h-4 w-4" />
                      Ingresar al sistema
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
