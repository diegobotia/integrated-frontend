# Plan de Migración — App Unificada Centir

## Objetivo

Fusionar 3 frontends independientes en una sola app Next.js 16:
- `billing-module-frontend` (Next.js 16, shadcn/ui, Supabase Auth)
- `hce-module-frontend` (Next.js 14, CSS custom, JWT propio)
- `appointment-module-dashboard-frontend` (Vite + React, react-router-dom)

Resultado: un solo `npm run dev` levanta todo, navbar compartido, auth unificada (Supabase), cada módulo mantiene su desarrollo independiente.

---

## Estructura objetivo

```
app-unificada/
├── src/
│   ├── app/
│   │   ├── layout.tsx              ← Root: AppProviders + Navbar + {children}
│   │   ├── page.tsx                ← Landing → redirect por rol
│   │   ├── (auth)/                 ← Autenticación unificada (Supabase)
│   │   │   ├── login/page.tsx
│   │   │   └── change-password/page.tsx
│   │   ├── (billing)/              ← Módulo de facturación
│   │   │   ├── layout.tsx          ← ProtectedRoute + AppLayout (navbar propio del módulo)
│   │   │   ├── billing/page.tsx
│   │   │   ├── radication/page.tsx
│   │   │   ├── invoice-processing/page.tsx
│   │   │   ├── admission-concept/page.tsx
│   │   │   └── admin/...
│   │   ├── (hce)/                  ← Módulo de historias clínicas
│   │   │   ├── layout.tsx          ← ProtectedRoute + estilos HCE
│   │   │   ├── page.tsx            ← Dashboard HCE
│   │   │   ├── nueva/page.tsx
│   │   │   ├── historias/[id]/
│   │   │   │   ├── page.tsx
│   │   │   │   └── editar/page.tsx
│   │   │   └── admin/page.tsx      ← Gestión de médicos (adaptada)
│   │   └── (appointments)/         ← Módulo de citas
│   │       ├── layout.tsx
│   │       └── page.tsx
│   ├── index.css                   ← CSS global shadcn (base)
│   ├── components/
│   │   ├── ui/                     ← 55+ shadcn/ui (de billing)
│   │   ├── layout/                 ← AppProviders, ProtectedRoute, Navbar compartido
│   │   └── shared/                 ← Componentes compartidos
│   ├── features/
│   │   ├── billing/                ← Lógica de negocio de facturación
│   │   ├── hce/                    ← Lógica de HCE (migrada)
│   │   ├── appointments/           ← Lógica de citas (migrada de Vite)
│   │   └── login/context/          ← AuthContext (global, de billing)
│   ├── domain/                     ← Modelos de dominio
│   └── shared/                     ← lib, hooks, services, types globales
├── public/                         ← Assets estáticos
├── package.json                    ← Dependencias unificadas
├── tailwind.config.ts              ← Config Tailwind (shadcn + colores clinica)
├── tsconfig.json                   ← Config TypeScript
└── next.config.mjs                 ← Config Next.js
```

---

## Fase 1 — Base unificada ✅ COMPLETADA

### 1.1 Copia de billing como molde
- Se copió `billing-module-frontend/` → `app-unificada/` (excluyendo node_modules, .next, .env.local)
- Billing es la base porque ya tiene Next.js 16, shadcn/ui, Supabase Auth y la infraestructura completa

### 1.2 Dependencias consolidadas
- **Base**: todas las de billing (Next 16, React 18, shadcn/ui, TanStack Query, Zustand, react-hook-form, zod, recharts, etc.)
- **Agregadas de HCE**: `axios ^1.6.8`, `jspdf ^2.5.1`, `jspdf-autotable ^3.8.2`, `react-hot-toast ^2.4.1`
- **Agregadas de Appointments**: `react-router-dom` ya existía en billing
- **Supabase**: unificado a `^2.105.4` (la más reciente)
- **lucide-react**: se mantiene `^0.462.0` de billing (más nueva que la de HCE `^0.383.0`)

