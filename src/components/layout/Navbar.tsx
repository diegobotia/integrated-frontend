"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Stethoscope,
  ListChecks,
  Building2,
  FileText,
  LogOut,
  MapPin,
  Minus,
  Plus,
  Rows3,
  Users,
  Activity,
  Calendar,
  ChevronDown,
  Settings,
} from "lucide-react";
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/shared/lib/utils";
import {
  useAuth,
  ROLE_DEFAULT_ROUTE,
  ROLE_NAV_URLS,
} from "@/features/login/context/AuthContext";
import { useSettings } from "@/shared/lib/contexts/SettingsContext";

interface NavTab {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_GROUPS: Record<string, NavTab[]> = {
  facturacion: [
    { title: "Cuentas Médicas", url: "/billing", icon: Stethoscope },
    { title: "Facturas", url: "/invoice-processing", icon: ListChecks },
    { title: "Radicación", url: "/radication", icon: Building2 },
    { title: "Configuración", url: "/billing/configuration", icon: Settings },
  ],
  admisiones: [
    { title: "Admisiones", url: "/admission-concept", icon: Rows3 },
  ],
  pacientes: [
    { title: "Pacientes", url: "/pacientes", icon: Users },
  ],
  admin: [
    { title: "Procedimientos", url: "/admin/procedimientos", icon: FileText },
    { title: "Usuarios", url: "/admin/usuarios", icon: Users },
    { title: "Entidades", url: "/admin/entidades", icon: Building2 },
    { title: "Horarios Doctores", url: "/appointments/admin/schedules", icon: Calendar },
    { title: "Bloqueo", url: "/appointments/admin/bloqueo", icon: Calendar },
    { title: "PQRS", url: "/appointments/admin/pqrs-history", icon: FileText },
  ],
  hce: [
    { title: "Dashboard", url: "/hce", icon: Activity },
    { title: "Nueva Historia", url: "/hce/nueva", icon: FileText },
  ],
  agendas: [
    { title: "Agenda del Día", url: "/appointments/doctor/agenda/day", icon: Calendar },
    { title: "Agenda del Mes", url: "/appointments/doctor/agenda/month", icon: Calendar },
    { title: "Horario Laboral", url: "/appointments/doctor/schedule", icon: Calendar },
  ],
  citas: [
    { title: "Agendar Cita", url: "/appointments/advisor/custom-appointment", icon: Calendar },
  ],
};

const GROUP_LABELS: Record<string, string> = {
  facturacion: "Facturación",
  admisiones: "Admisiones",
  pacientes: "Pacientes",
  admin: "Administración",
  hce: "Historia Clínica",
  agendas: "Agenda",
};

function isPathActive(pathname: string, tab: NavTab): boolean {
  if (pathname === tab.url) return true;
  // Allow prefix matching for tabs that represent nested sections
  // (have more than one path segment), e.g. "/admin/procedimientos"
  // should be active for "/admin/procedimientos/123", but a root
  // one-segment tab like "/hce" should not stay active for
  // "/hce/nueva".
  const segments = tab.url.split("/").filter(Boolean).length;
  if (segments > 1 && pathname.startsWith(tab.url + "/")) return true;
  return false;
}

function isGroupActive(pathname: string, tabs: NavTab[]): boolean {
  return tabs.some((tab) => isPathActive(pathname, tab));
}

export function Navbar() {
  const BASE_FONT_SIZE_PX = 16;
  const pathname = usePathname() ?? "";
  const [hoveredGroup, setHoveredGroup] = useState<string | null>(null);

  const { logout, role, isRoleLoading, name, sedeBarrio, isAuthenticated } = useAuth();
  const displayName = name?.trim() || "Usuario";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  const roleLabel = role ? role.charAt(0).toUpperCase() + role.slice(1) : "";
  const settings = useSettings();
  const fontSizeValues = [
    { value: 12 },
    { value: 16 },
    { value: 20 },
    { value: 24 },
  ] as const;
  const minFontSize = fontSizeValues[0].value;
  const maxFontSize = fontSizeValues[fontSizeValues.length - 1].value;
  const fontSizes = fontSizeValues.map(({ value }) => ({
    value,
    label: `${Math.round((value / BASE_FONT_SIZE_PX) * 100)}%`,
  }));
  const fontSizeLabel =
    fontSizes.find((f) => f.value === settings.fontSize)?.label ||
    `${Math.round((settings.fontSize / BASE_FONT_SIZE_PX) * 100)}%`;
  const canDecreaseFont = settings.fontSize > minFontSize;
  const canIncreaseFont = settings.fontSize < maxFontSize;
  const allowedNavUrls = role ? ROLE_NAV_URLS[role] : [];
  const isUrlAllowed = (url: string) => allowedNavUrls.includes(url);
  const homeUrl = role ? ROLE_DEFAULT_ROUTE[role] : "/billing";

  const visibleGroups = isRoleLoading ? [] : Object.entries(NAV_GROUPS).filter(
    ([, tabs]) => tabs.some((tab) => isUrlAllowed(tab.url)),
  );

  if (isRoleLoading) return null;
  if (!isAuthenticated) return null;
  if (pathname === "/login" || pathname === "/change-password") return null;

  return (
    <div className="sticky top-0 z-10 shrink-0 px-3 pt-3">
      <header className="flex h-14 items-center gap-4 rounded-xl border border-border/40 bg-background/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/80 px-4">
        <Link
          href={homeUrl}
          prefetch={false}
          className="flex items-center gap-2 shrink-0 mr-2"
        >
          <Image
            src="/LOGO.svg"
            alt="Centir"
            width={32}
            height={32}
            className="object-contain"
          />
          <span className="text-sm font-semibold text-foreground hidden sm:block">
            Centir
          </span>
        </Link>

        <nav className="flex items-center gap-0.5 flex-1">
          {visibleGroups.map(([groupKey, tabs]) => {
            const visibleTabs = tabs.filter((tab) => isUrlAllowed(tab.url));
            if (visibleTabs.length === 0) return null;

            if (visibleTabs.length === 1) {
              const tab = visibleTabs[0];
              const Icon = tab.icon;
              const active = isPathActive(pathname, tab);
              return (
                <Link
                  key={tab.url}
                  href={tab.url}
                  prefetch={false}
                  className={cn(
                    "flex h-9 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors hover:bg-primary/10 hover:text-primary",
                    active && "bg-primary/10 text-primary",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.title}</span>
                </Link>
              );
            }

            const active = isGroupActive(pathname, visibleTabs);
            const open = hoveredGroup === groupKey;
            return (
              <Popover
                key={groupKey}
                open={open}
                onOpenChange={(o) => setHoveredGroup(o ? groupKey : null)}
              >
                <PopoverTrigger asChild>
                  <button
                    onMouseEnter={() => setHoveredGroup(groupKey)}
                    className={cn(
                      "flex h-9 items-center gap-1 rounded-md px-3 text-sm font-medium transition-colors hover:bg-primary/10 hover:text-primary",
                      active && "bg-primary/10 text-primary",
                      open && "bg-primary/10 text-primary",
                    )}
                  >
                    {GROUP_LABELS[groupKey] || groupKey}
                    <ChevronDown className="h-3.5 w-3.5 opacity-50" />
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  sideOffset={4}
                  className="w-52 p-1"
                  onMouseEnter={() => setHoveredGroup(groupKey)}
                  onMouseLeave={() => setHoveredGroup(null)}
                >
                  {visibleTabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = isPathActive(pathname, tab);
                    return (
                      <Link
                        key={tab.url}
                        href={tab.url}
                        prefetch={false}
                        onClick={() => setHoveredGroup(null)}
                        className={cn(
                          "flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm transition-colors hover:bg-primary/10 hover:text-primary",
                          isActive && "font-medium text-primary bg-primary/5",
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{tab.title}</span>
                      </Link>
                    );
                  })}
                </PopoverContent>
              </Popover>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full border border-border/40 bg-background/90 text-primary shadow-sm hover:bg-muted"
                aria-label="Cuenta"
              >
                <span className="text-xs font-semibold">
                  {initials || "U"}
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              sideOffset={8}
              className="w-72 p-2 shadow-xl"
            >
              <div className="flex items-center gap-3 px-2 py-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-semibold">
                  {initials || "U"}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {displayName}
                  </p>
                  {roleLabel && (
                    <p className="text-xs text-muted-foreground">
                      {roleLabel}
                    </p>
                  )}
                  {sedeBarrio && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3" />
                      Sede: {sedeBarrio}
                    </p>
                  )}
                </div>
              </div>
              <div className="h-px bg-border/60 my-1" />
              <div className="px-2 py-2">
                <p className="text-xs text-muted-foreground mb-2">
                  Tamaño de letra
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={settings.decreaseFontSize}
                    disabled={!canDecreaseFont}
                    aria-label="Disminuir tamaño de letra"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-sm font-medium text-foreground">
                    {fontSizeLabel}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={settings.increaseFontSize}
                    disabled={!canIncreaseFont}
                    aria-label="Aumentar tamaño de letra"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="h-px bg-border/60 my-1" />
              <div className="px-2 py-2">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-2 text-destructive hover:bg-destructive/10"
                    >
                      <LogOut className="h-4 w-4" />
                      Cerrar sesión
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Cerrar sesión?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Se cerrará tu sesión actual. Tendrás que volver a
                        iniciar sesión para acceder al sistema.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={logout}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Cerrar sesión
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </header>
    </div>
  );
}
