# Cambios Admisión v2 — Resumen

## Objetivo

Reestructurar el flujo de admisión para integrar el módulo de citas y sentar las bases para dos modelos de facturación (por sesión y acumulado).

---

## 1. Migraciones DB

### 1.1 Mover `appointment_admissions` a `core`
```sql
ALTER TABLE appointments.appointment_admissions SET SCHEMA core;
```
**Estado**: HECHO ✅

### 1.2 `core.entidades` — agregar `tipo_facturacion`
```sql
ALTER TABLE core.entidades 
ADD COLUMN tipo_facturacion VARCHAR NOT NULL DEFAULT 'acumulado'
CHECK (tipo_facturacion IN ('por_sesion', 'acumulado'));
```
**Estado**: HECHO ✅

### 1.3 `core.cuentas_medicas` — hacer `id_recaudo` nullable
```sql
ALTER TABLE core.cuentas_medicas ALTER COLUMN id_recaudo DROP NOT NULL;
```
**Estado**: HECHO ✅

### 1.4 `facturacion.lineas_factura` — agregar FKs débiles
```sql
ALTER TABLE facturacion.lineas_factura 
ADD COLUMN id_admision UUID,
ADD COLUMN id_item_cuenta_medica UUID;
```
**Estado**: HECHO ✅

### 1.5 `facturacion.facturas` — agregar referencia a pago
```sql
ALTER TABLE facturacion.facturas 
ADD COLUMN id_pago UUID;
```
**Estado**: HECHO ✅

---

## 2. Cambios en tipos (`admission-context.types.ts`)

- Nuevo tipo `AppointmentSummary`
- Nuevo tipo `AppointmentDecision = "use" | "skip" | null`
- Nuevas acciones: `SET_APPOINTMENTS`, `SET_SELECTED_APPOINTMENT_ID`, `SET_APPOINTMENT_DECISION`
- Nuevos campos en estado: `appointments`, `selectedAppointmentId`, `appointmentDecision`
**Estado**: HECHO ✅

---

## 3. Cambios en store (`admission.store.ts`)

- Estado inicial con appointments
- Reducers para las 3 nuevas acciones
- Setters: `setAppointments`, `setSelectedAppointmentId`, `setAppointmentDecision`
**Estado**: HECHO ✅

---

## 4. Cambios en `admissionService.ts`

- `getConfirmedAppointmentsByPatientId()`: consulta citas CONFIRMED por `patient_id` + sede
- `linkAppointmentToAdmission()`: inserta vínculo cita-admisión en `core.appointment_admissions`
- `getEntityTipoFacturacion()`: consulta `core.entidades.tipo_facturacion` para decidir estado de cuenta
- `submitAdmission()`: recibe `selectedAppointmentId` y usa `tipo_facturacion` de la entidad
- `AdmissionSubmitRequest`: nuevo campo `selectedAppointmentId`
**Estado**: HECHO ✅

---

## 5. Cambios en búsqueda (`useBusquedaLogic.ts`)

- Primero busca paciente por documento en `core.pacientes`
- Si existe, consulta citas CONFIRMED por `patient_id` + sede
- Guarda citas en store, permite seleccionar/omitir
- **Cuentas médicas removidas del flujo de búsqueda**
**Estado**: HECHO ✅

## 6. Cambios en UI Step 0 (`busqueda.display.tsx`)

- Nuevo bloque "Citas confirmadas" con lista seleccionable (tipo, especialidad, fecha, hora)
- Botones "Continuar con cita" y "Continuar sin cita"
- **Gating de cuentas médicas removido**
**Estado**: HECHO ✅

---

## 7. Cambios en layout (`admission.layout.tsx`)

- Pasa `selectedAppointmentId` a `submitAdmission()`
**Estado**: HECHO ✅

---

## 7. Cambios en layout (`admission.layout.tsx`)

- Pasa `selectedAppointmentId` a `submitAdmission()`
**Estado**: HECHO ✅

---

## 8. Cambios en `submitAdmission()` (`admissionService.ts`)

- Reemplazado el heuristic `!esParticular && tieneSesiones` por consulta a `core.entidades.tipo_facturacion`
- `acumulado` → cuenta queda ABIERTA (acumula sesiones)
- `por_sesion` → cuenta queda CERRADA (one-shot, facturable inmediatamente)
**Estado**: HECHO ✅

---

## 9. RLS en `core.appointment_admissions`

```sql
ALTER TABLE core.appointment_admissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "all_appointment_admissions" ...;
CREATE POLICY "read_appointment_admissions" ...;
```
**Estado**: HECHO ✅

---

## 10. Cambios en Step 1 — Datos Personales

### 10.1 Eliminado bloqueo de campos

Se quitó la lógica de lock/unlock del formulario de datos personales. Ahora todos los campos son siempre editables, sin importar si el paciente fue encontrado o es nuevo. La validación Zod (`Step1Schema`) sigue siendo la que impide avanzar si hay campos vacíos.

**Archivos modificados:**
- `datos-personales.display.tsx`: eliminados `isEditing`, `useEffect` de auto-lock, `onToggleEdit`
- `datos-personales.section.tsx`: eliminado botón Lock/Pencil del header, eliminada prop `onToggleEdit`

### 10.2 Badge de cita seleccionada

Se agregó un indicador visual en Step 1 que muestra la cita seleccionada en Step 0 (si el usuario eligió una). Muestra tipo de cita, especialidad, fecha y hora.

**Archivos modificados:**
- `datos-personales.display.tsx`: lee `selectedAppointmentId` y `appointments` del store, renderiza badge

**Estado**: HECHO ✅

---

## 11. Permisos del schema `appointments`

```sql
GRANT USAGE ON SCHEMA appointments TO authenticated, anon, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA appointments TO authenticated, anon, service_role;
```
**Estado**: HECHO ✅

**Nota**: El cliente de Supabase usa los roles `authenticated`/`anon`. Sin `GRANT USAGE` en el schema, falla con error `42501 permission denied for schema appointments`, incluso si las tablas están expuestas en la Data API.

---

## Pendientes

Ninguno por ahora. Build verificado (TypeScript sin errores).

---

## Modelo de negocio definido

| | `por_sesion` (prepagada) | `acumulado` (ARL) |
|---|---|---|
| Autorización | 1 por sesión | 1 para N sesiones |
| Cuenta médica | Nueva por admisión | Una, N admisiones |
| Facturación | Inmediata por admisión | Al cerrar cuenta |
| Recaudo | Copago por sesión | No aplica (ARL no pide) |
| Facturas generadas | 1 sin recaudo, 2 con recaudo | 1 |

---

## Recaudo → 2 facturas

Cuando hay recaudo, una misma cuenta médica genera:
1. **Factura ERP**: adquirente = entidad, valor = total - copago
2. **Factura Paciente**: adquirente = paciente, valor = copago, con `id_pago`