### 1.3 Configuraciones unificadas
- `tailwind.config.ts`: agregados colores `clinica` de HCE (escala completa: 50-950)
- `next.config.mjs`: heredado de billing, sin cambios necesarios
- `tsconfig.json`: paths `@/*` → `src/*`
- Puerto de desarrollo: `3000` (antes 3001)
- Metadata: actualizada a "Centir — Sistema Integral de Gestión"

### 1.4 Landing page
- `src/app/page.tsx` ahora es role-aware: redirige a `/billing` (o ruta por defecto del rol) si está autenticado, o a `/login` si no

### 1.5 Verificación
```bash
cd app-unificada && npm install && npm run build
```

---

## Fase 2 — Mover billing a route group `(billing)/`

### Objetivo
Reorganizar las rutas de billing dentro de un route group para namespacing.

### Pasos

#### 2.1 Mover archivos de rutas
```
src/app/(app)/* → src/app/(billing)/*
```
- `src/app/(app)/layout.tsx` → `src/app/(billing)/layout.tsx`
- `src/app/(app)/billing/` → `src/app/(billing)/billing/`
- `src/app/(app)/radication/` → `src/app/(billing)/radication/`
- `src/app/(app)/invoice-processing/` → `src/app/(billing)/invoice-processing/`
- `src/app/(app)/admission-concept/` → `src/app/(billing)/admission-concept/`
- `src/app/(app)/admin/` → `src/app/(billing)/admin/`

#### 2.2 Actualizar imports
- Buscar `from "@/app/(app)/` y reemplazar por `from "@/app/(billing)/` (si existen imports de layouts)
- Las rutas en `AuthContext.tsx` (`ALL_ALLOWED_PREFIXES`, `ROLE_CONFIG`) se mantienen igual porque las rutas no cambian de nombre

#### 2.3 Mover lógica de features
```
src/features/admin/     → src/features/billing/admin/
src/features/admission/  → src/features/billing/admission/
src/features/invoice-processing/ → src/features/billing/invoice-processing/
src/features/radication/ → src/features/billing/radication/
src/features/medical-accounts/ → src/features/billing/medical-accounts/
```
- `src/features/login/` se queda global (es la auth unificada)

#### 2.4 Mover domain
```
src/domain/ → src/features/billing/domain/  (o se deja global si es compartido)
```

#### 2.5 Verificación
- `npm run build` debe compilar sin errores
- Las rutas existentes de billing deben seguir funcionando: `/billing`, `/radication`, etc.

### Tiempo estimado: 1-2h

---

## Fase 3 — Migrar HCE a route group `(hce)/`

### Objetivo
Integrar el módulo de historias clínicas usando la auth de Supabase.

### 3.1 Copiar archivos del módulo HCE

**Rutas:**
```
hce-module-frontend/app/page.tsx      → src/app/(hce)/page.tsx
hce-module-frontend/app/nueva/        → src/app/(hce)/nueva/
hce-module-frontend/app/historias/    → src/app/(hce)/historias/
hce-module-frontend/app/admin/page.tsx → src/app/(hce)/admin/page.tsx

# Estas se ELIMINAN — se usa login unificado de billing:
hce-module-frontend/app/login/page.tsx       → ELIMINAR
hce-module-frontend/app/admin/login/page.tsx  → ELIMINAR
```

**Componentes y lógica:**
```
hce-module-frontend/components/  → src/features/hce/components/
hce-module-frontend/lib/         → src/features/hce/lib/
hce-module-frontend/types/       → src/features/hce/types/
```

**Estilos:**
```
hce-module-frontend/app/globals.css → src/features/hce/styles/hce-globals.css
```
Se importa en `src/app/(hce)/layout.tsx`.

### 3.2 Adaptar auth de HCE a Supabase

Este es el cambio más crítico. Cada archivo que toca localStorage o el JWT propio de HCE debe modificarse.

#### Archivo: `src/features/hce/lib/auth.ts`
**Se elimina completamente.** Sus funciones (`guardarToken`, `obtenerToken`, `decodificarToken`, `obtenerMedicoSesion`, `estaAutenticado`, `esAdmin`, `eliminarToken`) se reemplazan por el contexto de auth unificado.

