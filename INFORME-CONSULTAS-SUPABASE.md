# Informe Completo de Consultas a Supabase — Centir Billing Frontend

> **Total: 117 consultas directas a Supabase** | Fecha: 2 Jun 2026  
> Proyecto: Next.js 16 App Router — IPS Centir (Colombia)

---

## Índice

1. [Clientes Supabase](#1-clientes-supabase)
2. [Autenticación](#2-autenticación)
3. [Catálogos / Opciones](#3-catálogos--opciones)
4. [Admisiones](#4-admisiones)
5. [Entidades](#5-entidades)
6. [Usuarios](#6-usuarios)
7. [Procedimientos y CUPS](#7-procedimientos-y-cups)
8. [Facturación / Radicación](#8-facturación--radicación)
9. [Cuentas Médicas](#9-cuentas-médicas)
10. [HCE / Perfil Médico](#10-hce--perfil-médico)
11. [Storage](#11-storage)
12. [Stored Procedures (RPCs)](#12-stored-procedures-rpcs)
13. [Resumen por Schema](#13-resumen-por-schema)
14. [Observaciones para Migración](#14-observaciones-para-migración)

---

## 1. Clientes Supabase

### 1.1 Cliente anónimo (`supabase`)

**Archivo:** `src/shared/lib/supabase/client.ts`

```typescript
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(url, anonKey, {
  auth: { persistSession: true, storage: cookies },
});
```

- Usa `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Persistencia de sesión via cookies
- **Usado en:** todos los servicios cliente/servidor salvo acciones admin

### 1.2 Cliente admin (`supabaseAdmin`)

**Archivo:** `src/features/billing/admin/usuarios/actions/usuarios.actions.ts`

```typescript
const supabaseAdmin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!);
```

- Usa `SUPABASE_SERVICE_ROLE_KEY` (server-only, nunca se expone al browser)
- **Usado en:** acciones privilegiadas: crear usuarios, resetear contraseñas, crear médicos

---

## 2. Autenticación

### 2.1 `authService.ts` — Servicio de autenticación

**Archivo:** `src/shared/services/authService.ts`

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| A1 | `.from("profiles").select("role:roles(nombre), name, esta_activo").eq("id", userId).single()` | `core` | 14-19 | `{ role: { nombre }, name, esta_activo }` — Rol, nombre y estado activo del usuario autenticado |
| A2 | `supabase.auth.signInWithPassword(credentials)` | Auth | 46 | `{ session: { access_token, user } }` — Token JWT y datos de sesión |
| A3 | `supabase.auth.getSession()` | Auth | 66 | `{ session: { access_token } }` — Token JWT de la sesión actual (restauración) |
| A4 | `supabase.auth.signOut({ scope: "local" })` | Auth | 70 | Cierra sesión solo en el dispositivo actual (sin invalidar refresh token global) |
| A5 | `supabase.auth.onAuthStateChange(callback)` | Auth | 88-92 | Suscripción a eventos de cambio de estado auth (login, logout, token refresh) |
| A6 | `supabase.auth.signOut()` | Auth | 105 | Cierra sesión globalmente (invalida refresh token) |

### 2.2 `AuthContext.tsx` — Contexto de autenticación

**Archivo:** `src/features/login/context/AuthContext.tsx`

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| AC1 | `supabase.auth.getUser()` | Auth | 210 | `{ user: { id } }` — ID del usuario autenticado para resolver su rol |
| AC2 | `supabase.auth.getSession()` | Auth | 214 | `{ session: { user: { id } } }` — Fallback si `getUser()` retorna null |
| AC3 | `.from("profiles").select("password_change_required").eq("id", userId).single()` | `core` | 240-245 | `{ password_change_required: boolean }` — Determina si el usuario debe ser forzado a cambiar contraseña |

### 2.3 `login/page.tsx` — Página de login

**Archivo:** `src/app/(auth)/login/page.tsx`

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| LP1 | `.from("sede").select("id, nombre, direccion(detalle, barrio)").order("nombre")` | `core` | 86-90 | `[{ id, nombre, direccion: { detalle, barrio } }]` — Lista de sedes disponibles para selección post-login |

### 2.4 `change-password/page.tsx` — Cambio de contraseña

**Archivo:** `src/app/(auth)/change-password/page.tsx`

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| CP1 | `supabase.auth.updateUser({ password })` | Auth | 53 | Actualiza la contraseña del usuario en Supabase Auth |
| CP2 | `supabase.auth.getUser()` | Auth | 65-68 | `{ user: { id } }` — ID del usuario tras el cambio de contraseña |
| CP3 | `.from("profiles").update({ password_change_required: false }).eq("id", user.id)` | `core` | 78-82 | Elimina la bandera de cambio de contraseña obligatorio en el perfil |

---

## 3. Catálogos / Opciones

### 3.1 `optionsService.ts` — Servicio de catálogos

**Archivo:** `src/shared/services/optionsService.ts`

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| O1 | `.from("departamento").select("codigo, nombre, municipio:municipio_cod_departamento_fkey(cod, nombre)").order("nombre")` | `core` | 21-32 | `[{ codigo, nombre, municipio: [{ cod, nombre }] }]` — Departamentos con municipios anidados |
| O2 | `.from("tipo_identificacion").select("codigo, descripcion")` | `core` | 48-51 | `[{ codigo, descripcion }]` — Tipos de identificación (CC, TI, CE, PA, etc.) |
| O3 | `.from("generos").select("id, descripcion")` | `core` | 68-71 | `[{ id, descripcion }]` — Géneros |
| O4 | `.from("estados_civil").select("id, descripcion")` | `core` | 84-87 | `[{ id, descripcion }]` — Estados civiles |
| O5 | `.from("ocupaciones").select("id, descripcion")` | `core` | 100-103 | `[{ id, descripcion }]` — Ocupaciones |
| O6 | `.from("grupos_sanguineos").select("id, descripcion")` | `core` | 116-119 | `[{ id, descripcion }]` — Grupos sanguíneos (O+, A+, B+, etc.) |
| O7 | `.from("escolaridades").select("id, descripcion")` | `core` | 132-135 | `[{ id, descripcion }]` — Niveles de escolaridad |
| O8 | `.from("paises").select("id, descripcion")` | `core` | 148-151 | `[{ id, descripcion }]` — Países de origen |
| O9 | `.from("tipo_usuario").select("cod, descripcion")` | `core` | 164-167 | `[{ cod, descripcion }]` — Tipos de usuario (entidad del sistema de salud) |
| O10 | `.from("entidades").select("id, razon_social, cobertura:cod_cobertura_salud(descripcion)")` | `core` | 180-183 | `[{ id, razon_social, cobertura: { descripcion } }]` — Entidades con tipo de cobertura |
| O11 | `.from("zonas_territoriales").select("cod, descripcion")` | `core` | 196-199 | `[{ cod, descripcion }]` — Zonas territoriales (urbana/rural) |
| O12 | `.from("parentescos").select("id, nombre").order("nombre")` | `core` | 212-216 | `[{ id, nombre }]` — Parentescos (familiar, acompañante, etc.) |
| O13 | `.from("tipo_recaudo").select("codigo, descripcion").order("descripcion")` | `core` | 230-234 | `[{ codigo, descripcion }]` — Tipos de recaudo (copago, cuota moderadora, etc.) |

---

## 4. Admisiones

### 4.1 `admissionService.ts` — Servicio de admisiones

**Archivo:** `src/shared/services/admissionService.ts` (32 consultas)

#### 4.1.1 Consultas auxiliares

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| AD1 | `.from("entidades").select("tipo_facturacion").eq("id", entityId).single()` | `core` | 69-74 | `{ tipo_facturacion: "POR_SESION" \| "ACUMULADO" }` — Tipo de facturación de la entidad |
| AD2 | `supabase.auth.getUser()` | Auth | 132 | `{ user: { id } }` — ID del usuario actual (para `abierta_por` / `admitido_por`) |
| AD3 | `.from("pacientes").select("id, id_contacto, id_direccion").eq("id", patientId).maybeSingle()` | `core` | 142-147 | `{ id, id_contacto, id_direccion }` — FK de contacto y dirección del paciente, para saber si crear o actualizar |

#### 4.1.2 Creación de registros (INSERT)

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| AD4 | `.from("appointment_admissions").insert({ appointment_id, admission_id, linked_by, notes })` | `core` | 162-170 | Vincula una cita médica a una admisión |
| AD5 | `.from("contacto").insert({ email, telefono }).select("id").single()` | `core` | 178-186 | `{ id }` — Crea un registro de contacto y retorna su ID |
| AD6 | `.from("contacto").update({ email, telefono }).eq("id", contactoId)` | `core` | 196-203 | Actualiza email y teléfono de un contacto existente |
| AD7 | `.from("direccion").insert({ cod_municipio, cod_zona_territorial, detalle, barrio }).select("id").single()` | `core` | 216-226 | `{ id }` — Crea una dirección y retorna su ID |
| AD8 | `.from("direccion").update({ ... }).eq("id", direccionId)` | `core` | 242-251 | Actualiza municipio, zona, detalle y barrio de una dirección |
| AD9 | `.from("pacientes").insert({ nombres, apellidos, num_identificacion, cod_tipo_identificacion, fecha_nacimiento, id_genero, id_estado_civil, id_ocupacion, id_direccion, id_contacto, id_grupo_sanguineo, id_escolaridad, estrato, id_pais_origen }).select("id").single()` | `core` | 260-280 | `{ id }` — Crea un paciente completo y retorna su ID |
| AD10 | `.from("pacientes").update({ ... }).eq("id", patientId)` | `core` | 296-315 | Actualiza todos los datos de un paciente existente |
| AD11 | `.from("autorizaciones").select("id, num_autorizacion").eq("num_autorizacion", num).eq("id_entidad", entidadId).maybeSingle()` | `core` | 372-378 | `{ id, num_autorizacion } \| null` — Busca autorización existente por número y entidad |
| AD12 | `.from("autorizaciones").insert({ num_autorizacion, servicio_autorizado, cantidad_autorizada, cantidad_utilizada: 0, id_entidad }).select("id").single()` | `core` | 390-401 | `{ id }` — Crea una nueva autorización y retorna su ID |
| AD13 | `.from("cuentas_medicas").insert({ id_paciente, id_entidad, id_autorizacion, id_recaudo, fecha_apertura, abierta_por, estado, id_sede }).select("id").single()` | `core` | 419-433 | `{ id }` — Crea una cuenta médica y retorna su ID |
| AD14 | `.from("conceptos_recaudo").insert({ id: uuid(), cod_tipo_recaudo, valor, cod_medio_pago, id_banco, referencia, url_comprobante, nota }).select("id").single()` | `core` | 451-465 | `{ id }` — Crea un concepto de recaudo (pago) y retorna su ID |
| AD15 | `.from("admisiones").insert({ id_paciente, id_entidad, fecha_admision, autorizacion, tiene_consentimiento, admitido_por, id_contacto_paciente }).select("id").single()` | `core` | 484-497 | `{ id }` — Crea una admisión y retorna su ID |
| AD16 | `.from("contactos_paciente").insert({ id_paciente, id_parentesco, nombre, telefono }).select("id").single()` | `core` | 512-522 | `{ id }` — Crea un contacto/acompañante del paciente y retorna su ID |
| AD17 | `.from("item_cuenta_medica").insert({ id_procedimiento, id_cuenta_medica, id_admision, cantidad, valor_unitario })` | `core` | 538-547 | Crea un ítem/línea en la cuenta médica (procedimiento + cantidad + valor) |

#### 4.1.3 Actualizaciones (UPDATE)

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| AD18 | `.from("autorizaciones").select("cantidad_utilizada").eq("id", authorizationId).single()` | `core` | 558-563 | `{ cantidad_utilizada: number }` — Cantidad actual usada de la autorización |
| AD19 | `.from("autorizaciones").update({ cantidad_utilizada: newTotal }).eq("id", authorizationId)` | `core` | 567-571 | Incrementa la cantidad utilizada de una autorización |
| AD20 | `.from("cuentas_medicas").update({ estado: "cerrada" }).eq("id", accountId)` | `core` | 579-583 | Cierra una cuenta médica |
| AD32 | `.from("autorizaciones").select("cantidad_autorizada, cantidad_utilizada").eq("id", authorizationId).single()` | `core` | 980-985 | `{ cantidad_autorizada, cantidad_utilizada }` — Verifica si la autorización está agotada tras sumar sesiones |

#### 4.1.4 Consultas de búsqueda y catálogos

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| AD21 | `.from("pacientes").select("*, tipo_identificacion:cod_tipo_identificacion(...), direccion:id_direccion(municipio:cod_municipio(departamento:cod_departamento(...)), ...), genero:id_genero(...), grupo_sanguineo:..., estado_civil:..., ocupacion:..., escolaridad:..., contacto:..., pais_origen:...").eq("num_identificacion", doc).eq("cod_tipo_identificacion", tipo)` | `core` | 595-632 | `{ paciente completo con todos los datos anidados }` — Búsqueda full de paciente por número de documento + tipo de ID. Incluye departamento → municipio → dirección, género, grupo sanguíneo, estado civil, ocupación, escolaridad, contacto, país de origen |
| AD22 | `.rpc("get_confirmed_appointments_by_patient", { p_patient_id, p_sede_id })` | `appointments` | 652-657 | `[{ id, patient_id, appointment_date, appointment_time, appointment_type, specialty, doctor_id, doctor_name, sede_id, status }]` — Citas confirmadas del paciente *(ver sección RPC)* |
| AD23 | `.rpc("get_open_medical_accounts", { p_patient_id, p_entity_id, p_authorization_id })` | `facturacion` | 684-690 | `[{ id, id_paciente, id_entidad, id_autorizacion, fecha_apertura, estado, entidad: { id, razon_social }, autorizacion: { id, num_autorizacion, cantidad_autorizada, cantidad_utilizada } }]` — Cuentas médicas abiertas del paciente *(ver sección RPC)* |
| AD24 | `.from("tarifas").select("id, precio, nota, entidad, procedimiento:tarifas_id_servicio_fkey(id, nombre_interno, codigo_interno, detalle, tiene_sesiones, esta_activo, servicio:procedimientos_cod_servicio_fkey(codigo, descripcion))").eq("entidad", entidadId)` | `servicios_salud` | 720-743 | `[{ id, precio, nota, entidad, procedimiento: { id, nombre_interno, codigo_interno, detalle, tiene_sesiones, esta_activo, servicio: { codigo, descripcion } } }]` — Tarifas de procedimientos para una entidad, con datos del procedimiento y servicio habilitado |
| AD25 | `.rpc("get_medical_account_for_reuse", { p_account_id })` | `facturacion` | 757-761 | `{ entidad, autorizacion, procedimiento }` — Datos completos de una cuenta médica para reutilizar en nueva admisión *(ver sección RPC)* |
| AD26 | `.from("bancos").select("id, nombre").order("nombre")` | `facturacion` | 772-776 | `[{ id, nombre }]` — Lista de bancos |
| AD27 | `.from("medios_pago").select("cod, medio").order("cod")` | `facturacion` | 786-790 | `[{ cod, medio }]` — Medios de pago (efectivo, transferencia, etc.) |
| AD28 | `.from("servicios_habilitados").select("*")` | `servicios_salud` | 800-803 | `[{ codigo, descripcion, cod_grupo_servicio }]` — Categorías RIPS (servicios habilitados) |
| AD29 | `.from("parentescos").select("id, nombre")` | `core` | 813-816 | `[{ id, nombre }]` — Parentescos para acompañantes |
| AD30 | `.from("contactos_paciente").select("id, id_paciente, id_parentesco, nombre, telefono").eq("id_paciente", patientId)` | `core` | 828-832 | `[{ id, id_paciente, id_parentesco, nombre, telefono }]` — Contactos/acompañantes de un paciente |
| AD31 | `.from("contactos_paciente").insert({ id_paciente, id_parentesco, nombre, telefono }).select("id").single()` | `core` | 853-863 | `{ id }` — Crea un nuevo contacto de paciente (método público del servicio) |

---

## 5. Entidades

### 5.1 `entidades.service.ts` — Administración de entidades

**Archivo:** `src/features/billing/admin/entidades/service/entidades.service.ts`

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| E1 | `.from("tipo_usuario").select("cod, descripcion").order("descripcion")` | `core` | 16-20 | `[{ cod, descripcion }]` — Tipos de usuario para formularios de entidad |
| E2 | `.from("departamento").select("codigo, nombre, municipio(cod, nombre, cod_departamento)").order("nombre")` | `core` | 31-41 | `[{ codigo, nombre, municipio: [{ cod, nombre, cod_departamento }] }]` — Departamentos con municipios |
| E3 | `.from("municipio").select("cod, nombre, cod_departamento").order("nombre")` | `core` | 56-60 | `[{ cod, nombre, cod_departamento }]` — Todos los municipios |
| E4 | `.from("zonas_territoriales").select("cod, descripcion").order("descripcion")` | `core` | 71-75 | `[{ cod, descripcion }]` — Zonas territoriales |
| E5 | `.from("tipo_responsabilidad_tributaria").select("codigo, descripcion").order("descripcion")` | `facturacion` | 86-90 | `[{ codigo, descripcion }]` — Responsabilidades tributarias DIAN |
| E6 | `.from("entidades").select("id, num_identificacion, digito_verificacion, razon_social, id_tipo_usuario, cod_responsabilidad_tributaria, tipo_facturacion, esta_activo, id_direccion, id_contacto, tipo_usuario(...), direccion(...), contacto(...)", { count: "exact" }).neq("razon_social", "PARTICULAR").order("razon_social").range(start, end)` | `core` | 106-129 | `{ data: [{ entidad completa con tipo_usuario, direccion, contacto }], count }` — Listado paginado de entidades (excluye PARTICULAR) |
| E7 | `.from("entidades").select("...").eq("id", entidadId).single()` | `core` | 159-180 | `{ entidad completa con joins }` — Detalle completo de una entidad por ID |
| E8 | `.from("contacto").insert({ email, telefono }).select("id").single()` | `core` | 225-230 | `{ id }` — Crea contacto de entidad |
| E9 | `.from("direccion").insert({ cod_municipio, cod_zona_territorial, detalle, barrio }).select("id").single()` | `core` | 263-268 | `{ id }` — Crea dirección de entidad |
| E10 | `.from("entidades").insert({ num_identificacion, digito_verificacion, razon_social, id_tipo_usuario, cod_responsabilidad_tributaria, tipo_facturacion, id_direccion, id_contacto }).select("id").single()` | `core` | 301-306 | `{ id }` — Crea una nueva entidad |
| E11 | `.from("entidades").update({ ... }).eq("id", entidadId)` | `core` | 358-362 | Actualiza datos de una entidad |
| E12 | `.from("entidades").update({ esta_activo }).eq("id", entidadId)` | `core` | 373-377 | Activa/desactiva una entidad |
| E13 | `.from("contacto").update({ email, telefono }).eq("id", contactoId)` | `core` | 398-402 | Actualiza contacto de una entidad |
| E14 | `.from("direccion").update({ cod_municipio, cod_zona_territorial, detalle, barrio }).eq("id", direccionId)` | `core` | 430-434 | Actualiza dirección de una entidad |

---

## 6. Usuarios

### 6.1 `usuarios.actions.ts` — Acciones admin de usuarios (server actions)

**Archivo:** `src/features/billing/admin/usuarios/actions/usuarios.actions.ts`  
**Cliente:** `supabaseAdmin` (service_role key)

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| UA1 | `supabaseAdmin.auth.admin.updateUserById(userId, { password })` | Auth | 29-32 | Resetea la contraseña de un usuario como admin (service_role) |
| UA2 | `supabaseAdmin.from("profiles").update({ password_change_required: true }).eq("id", userId)` | `core` | 38-42 | Fuerza cambio de contraseña en el perfil tras reset |
| UA3 | `supabaseAdmin.auth.admin.createUser({ email, password, email_confirm: true })` | Auth | 74-78 | `{ user: { id } }` — Crea un usuario en Auth con email confirmado |
| UA4 | `supabaseAdmin.from("medicos").insert({ nombre, apellido, tipo_doc, num_doc, registro, especialidad, activo: true }).select("id").single()` | `hc` | 92-105 | `{ id }` — Crea registro médico en el schema HCE |
| UA5 | `supabaseAdmin.from("profiles").upsert({ id: userId, email, name, role_id, password_change_required: true, medico_id })` | `core` | 114-124 | Crea/actualiza el perfil vinculando usuario Auth con su rol |

### 6.2 `usuarios.service.ts` — Servicio de usuarios (cliente anónimo)

**Archivo:** `src/features/billing/admin/usuarios/service/usuarios.service.ts`

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| US1 | `.from("roles").select("id, nombre, descripcion").order("nombre")` | `core` | 7-11 | `[{ id, nombre, descripcion }]` — Listado de roles del sistema |
| US2 | `.from("profiles").select("id, name, email, role_id, rol:role_id(id, nombre, descripcion), password_change_required, esta_activo, created_at", { count: "exact" }).order("created_at", { ascending: false }).range(start, end)` | `core` | 25-42 | `{ data: [{ perfil con rol }], count }` — Listado paginado de usuarios con su rol |
| US3 | `.from("profiles").select("id, email, name, role_id, rol:role_id(...), password_change_required, esta_activo, created_at").eq("id", userId).single()` | `core` | 68-84 | `{ perfil completo con rol }` — Detalle de un usuario por ID |
| US4 | `.from("profiles").insert({ email, name, role_id, password_change_required }).select("id").single()` | `core` | 143-148 | `{ id }` — Inserta un nuevo perfil (sin userId, caso creación) |
| US5 | `.from("profiles").upsert({ id, email, name, role_id, password_change_required })` | `core` | 129-132 | Upsert de perfil (con userId) |
| US6 | `.from("profiles").update({ name, role_id, password_change_required }).eq("id", userId)` | `core` | 170-174 | Actualiza nombre, rol, y bandera de cambio de contraseña |
| US7 | `.from("profiles").update({ esta_activo }).eq("id", userId)` | `core` | 187-191 | Activa/desactiva un usuario |

---

## 7. Procedimientos y CUPS

### 7.1 `procedimientos.service.ts` — Gestión de procedimientos y tarifas

**Archivo:** `src/features/billing/admin/shared/service/procedimientos.service.ts`

#### 7.1.1 Validaciones y búsquedas

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| PR1 | `.from("procedimientos").select("id, codigo_interno, nombre_interno").eq("codigo_interno", código).limit(1)` (+ `.neq("id", excludeId)` si update) | `servicios_salud` | 22-27 | `[{ id, codigo_interno, nombre_interno }]` — Verifica unicidad de código interno |
| PR2 | `.from("procedimientos").select("id, codigo_interno, nombre_interno").eq("nombre_interno", nombre).limit(1)` (+ `.neq("id", excludeId)` si update) | `servicios_salud` | 29-34 | `[{ id, codigo_interno, nombre_interno }]` — Verifica unicidad de nombre interno |
| PR3 | `.from("procedimientos").select("id, nombre_interno, codigo_interno, detalle, servicio_data:procedimientos_cod_servicio_fkey(codigo, descripcion, grupo_servicio:cod_grupo_servicio(codigo, descripcion)), cups_data:procedimientos_cups_fkey(cups, descripcion, categoria:categorias_rips(codigo, descripcion)), tarifas:tarifas_id_servicio_fkey(id, entidad, precio, nota)").eq("id", id).single()` | `servicios_salud` | 56-90 | `{ procedimiento completo con servicio, grupo_servicio, CUPS, categorías RIPS, y tarifas }` — Detalle completo de un procedimiento |
| PR4 | `.from("tarifas").select("id_servicio").eq("entidad", entityId)` | `servicios_salud` | 113-117 | `[{ id_servicio }]` — IDs de procedimientos que tienen tarifa para una entidad (usado como filtro) |
| PR5 | `.from("procedimientos").select("id, nombre_interno, codigo_interno, detalle, esta_activo, servicio_data(...), cups_data(...), tarifas(...)", { count: "exact" }).order("nombre_interno").or("codigo_interno.ilike.%q%,nombre_interno.ilike.%q%").eq("cod_servicio", ...).in("id", [...]).range(start, end)` | `servicios_salud` | 137-189 | `{ data: [{ procedimiento con joins }], count }` — Listado paginado con filtros (búsqueda texto, servicio, entidad) |

#### 7.1.2 Catálogos de referencia

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| PR6 | `.from("servicios_habilitados").select("codigo, descripcion, cod_grupo_servicio, grupo_servicio:grupos_servicios(codigo, descripcion)").order("descripcion")` | `servicios_salud` | 205-219 | `[{ codigo, descripcion, cod_grupo_servicio, grupo_servicio: { codigo, descripcion } }]` — Servicios habilitados con su grupo |
| PR7 | `.from("cups").select("cups, descripcion, categoria_rips, cod_servicio, categoria:categorias_rips(codigo, descripcion)").eq("cod_servicio", codServicio).order("cups")` | `servicios_salud` | 232-248 | `[{ cups, descripcion, categoria_rips, cod_servicio, categoria }]` — CUPS filtrados por servicio |
| PR8 | `.from("cups").select("cups, descripcion, categoria_rips, cod_servicio, categoria:categorias_rips(codigo, descripcion)").order("cups")` | `servicios_salud` | 261-276 | `[{ cups, descripcion, categoria_rips, cod_servicio, categoria }]` — Catálogo completo de CUPS con categorías RIPS |
| PR9 | `.from("categorias_rips").select("codigo, descripcion").order("descripcion")` | `servicios_salud` | 289-293 | `[{ codigo, descripcion }]` — Categorías RIPS |
| PR13 | `.from("entidades").select("id, razon_social, cobertura:cod_cobertura_salud(descripcion)").order("razon_social")` | `core` | 349-353 | `[{ id, razon_social, cobertura: { descripcion } }]` — Entidades para asociar tarifas a procedimientos |

#### 7.1.3 Mutaciones CUPS

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| PR10 | `.from("cups").update({ cups, descripcion, categoria_rips, cod_servicio }).eq("cups", originalCup)` | `servicios_salud` | 313-317 | Actualiza un código CUPS existente |
| PR11 | `.from("cups").insert({ cups, descripcion, categoria_rips, cod_servicio })` | `servicios_salud` | 326-329 | Crea un nuevo código CUPS |
| PR12 | `.from("cups").delete().eq("cups", cups)` | `servicios_salud` | 337-341 | Elimina un código CUPS |

#### 7.1.4 Mutaciones Procedimientos y Tarifas

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| PR14 | `.from("procedimientos").update({ nombre_interno, codigo_interno, detalle, cod_servicio, cups }).eq("id", procedimientoId)` | `servicios_salud` | 386-390 | Actualiza un procedimiento |
| PR15 | `.from("procedimientos").insert({ nombre_interno, codigo_interno, detalle, cod_servicio, cups }).select("id").single()` | `servicios_salud` | 398-403 | `{ id }` — Crea un procedimiento y retorna su ID |
| PR16 | `.from("tarifas").delete().eq("id_servicio", procedimientoId)` | `servicios_salud` | 425-429 | Elimina todas las tarifas de un procedimiento (pre-sync) |
| PR17 | `.from("tarifas").insert([{ id_servicio, entidad, precio, nota }, ...])` | `servicios_salud` | 448-451 | Inserta en lote las nuevas tarifas para un procedimiento |
| PR18 | `.from("procedimientos").update({ esta_activo }).eq("id", procedimientoId)` | `servicios_salud` | 463-467 | Activa/desactiva un procedimiento |

### 7.2 `adminService.ts` — Búsqueda de CUPS (admin)

**Archivo:** `src/features/billing/admin/shared/service/adminService.ts`

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| AS1 | `.from("cups").select("cups, descripcion, categoria_rips").textSearch("descripcion", query, { type: "websearch", config: "spanish" }).limit(20)` | `servicios_salud` | 24-31 | `[{ cups, descripcion, categoria_rips }]` — Búsqueda full-text en español sobre descripciones CUPS |
| AS2 | `.from("cups").select("cups, descripcion, categoria_rips").ilike("cups", `%query%`).limit(20)` | `servicios_salud` | 33-37 | `[{ cups, descripcion, categoria_rips }]` — Búsqueda por código CUPS (case-insensitive) |

---

## 8. Facturación / Radicación

### 8.1 `radicationSupabaseService.ts` — Radicación de facturas

**Archivo:** `src/features/billing/radication/service/radicationSupabaseService.ts`

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| R1 | `.from("entidades").select("num_identificacion, razon_social, esta_activo").eq("esta_activo", true).in("num_identificacion", NITS_HABILITADOS)` | `core` | 14-19 | `[{ num_identificacion, razon_social, esta_activo }]` — ERPs activos habilitados para radicación (filtrado por NITs autorizados: `["860002503"]`) |
| R2 | `.from("entidades").select("id").eq("num_identificacion", nit).single()` | `core` | 34-40 | `{ id }` — Obtiene el ID interno de una entidad por su NIT |
| R3 | `.from("cuentas_medicas").select("id, id_paciente, fecha_apertura, estado").eq("id_entidad", entidadId).eq("estado", "facturada")` | `core` | 44-49 | `[{ id, id_paciente, fecha_apertura, estado }]` — Cuentas médicas facturadas de una entidad |
| R4 | `.from("facturas").select("cufe, num_factura, valor_total, id_paciente, id_cuenta_medica, estado_radicacion").in("id_cuenta_medica", cuentaIds).eq("estado_radicacion", "SIN_RADICAR")` | `facturacion` | 55-60 | `[{ cufe, num_factura, valor_total, id_paciente, id_cuenta_medica, estado_radicacion }]` — Facturas sin radicar asociadas a las cuentas médicas |
| R5 | `.from("pacientes").select("id, num_identificacion, nombres, apellidos, cod_tipo_identificacion").in("id", pacienteIds)` | `core` | 65-69 | `[{ id, num_identificacion, nombres, apellidos, cod_tipo_identificacion }]` — Datos demográficos de los pacientes de las facturas |
| R6 | `.rpc("formatear_numero_factura", { p_cufe })` | `facturacion` | 75 | `string` — Número de factura formateado con prefijo de resolución (ej: `"SETP994936849"`) *(ver sección RPC)* |

**Flujo completo de `getFacturasForEntidad(nit)`:**
1. R2 → Obtiene el ID interno de la entidad por NIT
2. R3 → Busca cuentas médicas facturadas de esa entidad
3. R4 → Busca facturas sin radicar (`SIN_RADICAR`) para esas cuentas
4. R5 → Obtiene los datos de los pacientes de esas facturas
5. R6 → Para cada factura, formatea el número de factura (prefijo + número) via RPC

---

## 9. Cuentas Médicas

### 9.1 `billing.service.ts` — Vista de cuentas médicas (billing)

**Archivo:** `src/features/billing/medical-accounts/service/billing.service.ts`

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| B1 | `.rpc("get_medical_accounts")` | `facturacion` | 27-29 | `[{ id, fecha_apertura, estado, paciente_num_identificacion, paciente_nombre_completo, entidad_razon_social, servicios: [{ codigo, descripcion, cantidad, precio_unitario }], cod_medio_pago, id_banco, referencia, url_comprobante, nota }]` — Cuentas médicas con resumen de servicios y pagos *(ver sección RPC)* |
| B2 | `.from("cuentas_medicas").update({ estado: "cerrada" }).eq("id", accountId)` | `core` | 53-57 | Cierra una cuenta médica (misma lógica que AD20 pero desde otro módulo) |

---

## 10. HCE / Perfil Médico

### 10.1 `medicoProfile.ts` — Perfil del médico en HCE

**Archivo:** `src/features/hce/lib/medicoProfile.ts`

| # | Operación | Schema | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| MP1 | `.from("profiles").select("medico_id, medico:medico_id(nombre, apellido, tipo_doc, num_doc, registro, especialidad), role:role_id(nombre)").eq("id", userId).single()` | `core` (join `hc.medicos`) | 12-17 | `{ medico_id, medico: { nombre, apellido, tipo_doc, num_doc, registro, especialidad }, role: { nombre } }` — Perfil profesional del médico: nombre, tipo y número de documento, registro médico, especialidad y rol. Cacheado en memoria. |

---

## 11. Storage

### 11.1 `recaudo.section.tsx` — Sección de recaudo (comprobantes de pago)

**Archivo:** `src/features/billing/admission/ui/components/step/recaudo/recaudo.section.tsx`

| # | Operación | Bucket | Línea | Datos que provee |
|---|-----------|--------|-------|------------------|
| RS1 | `supabase.storage.from("comprobantes").upload(path, file, { upsert: true })` | `comprobantes` | 272-274 | `{ data: { path } }` — Sube un archivo (imagen/PDF de comprobante de pago) al bucket |
| RS2 | `supabase.storage.from("comprobantes").getPublicUrl(path)` | `comprobantes` | 276-278 | `{ data: { publicUrl } }` — Obtiene la URL pública del archivo subido |

---

## 12. Stored Procedures (RPCs)

### 12.1 `formatear_numero_factura` (SQL disponible)

**Schema:** `facturacion`  
**Lenguaje:** SQL, `STABLE`, `SECURITY DEFINER`  
**Parámetros:** `p_cufe VARCHAR`  
**Retorna:** `VARCHAR` — Número de factura formateado con prefijo de resolución

**SQL completo:**
```sql
CREATE OR REPLACE FUNCTION facturacion.formatear_numero_factura(p_cufe VARCHAR)
RETURNS VARCHAR
LANGUAGE sql STABLE
SECURITY DEFINER
AS $$
  SELECT rrn.prefijo || f.num_factura::text
  FROM facturacion.facturas f
  JOIN facturacion.datos_generales dg ON f.num_factura = dg.num_factura
  JOIN facturacion.resoluciones_rangos_numeracion rrn ON dg.num_resolucion = rrn.num_resolucion
  WHERE f.cufe = p_cufe;
$$;
```

**Qué hace:** Dado un CUFE (Código Único de Factura Electrónica), busca la factura en `facturas`, obtiene los datos generales vía `datos_generales`, y de ahí la resolución DIAN en `resoluciones_rangos_numeracion`. Concatena el prefijo de la resolución (ej: `"SETP"`) con el número de factura (ej: `994936849`) para mostrar `"SETP994936849"`.

**Nota:** `SECURITY DEFINER` fue necesario porque `datos_generales` y `resoluciones_rangos_numeracion` tienen RLS habilitado sin políticas, lo que bloquea lecturas del rol `anon`/`authenticated`. Con `SECURITY DEFINER` se ejecuta como owner (postgres) que omite RLS.

---

### 12.2 `get_medical_accounts` (SQL no disponible en código)

**Schema:** `facturacion`  
**Parámetros:** Ninguno  
**Retorna:** Array de objetos con la siguiente estructura inferida desde el frontend:

```typescript
{
  id: string;                              // UUID de la cuenta médica
  fecha_apertura: string;                  // Fecha de apertura
  estado: string;                          // "abierta" | "cerrada" | "cancelada" | "facturada"
  paciente_num_identificacion: string;      // Número de documento del paciente
  paciente_nombre_completo: string;         // Nombre completo del paciente
  entidad_razon_social: string;            // Razón social de la entidad
  servicios: Array<{
    codigo: string;                         // Código del servicio/procedimiento
    descripcion: string;                    // Descripción del servicio
    cantidad: number;                       // Cantidad de ítems
    precio_unitario: number;               // Precio unitario
  }>;
  cod_medio_pago: number | null;           // Código del medio de pago
  id_banco: string | null;                 // ID del banco
  referencia: string | null;               // Referencia del pago
  url_comprobante: string | null;          // URL del comprobante de pago
  nota: string | null;                     // Nota del recaudo
}
```

**Qué hace:** Obtiene todas las cuentas médicas con un resumen agregado de servicios (procedimientos), datos del paciente, entidad, y detalles de pago/recaudo. Probablemente hace JOINs entre `cuentas_medicas`, `pacientes`, `entidades`, `item_cuenta_medica`, `procedimientos`, `conceptos_recaudo`, `bancos` y `medios_pago`.

---

### 12.3 `get_open_medical_accounts` (SQL no disponible en código)

**Schema:** `facturacion`  
**Parámetros:**
- `p_patient_id UUID` — ID del paciente (requerido)
- `p_entity_id UUID` — ID de la entidad (opcional)
- `p_authorization_id UUID` — ID de la autorización (opcional)

**Retorna:** Array de objetos:

```typescript
{
  id: string;                              // UUID de la cuenta médica
  id_paciente: string;                     // ID del paciente
  id_entidad: string;                      // ID de la entidad
  id_autorizacion: string | null;          // ID de la autorización
  fecha_apertura: string;                  // Fecha de apertura
  estado: "abierta" | "cerrada" | "cancelada" | "facturada";
  entidad: {                               // JOIN con entidades
    id: string;
    razon_social: string;
  } | null;
  autorizacion: {                          // JOIN con autorizaciones
    id: string;
    num_autorizacion: string;
    cantidad_autorizada: number;
    cantidad_utilizada: number;
  } | null;
}
```

**Qué hace:** Busca cuentas médicas abiertas para un paciente, opcionalmente filtradas por entidad y/o autorización. Se usa en el flujo de admisión para determinar si reutilizar una cuenta existente o crear una nueva. Probablemente filtra por `estado = "abierta"` y hace JOINs con `entidades` y `autorizaciones`.

---

### 12.4 `get_medical_account_for_reuse` (SQL no disponible en código)

**Schema:** `facturacion`  
**Parámetros:**
- `p_account_id UUID` — ID de la cuenta médica (requerido)

**Retorna:** Un objeto o null:

```typescript
{
  entidad: {
    id: string;
    razon_social: string;
  } | null;
  autorizacion: {
    id: string;
    num_autorizacion: string;
    cantidad_autorizada: number;
    cantidad_utilizada: number;
  } | null;
  procedimiento: {
    id_procedimiento: string;
    cantidad: number;
    codigo_interno: string;
    nombre_interno: string;
    cod_servicio: string;
    desc_servicio: string;
    tiene_sesiones: boolean;
  } | null;
}
```

**Qué hace:** Carga los detalles de una cuenta médica existente para reutilizarla en una nueva admisión. Devuelve la entidad, autorización, y el procedimiento asociado (con su cantidad, código, nombre, servicio y si tiene sesiones). El frontend desenvuelve el resultado: si es array, toma `data[0]`.

---

### 12.5 `get_confirmed_appointments_by_patient` (SQL no disponible en código)

**Schema:** `appointments`  
**Parámetros:**
- `p_patient_id UUID` — ID del paciente (requerido)
- `p_sede_id INTEGER` — ID de la sede (opcional, para filtrar)

**Retorna:** Array de objetos:

```typescript
{
  id: string;                              // ID de la cita
  patient_id: string;                      // ID del paciente
  appointment_date: string;                // Fecha de la cita
  appointment_time: string;                // Hora de la cita
  appointment_type: string;                // Tipo de cita
  specialty: string | null;                // Especialidad
  doctor_id: string;                       // ID del médico
  doctor_name: string;                     // Nombre del médico
  sede_id: number;                         // ID de la sede
  status: string;                          // Estado de la cita
}
```

**Qué hace:** Obtiene las citas confirmadas de un paciente, opcionalmente filtradas por sede. Se usa en el paso de búsqueda del flujo de admisión para vincular una cita existente a una nueva admisión.

---

### 12.6 `get_closed_medical_accounts` (NO USADO en el frontend)

**Schema:** `facturacion`  
**Parámetros:** Desconocidos  
**Retorna:** Desconocido  

**Estado:** Existe en la base de datos pero no tiene consumidor en el código frontend actual. Se encontró referencia en `rpa-session.md` de que "funciona" pero no se usa en ningún archivo fuente.

---

## 13. Resumen por Schema

### 13.1 `auth` (Supabase Auth) — 13 consultas

| Sub-sistema | Operaciones |
|-------------|-------------|
| `signInWithPassword` | Login email/password |
| `signOut` | Cierre de sesión (local y global) |
| `getSession` | Recuperar sesión |
| `getUser` | Obtener usuario autenticado |
| `updateUser` | Cambiar contraseña |
| `onAuthStateChange` | Suscripción a eventos auth |
| `admin.updateUserById` | Reset de password (service_role) |
| `admin.createUser` | Crear usuario en Auth (service_role) |

### 13.2 `core` — ~75 consultas

| Tabla | Operaciones | Propósito |
|-------|-------------|-----------|
| `profiles` | SELECT, INSERT, UPSERT, UPDATE | Gestión de perfiles de usuario (nombre, email, rol, estado, password_change_required) |
| `roles` | SELECT | Catálogo de roles (administracion, admisiones, facturacion, medico) |
| `pacientes` | SELECT, INSERT, UPDATE | Gestión de pacientes (datos personales, búsqueda por documento) |
| `entidades` | SELECT, INSERT, UPDATE | Gestión de entidades de facturación (EPS, ARL, etc.) |
| `contacto` | SELECT, INSERT, UPDATE | Datos de contacto (email, teléfono) para pacientes y entidades |
| `direccion` | SELECT, INSERT, UPDATE | Direcciones (municipio, zona, detalle, barrio) para pacientes y entidades |
| `departamento` | SELECT (con join municipio) | Catálogo de departamentos y municipios de Colombia |
| `municipio` | SELECT | Catálogo de municipios |
| `tipo_identificacion` | SELECT | Tipos de documento (CC, TI, CE, PA) |
| `generos` | SELECT | Catálogo de géneros |
| `estados_civil` | SELECT | Catálogo de estados civiles |
| `ocupaciones` | SELECT | Catálogo de ocupaciones |
| `grupos_sanguineos` | SELECT | Catálogo de grupos sanguíneos |
| `escolaridades` | SELECT | Catálogo de niveles de escolaridad |
| `paises` | SELECT | Catálogo de países |
| `tipo_usuario` | SELECT | Tipos de usuario (contributivo, subsidiado, etc.) |
| `zonas_territoriales` | SELECT | Zonas (urbana/rural) |
| `parentescos` | SELECT | Tipos de parentesco para acompañantes |
| `tipo_recaudo` | SELECT | Tipos de recaudo (copago, cuota moderadora, etc.) |
| `cod_cobertura_salud` | SELECT (via join) | Tipos de cobertura de salud |
| `cuentas_medicas` | SELECT, INSERT, UPDATE | Cuentas médicas (apertura, cierre, cambio de estado) |
| `item_cuenta_medica` | INSERT | Ítems/líneas de cuenta médica (procedimientos facturados) |
| `admisiones` | INSERT | Registro de admisiones |
| `autorizaciones` | SELECT, INSERT, UPDATE | Autorizaciones de servicios (búsqueda, creación, actualización de cantidades) |
| `conceptos_recaudo` | INSERT | Conceptos de pago/recaudo |
| `contactos_paciente` | SELECT, INSERT | Contactos/acompañantes de pacientes |
| `appointment_admissions` | INSERT | Vinculación cita → admisión |
| `sede` | SELECT (con join direccion) | Sedes de la IPS |

### 13.3 `servicios_salud` — 20 consultas

| Tabla | Operaciones | Propósito |
|-------|-------------|-----------|
| `tarifas` | SELECT, INSERT, DELETE | Tarifas de procedimientos por entidad |
| `procedimientos` | SELECT, INSERT, UPDATE | Gestión de procedimientos (CRUD, búsqueda, activación) |
| `cups` | SELECT, INSERT, UPDATE, DELETE, textSearch, ilike | Catálogo CUPS (Clasificación Única de Procedimientos en Salud) |
| `categorias_rips` | SELECT | Categorías RIPS |
| `servicios_habilitados` | SELECT | Servicios habilitados |
| `grupos_servicios` | SELECT (via join) | Grupos de servicios |

### 13.4 `facturacion` — 10 consultas (6 directas + 4 RPCs)

| Tabla / RPC | Operaciones | Propósito |
|-------------|-------------|-----------|
| `facturas` | SELECT | Consulta de facturas por cuenta médica y estado de radicación |
| `bancos` | SELECT | Catálogo de bancos |
| `medios_pago` | SELECT | Medios de pago |
| `tipo_responsabilidad_tributaria` | SELECT | Responsabilidades tributarias DIAN |
| `get_medical_accounts` | RPC | Vista agregada de cuentas médicas con servicios |
| `get_open_medical_accounts` | RPC | Cuentas médicas abiertas de un paciente |
| `get_medical_account_for_reuse` | RPC | Datos de cuenta médica para reutilizar |
| `formatear_numero_factura` | RPC | Formatear número de factura con prefijo de resolución |

### 13.5 `appointments` — 1 consulta (RPC)

| RPC | Propósito |
|-----|-----------|
| `get_confirmed_appointments_by_patient` | Citas confirmadas de un paciente |

### 13.6 `hc` — 1 consulta

| Tabla | Operaciones | Propósito |
|-------|-------------|-----------|
| `medicos` | INSERT | Crear registro de médico en HCE |

### 13.7 Storage — 2 operaciones

| Bucket | Operaciones | Propósito |
|--------|-------------|-----------|
| `comprobantes` | `upload`, `getPublicUrl` | Subir y obtener URL de comprobantes de pago (imágenes/PDFs) |

---

## 14. Observaciones para Migración

### 14.1 Dependencias críticas de Supabase

1. **Auth completamente acoplada:** `signInWithPassword`, `signOut`, `getSession`, `getUser`, `updateUser`, `onAuthStateChange`, `admin.createUser`, `admin.updateUserById` — migrar Auth requiere reimplementar todo el flujo de autenticación.

2. **5 Stored Procedures (RPCs)** con lógica en PostgreSQL que debe ser reimplementada:
   - `facturacion.get_medical_accounts` — vista agregada compleja
   - `facturacion.get_open_medical_accounts` — búsqueda con filtros múltiples
   - `facturacion.get_medical_account_for_reuse` — carga de datos para reutilización
   - `facturacion.formatear_numero_factura` — SQL simple, fácil de migrar (definición conocida)
   - `appointments.get_confirmed_appointments_by_patient` — citas por paciente

3. **4 RPCs sin definición SQL en el código** — solo se conoce su firma y tipo de retorno desde el frontend. Será necesario extraer las definiciones desde la base de datos Supabase antes de migrar.

4. **Full-text search** con PostgreSQL (`textSearch` + diccionario `spanish`) en `cups.descripcion`. Si el nuevo backend no usa PostgreSQL, se requiere una alternativa.

5. **RLS (Row Level Security)** — las políticas de seguridad están en la DB. `formatear_numero_factura` requirió `SECURITY DEFINER` para bypassear RLS en tablas sin políticas.

6. **Storage** — bucket `comprobantes` para archivos de pago. Si se migra a otro proveedor de storage, cambiar `upload` y `getPublicUrl`.

7. **2 clientes Supabase distintos:**
   - Cliente anónimo (`anon key`) para operaciones de aplicación
   - Cliente admin (`service_role key`) para acciones privilegiadas (server actions)

8. **No hay suscripciones realtime** — `supabase.channel()` no se usa en ningún lado.

### 14.2 Tablas con mayor volumen de operaciones

| Tabla | N° operaciones | Tipo |
|-------|---------------|------|
| `core.profiles` | 13 | SELECT, INSERT, UPSERT, UPDATE |
| `core.pacientes` | 6 | SELECT, INSERT, UPDATE |
| `core.entidades` | 10 | SELECT, INSERT, UPDATE |
| `core.contacto` | 5 | INSERT, UPDATE |
| `core.direccion` | 5 | INSERT, UPDATE |
| `servicios_salud.tarifas` | 4 | SELECT, INSERT, DELETE |
| `servicios_salud.procedimientos` | 7 | SELECT, INSERT, UPDATE |
| `servicios_salud.cups` | 7 | SELECT, INSERT, UPDATE, DELETE, textSearch, ilike |

### 14.3 Joins complejos a considerar

- `pacientes` → `direccion` → `municipio` → `departamento` (3 niveles de anidamiento)
- `procedimientos` → `servicios_habilitados` → `grupos_servicios` + `cups` → `categorias_rips` + `tarifas`
- `profiles` → `roles` + `medicos` (cross-schema: core → hc)

### 14.4 Estrategia de migración recomendada

1. **Extraer definiciones SQL** de los 4 RPCs sin documentar desde la base de datos Supabase
2. **Migrar Auth primero** — es la dependencia más acoplada
3. **Reimplementar RPCs** como endpoints REST o queries en el nuevo backend
4. **Migrar catálogos** (optionsService) — son queries simples de solo lectura
5. **Migrar servicios de negocio** (admisión, facturación, entidades, usuarios)
6. **Migrar Storage** a S3 o equivalente
7. **Reemplazar full-text search** si el nuevo backend no soporta PostgreSQL `tsvector`
