# Frontend - Billing IPS Centir

## Descripción

Este proyecto es un frontend para la gestión de facturación, radicación y atenciones médicas en IPS Centir, construido con Next.js y TypeScript.

## Estructura de carpetas

- `src/app/` — Entrypoints y rutas de la app (Next.js App Router)
- `src/components/` — Componentes UI reutilizables y específicos de dominio
- `src/features/` — Lógica de negocio y hooks de dominio (debe centralizarse aquí)
- `src/context/` — Contextos globales (ej: autenticación)
- `src/data/` — Datos mock y fixtures
- `src/hooks/` — Hooks reutilizables (paginación, filtros, etc.)
- `src/lib/` — Utilidades generales y helpers
- `src/services/` — Servicios de acceso a APIs y lógica externa
- `src/types/` — Tipos TypeScript globales
- `src/utils/` — Utilidades varias

## Instalación

```bash
npm install
npm run dev
```

## Variables de entorno

Crear el archivo `.env.local` con base en `.env.example`:

```bash
cp .env.example .env.local
```

Variables requeridas:

- `NEXT_PUBLIC_API_URL`: URL base del backend REST.
- `NEXT_PUBLIC_SUPABASE_URL`: URL de Supabase (local o remota).
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: clave pública anónima de Supabase.

Para Supabase local, estas variables se obtienen al ejecutar:

```bash
supabase start
```

## Convenciones

- Código y nombres de archivos en inglés
- Textos de UI en español
- Componentes puros, lógica de negocio en hooks/services
- Usar barriles (`index.ts`) para facilitar imports

## Decisiones técnicas

- Next.js App Router
- TailwindCSS para estilos
- Radix UI y Lucide para componentes e íconos
- React Query para manejo de datos remotos

## Contribución

1. Crea una rama descriptiva
2. Haz PRs pequeños y enfocados
3. Sigue las convenciones de nombres y estructura

---

> Para detalles de arquitectura y flujos, consulta la documentación en `/docs/` (por crear)# integrated-frontend