#### Archivo: `src/features/hce/components/AuthGuard.tsx`
**Se elimina.** Se reemplaza por `ProtectedRoute` de `@/components/layout/ProtectedRoute`.

#### Archivo: `src/features/hce/lib/api.ts`
Cambios necesarios:
```diff
- import { obtenerToken, eliminarToken } from '@/lib/auth'
+ import { tokenStorage } from '@/shared/services/httpClient'

  api.interceptors.request.use(config => {
-   const token = obtenerToken()
+   const token = tokenStorage.get()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  api.interceptors.response.use(
    response => response,
    error => {
      if (error.response?.status === 401) {
-       eliminarToken()
+       tokenStorage.remove()
        if (typeof window !== 'undefined') {
-         window.location.href = '/login'
+         window.location.href = '/login'
        }
      }
      return Promise.reject(error)
    }
  )
```

#### Archivo: `src/app/(hce)/page.tsx` (dashboard HCE)
Cambios:
```diff
- import AuthGuard from '@/components/AuthGuard'
- const [usuario, setUsuario] = useState('')
- useEffect(() => {
-   const u = localStorage.getItem('hc_usuario') || ''
-   setUsuario(u)
- }, [])
+ import { useAuth } from '@/features/login/context/AuthContext'
+ const { name } = useAuth()  // nombre del médico desde perfil Supabase
```
- Eliminar referencias a `localStorage.getItem('hc_usuario')`
- Eliminar `handleLogout` que borra `hc_auth` y `hc_usuario` — se usa `useAuth().logout()`
- El resto de la lógica de UI se mantiene igual

#### Archivo: `src/app/(hce)/nueva/page.tsx`
Cambios:
```diff
- import { obtenerMedicoSesion } from '@/lib/auth'
- const medico = obtenerMedicoSesion()
+ import { useAuth } from '@/features/login/context/AuthContext'
+ // obtener datos del médico desde el perfil en Supabase/core
+ // (se necesita un hook o servicio que consulte core.profiles + tabla de médicos)
```
- `obtenerMedicoSesion()` decodifica el JWT para obtener medicoId, nombre, especialidad, etc.
- Con Supabase, esta información debe venir de una consulta a la DB
- **Requiere servicio nuevo**: `src/features/hce/lib/medicoProfile.ts` que consulte el perfil del médico

#### Archivo: `src/app/(hce)/admin/page.tsx`
Cambios:
```diff
- import { obtenerToken, eliminarToken } from '@/lib/auth'
- const authHeaders = () => ({
-   headers: { Authorization: `Bearer ${obtenerToken()}` }
- })
+ import { tokenStorage } from '@/shared/services/httpClient'
+ const authHeaders = () => ({
+   headers: { Authorization: `Bearer ${tokenStorage.get()}` }
+ })
```
- Agregar `AuthGuard` → `ProtectedRoute` (ya se hace en el layout)
- Reemplazar `eliminarToken()` por `tokenStorage.remove()`

#### Archivo: `src/app/(hce)/layout.tsx` (NUEVO)
```tsx
"use client";

import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import "@/features/hce/styles/hce-globals.css";

export default function HceLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
```

### 3.3 Crear servicio de perfil de médico para HCE

Nuevo archivo: `src/features/hce/lib/medicoProfile.ts`

```ts
import { supabase } from "@/shared/lib/supabase/client";

export interface MedicoProfile {
  medicoId: string;
  nombre: string;
  apellido: string;
  tipoDoc: string;
  numDoc: string;
  registroHash: string;
  especialidad: string;
}

// Obtiene los datos del médico desde la tabla de médicos en Supabase/core
// usando el userId del usuario autenticado
export async function getMedicoProfile(userId: string): Promise<MedicoProfile | null> {
  const { data, error } = await supabase
    .schema("core")
    .from("medicos")  // o la tabla que corresponda
    .select("*")
    .eq("auth_user_id", userId)
    .single();

  if (error || !data) return null;
  return data as MedicoProfile;
}
```

**Nota**: El nombre de la tabla y los campos dependen del esquema real en Supabase. Puede ser `core.profiles` con un join a una tabla de médicos.

### 3.4 CSS scoping

**Estrategia**: Las variables CSS de HCE (`--c-primary`, `--c-bg`, `--c-text`, etc.) usan nombres distintos a las de shadcn (`--primary`, `--background`, etc.), por lo que NO colisionan. Sin embargo, HCE define estilos base en `body` y `*`:

```css
/* Estos estilos base se deben ELIMINAR de hce-globals.css */
/* porque Tailwind/shadcn ya manejan el body */
* { box-sizing: border-box; }        ← ELIMINAR (Tailwind lo tiene)
body { ... }                          ← ELIMINAR o scoplear
::-webkit-scrollbar { ... }          ← Puede quedarse (es global pero inofensivo)
```

Las clases específicas (`.section-card`, `.field-input`, `.btn-primary`, `.badge`, etc.) se mantienen — no colisionan con shadcn porque son nombres distintos.

### 3.5 Modificaciones necesarias en el backend HCE

El backend HCE debe:
1. **Aceptar JWT de Supabase** en lugar de su JWT propio
2. **Validar el token** usando la clave pública de Supabase (JWKS endpoint)
3. **Extraer el `sub` (userId)** del JWT de Supabase
4. **Buscar el médico** en la DB por `auth_user_id` en lugar de decodificar el token

Endpoints que cambian:
- `DELETE /api/auth/login` y `POST /api/auth/admin/login` → ya no se usan
- Todos los endpoints protegidos → aceptar `Authorization: Bearer <supabase_jwt>`

Configuración necesaria en el backend:
```properties
# application.properties
supabase.jwt.secret=${SUPABASE_JWT_SECRET}
# o
supabase.jwks.url=https://wlqmuxyxrnibunqtpcet.supabase.co/auth/v1/.well-known/jwks.json
```

### Tiempo estimado: 8-12h

---

## Fase 4 — Migrar Appointments (Vite → Next.js)

### Objetivo
Convertir la app Vite + React a Next.js App Router e integrarla como módulo.

### 4.1 Analizar la app actual

La app de appointments tiene:
- `src/App.tsx` — entry point con react-router-dom
- `src/routes/` — definición de rutas con react-router
- `src/layouts/` — layouts compartidos
- `src/components/` — componentes UI
- `src/features/` — lógica de negocio
- `src/hooks/` — hooks personalizados
- `src/store/` — estado (probablemente Zustand o Context)
- `src/services/` — llamadas API
- `src/types/` — tipos TypeScript
- `src/constants/` — constantes
- `src/mocks/` — datos mock

### 4.2 Migrar rutas a file-based routing

Cada ruta de react-router se convierte en una carpeta con `page.tsx`:

```
react-router                    → Next.js App Router
/                             → src/app/(appointments)/page.tsx
/dashboard                    → src/app/(appointments)/dashboard/page.tsx
/appointments                 → src/app/(appointments)/appointments/page.tsx
/appointments/:id             → src/app/(appointments)/appointments/[id]/page.tsx
/appointments/new             → src/app/(appointments)/appointments/new/page.tsx
/schedule                     → src/app/(appointments)/schedule/page.tsx
/settings                     → src/app/(appointments)/settings/page.tsx
```

### 4.3 Adaptar el código

**Reemplazos automáticos:**
| Vite | Next.js |
|------|---------|
| `import.meta.env.VITE_*` | `process.env.NEXT_PUBLIC_*` |
| `useNavigate()` | `useRouter().push()` |
| `useParams()` | `useParams()` (igual en Next.js) |
| `useSearchParams()` | `useSearchParams()` (igual) |
| `<Link to="">` | `<Link href="">` |
| `<Outlet />` | `{children}` en layout |
| `<Navigate to="">` | `router.replace()` |

**Layouts:**
- El layout principal de appointments se convierte en `src/app/(appointments)/layout.tsx`
- Wrappea con `ProtectedRoute` de billing

**Estado global:**
- Si usa Zustand → compatible, sin cambios
- Si usa React Context → compatible, sin cambios
- Si usa Redux → compatible, mover providers al layout

**Llamadas API:**
- Adaptar para usar `httpClient` de billing (token automático) en lugar de fetch/axios directo
- O mantener su propio servicio API si es necesario

**Estilos:**
- Si usa Tailwind → compatible, agregar al `content` del `tailwind.config.ts`
- Si usa CSS Modules → compatible
- Si usa styled-components → requiere configuración adicional en Next.js

### 4.4 Estructura final

```
src/features/appointments/
├── components/         ← componentes UI específicos
├── hooks/              ← hooks personalizados
├── services/           ← llamadas API
├── store/              ← estado global
├── types/              ← tipos
├── constants/          ← constantes
├── utils/              ← utilidades
└── styles/             ← estilos específicos (opcional)

src/app/(appointments)/
├── layout.tsx          ← ProtectedRoute + layout del módulo
├── page.tsx            ← dashboard principal
├── appointments/
│   ├── page.tsx
│   ├── new/page.tsx
│   └── [id]/page.tsx
├── schedule/page.tsx
└── settings/page.tsx
```

### 4.5 Auth

- Eliminar cualquier auth propia
- Usar `ProtectedRoute` de billing
- Usar `useAuth()` para datos del usuario
- Las llamadas API usan `tokenStorage` de billing

### Tiempo estimado: 10-14h

---

## Fase 5 — Navbar compartido

### Objetivo
Extraer el navbar de `AppLayout.tsx` y ponerlo en el layout raíz para que todos los módulos lo compartan.

### 5.1 Extraer componente Navbar

Crear `src/components/layout/Navbar.tsx` con el código del header de `AppLayout.tsx:112-361`:

```tsx
// src/components/layout/Navbar.tsx
"use client";

import { useAuth, ROLE_DEFAULT_ROUTE, ROLE_NAV_URLS } from "@/features/login/context/AuthContext";
import { usePathname } from "next/navigation";
// ... resto de imports y lógica del navbar actual
```

### 5.2 Hacer el navbar multi-módulo

El navbar debe detectar en qué módulo está el usuario y mostrar los tabs correspondientes:

```tsx
const MODULE_TABS = {
  billing: [
    { title: "Cuentas Médicas", url: "/billing", icon: Stethoscope },
    { title: "Facturas", url: "/invoice-processing", icon: ListChecks },
    { title: "Radicación", url: "/radication", icon: Building2 },
    { title: "Admisiones", url: "/admission-concept", icon: Rows3 },
    { title: "Procedimientos", url: "/admin/procedimientos", icon: FileText },
    { title: "Usuarios", url: "/admin/usuarios", icon: Users },
    { title: "Entidades", url: "/admin/entidades", icon: Building2 },
  ],
  hce: [
    { title: "Dashboard", url: "/hce", icon: Activity },
    { title: "Nueva Historia", url: "/hce/nueva", icon: FileText },
    { title: "Administración", url: "/hce/admin", icon: ShieldCheck },
  ],
  appointments: [
    { title: "Dashboard", url: "/appointments", icon: Calendar },
    { title: "Citas", url: "/appointments/appointments", icon: Clock },
    { title: "Agenda", url: "/appointments/schedule", icon: CalendarDays },
  ],
};
```

El módulo activo se detecta por `pathname.startsWith("/hce")`, etc.

### 5.3 Actualizar root layout

```tsx
// src/app/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <AppProviders>
          <Navbar />
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
```

### 5.4 Actualizar AppLayout de billing

El `AppLayout` actual debe simplificarse: el navbar se quita y solo queda el wrapper de ProtectedRoute + main:

```tsx
// src/app/(billing)/layout.tsx
export default function BillingLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <div className="flex h-screen w-full flex-col overflow-hidden bg-muted/30">
        <main className="flex-1 min-h-0 overflow-y-auto flex flex-col p-3 bg-muted/30 gap-2">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}
```

### 5.5 Actualizar roles para incluir rutas de HCE y Appointments

En `AuthContext.tsx`, agregar las rutas de los nuevos módulos a `ALL_ALLOWED_PREFIXES` y `ROLE_CONFIG`:

```tsx
const ALL_ALLOWED_PREFIXES = [
  // Billing
  "/billing", "/invoice-processing", "/radication", "/admission-concept",
  "/admin/procedimientos", "/admin/usuarios", "/admin/entidades",
  // HCE
  "/hce",
  // Appointments
  "/appointments",
];
```

### Tiempo estimado: 2-3h

---

## Fase 6 — Variables de entorno y configuración final

### 6.1 Archivo `.env.local` unificado

```bash
# app-unificada/.env.local
NEXT_PUBLIC_APP_MODE=dev

# Backend principal (billing + HCE comparten)
NEXT_PUBLIC_API_URL=http://localhost:8080

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://wlqmuxyxrnibunqtpcet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_ac5crjGixKgZfV9A20OxXQ_DvBt7n2-
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci... (server-only)

# Si HCE necesita un backend separado en el futuro:
# NEXT_PUBLIC_HCE_API_URL=http://localhost:8081
```

### 6.2 Actualizar `.env.example`

Mantener el template sin secretos reales.

### Tiempo estimado: 30min

---

## Checklist de verificación por fase

### Fase 2 (Billing)
- [ ] `npm run build` compila sin errores
- [ ] `/login` funciona (login unificado Supabase)
- [ ] `/billing` carga el dashboard de cuentas médicas
- [ ] `/radication` carga la página de radicación
- [ ] `/admin/usuarios` carga gestión de usuarios
- [ ] Navegación entre tabs funciona

### Fase 3 (HCE)
- [ ] `npm run build` compila sin errores
- [ ] Login unificado redirige correctamente a `/hce` para roles de médico
- [ ] `/hce` carga el dashboard de historias clínicas
- [ ] `/hce/nueva` carga el formulario de nueva historia
- [ ] `/hce/historias/[id]` carga el detalle
- [ ] `/hce/historias/[id]/editar` carga la edición
- [ ] `/hce/admin` carga la gestión de médicos (solo admin)
- [ ] API calls a backend HCE usan el token de Supabase
- [ ] Estilos de HCE no rompen los de billing ni viceversa

### Fase 4 (Appointments)
- [ ] `npm run build` compila sin errores
- [ ] `/appointments` carga el dashboard de citas
- [ ] Navegación interna del módulo funciona
- [ ] API calls usan el token de Supabase
- [ ] Estilos no colisionan

### Fase 5 (Navbar)
- [ ] Navbar visible en todas las rutas
- [ ] Tabs cambian según el módulo activo
- [ ] Avatar y menú de usuario funcionan globalmente
- [ ] Logout limpia sesión globalmente
- [ ] Notificaciones visibles en todos los módulos

### Fase 6 (Configuración)
- [ ] `.env.local` tiene todas las variables necesarias
- [ ] Build de producción funciona (`npm run build`)
- [ ] `npm run dev` levanta en puerto 3000

---

## Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|-----------|
| Backend HCE no acepta JWT de Supabase | Alto — HCE no funciona | Token bridge en frontend como plan B, o modificar backend HCE |
| CSS de HCE colisiona con shadcn | Medio — UI rota | Usar `@layer` en CSS o prefijar clases de HCE |
| Appointments usa APIs no compatibles con Next.js | Medio | Identificar temprano en Fase 4.1, migrar o wrappear |
| Roles de Supabase no mapean bien a HCE | Medio — permisos incorrectos | Agregar columna `role` en `core.profiles` o tabla de unión |
| Dependencias con breaking changes | Bajo — build falla | Resolver una por una, forzar resoluciones en package.json |

---

## Resumen de tiempos

| Fase | Descripción | Estado | Tiempo est. |
|------|-------------|--------|-------------|
| 1 | Base unificada | ✅ Completada | 2h |
| 2 | Mover billing a `(billing)/` | ⬜ Pendiente | 1-2h |
| 3 | Migrar HCE a `(hce)/` + auth Supabase | ⬜ Pendiente | 8-12h |
| 4 | Migrar Appointments a `(appointments)/` | ⬜ Pendiente | 10-14h |
| 5 | Navbar compartido multi-módulo | ⬜ Pendiente | 2-3h |
| 6 | Variables de entorno y build final | ⬜ Pendiente | 0.5h |
| **Total** | | | **24-34h** |
