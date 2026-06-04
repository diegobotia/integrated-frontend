# Catálogo de Casos de Uso — Frontend Centir Billing

> **Propósito:** Extraer y documentar TODA la lógica de negocio que actualmente vive en el frontend, organizada por casos de uso, con contratos de datos detallados (inputs, outputs, schemas, endpoints). Sirve como guía para migrar esta lógica al backend REST.

---

## Convenciones

| Símbolo | Significado |
|---------|-------------|
| `→ Supabase` | Llamada directa a Supabase desde el frontend (vía `supabase` client) |
| `→ REST` | Llamada al backend Java/Kotlin en `localhost:8080` |
| `→ Server Action` | Server component `"use server"` con `supabaseAdmin` (service role) |
| `→ Mock` | Datos mockeados en el frontend (sin backend real) |
| `[SR]` | Service Role required (usa `SUPABASE_SERVICE_ROLE_KEY`) |
| `[S]` | Requiere sesión autenticada (token JWT) |

---

## Índice

1. [Autenticación](#1-autenticación)
2. [Admisiones (Admission Concept)](#2-admisiones)
3. [Cuentas Médicas (Medical Accounts / Billing Dashboard)](#3-cuentas-médicas)
4. [Procesamiento de Facturas (Invoice Processing)](#4-procesamiento-de-facturas)
5. [Radicación](#5-radicación)
6. [Admin — Usuarios](#6-admin--usuarios)
7. [Admin — Entidades](#7-admin--entidades)
8. [Admin — Procedimientos](#8-admin--procedimientos)
9. [Catálogos Compartidos (Options)](#9-catálogos-compartidos)

---

## 1. Autenticación

### UC-AUTH-01: Iniciar Sesión

| Atributo | Valor |
|----------|-------|
| **Trigger** | `LoginPage` → usuario completa formulario email+password |
| **Componente** | `src/app/(auth)/login/page.tsx` |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
interface LoginCredentials {
  email: string;      // validado con zod: email válido
  password: string;   // validado con zod: min 8 chars
}
```

#### Output (éxito)
```typescript
interface LoginSuccess {
  token: string;           // access_token de Supabase Auth
  role: string;            // nombre del rol (ej: "facturacion")
  name: string;            // nombre del usuario desde core.profiles
  passwordChangeRequired: boolean;
  isAuthenticated: true;
}
```

#### Output (error)
```typescript
// ApiError(401, "Correo o contraseña inválidos") — credenciales incorrectas
// ApiError(403, "Usuario inactivo") — perfil con esta_activo = false
```

#### Comunicación con backend
```
authService.login(credentials)
  → Supabase: supabase.auth.signInWithPassword({ email, password })
  → AuthResponse { data: { session: { access_token, ... } } }

resolveRole(token)
  → Supabase: supabase.auth.getUser()
  → Supabase: core.profiles
      .select("role:roles(nombre), name, esta_activo, password_change_required")
      .eq("id", userId)
      .single()
  NOTA: También usa fallback supabase.auth.getSession() si getUser() falla
```

**Nota:** El endpoint `POST /api/v1/auth/login` está declarado en `ENDPOINTS` pero **nunca se usa**. Toda la autenticación va directo a Supabase Auth.

#### Almacenamiento post-login
```typescript
tokenStorage.set(access_token)   // → cookie "jwt" (session cookie, sin expires)
sedeStorage.set(sedeId)          // → sessionStorage "sede"
```

#### Flujo paso a paso
1. Usuario ingresa email + password en formulario (react-hook-form + zod)
2. `AuthContext.login()` invoca `authService.login(credentials)`
3. `supabase.auth.signInWithPassword()` valida contra Supabase Auth
4. Si error: muestra "Correo o contraseña inválidos"
5. Si éxito: guarda `access_token` en cookie "jwt"
6. `resolveRole()` obtiene userId vía `supabase.auth.getUser()`
7. Consulta `core.profiles` para obtener role, name, esta_activo
8. Si `esta_activo === false`: hace logout forzado, lanza error "Usuario inactivo"
9. Si `password_change_required === true`: marca flag en contexto
10. LoginPage detecta autenticación → transiciona a paso 2 (selección de sede)
11. Usuario selecciona sede → se guarda en sessionStorage → redirige a defaultRoute del rol

---

### UC-AUTH-02: Restaurar Sesión

| Atributo | Valor |
|----------|-------|
| **Trigger** | Mount de `AuthProvider` / Refresh de página |
| **Componente** | `AuthContext.tsx` (useEffect de inicialización) |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
// Ninguno — lee cookie "jwt" automáticamente
```

#### Output
```typescript
interface SessionState {
  token: string | null;
  isAuthenticated: boolean;
  role: string | null;
  name: string | null;
  sedeId: string | null;
}
```

#### Comunicación
```
authService.getSessionToken()
  → Supabase: supabase.auth.getSession()
  → Si hay sesión: extrae access_token, lo persiste en cookie
  → Si error (invalid refresh token): supabase.auth.signOut() local

authService.onAuthStateChange(callback)
  → Supabase: supabase.auth.onAuthStateChange((event, session) => {...})
  → Sincroniza cookie "jwt" con el estado de sesión de Supabase
```

#### Flujo paso a paso
1. `AuthProvider` monta → useEffect de inicialización ejecuta
2. Lee sede desde `sessionStorage.getItem("sede")`
3. Llama `authService.getSessionToken()` para restaurar sesión Supabase
4. Si hay sesión válida: establece `token` en estado, ejecuta `resolveRole()`
5. Suscribe a `supabase.auth.onAuthStateChange()` para mantener cookie sincronizada
6. `ProtectedRoute` lee `isAuthenticated`, `isRoleLoading` — muestra spinner hasta completar

---

### UC-AUTH-03: Cerrar Sesión

| Atributo | Valor |
|----------|-------|
| **Trigger** | Botón "Cerrar sesión" en Navbar (con confirmación AlertDialog) |
| **Componente** | `Navbar.tsx` → `AuthContext.logout()` |
| **Estado actual** | ✅ Implementado |

#### Input / Output
```typescript
// Sin parámetros ni retorno
```

#### Comunicación
```
authService.logout()
  → Supabase: supabase.auth.signOut()
  → Local: tokenStorage.remove()        // elimina cookie "jwt"
  → Local: sessionStorage.removeItem("sede")
  → Estado: limpia token, role, name, sedeId, passwordChangeRequired en AuthContext
```

#### Flujo paso a paso
1. Usuario hace clic en avatar → Popover → "Cerrar sesión"
2. Se abre AlertDialog de confirmación
3. Usuario confirma → `AuthContext.logout()`
4. `supabase.auth.signOut()` invalida sesión en Supabase
5. Se elimina cookie "jwt"
6. Se limpia sessionStorage (sede)
7. Estado del contexto se resetea
8. `ProtectedRoute` detecta `isAuthenticated = false` → redirige a `/login`

---

### UC-AUTH-04: Cambiar Contraseña

| Atributo | Valor |
|----------|-------|
| **Trigger** | Flag `password_change_required = true` (forzado) o usuario navega a `/change-password` |
| **Componente** | `src/app/(auth)/change-password/page.tsx` |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
interface ChangePasswordForm {
  password: string;         // zod: min 8 chars
  confirmPassword: string;  // zod: must match password
}
```

#### Output
```typescript
// Redirección a defaultRoute del rol (ej: /billing)
```

#### Comunicación
```
Paso 1: Supabase: supabase.auth.updateUser({ password })
Paso 2: Supabase: supabase.auth.getUser() → userId
Paso 3: Supabase: core.profiles
          .update({ password_change_required: false })
          .eq("id", userId)
Paso 4: Contexto: clearPasswordChangeRequired()
Paso 5: Router: replace(ROLE_DEFAULT_ROLE[role])
```

---

### UC-AUTH-05: Resolver Rol y Permisos

| Atributo | Valor |
|----------|-------|
| **Trigger** | Login exitoso / Restauración de sesión |
| **Componente** | `AuthContext.tsx` — función `resolveRole(token)` |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
token: string  // JWT access_token de Supabase
```

#### Output
```typescript
interface RoleResolution {
  role: string | null;           // "administracion" | "admisiones" | "facturacion" | "medico" | "asesor"
  name: string | null;           // nombre del usuario
  passwordChangeRequired: boolean;
  isAuthenticated: boolean;
}
```

#### Mapa de roles a rutas
```typescript
const ROLE_CONFIG = {
  administracion: {
    defaultRoute: "/billing",
    allowedPrefixes: ["/billing", "/invoice-processing", "/radication",
                      "/admission-concept", "/admin", "/appointments", "/hce"]
  },
  admisiones: {
    defaultRoute: "/admission-concept",
    allowedPrefixes: ["/admission-concept", "/billing", "/appointments"]
  },
  facturacion: {
    defaultRoute: "/billing",
    allowedPrefixes: ["/billing", "/invoice-processing", "/radication", "/admin"]
  },
  medico: {
    defaultRoute: "/hce",
    allowedPrefixes: ["/hce", "/appointments"]
  },
  asesor: {
    defaultRoute: "/appointments/admin/custom-appointment",
    allowedPrefixes: ["/appointments"]
  },
};
```

#### Comunicación
```
→ Supabase: supabase.auth.getUser()      // obtiene userId del token
→ Supabase (fallback): supabase.auth.getSession()
→ Supabase: core.profiles
    .select("role_id, name, esta_activo, password_change_required")
    .eq("id", userId)
    .single()
→ Lógica: busca role_id en objeto rolesMap para obtener nombre del rol
```

---

### UC-AUTH-06: Seleccionar Sede

| Atributo | Valor |
|----------|-------|
| **Trigger** | Login exitoso — paso 2 del flujo |
| **Componente** | `LoginPage.tsx` (paso de selección de sede) |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
// Sin input de formulario — dropdown con sedes disponibles
```

#### Output
```typescript
sedeId: string  // guardado en sessionStorage
```

#### Comunicación
```
→ Supabase: core.sede.select("id, nombre, direccion")
  Sin filtro — obtiene todas las sedes

Casos:
- 0 sedes → redirige directamente a app (sin sede)
- 1 sede → auto-selecciona y redirige
- Múltiples → muestra dropdown al usuario
```

---

### UC-AUTH-07: Obtener Perfil Médico (HCE)

| Atributo | Valor |
|----------|-------|
| **Trigger** | Feature HCE — al cargar médicos |
| **Componente** | `src/features/hce/lib/medicoProfile.ts` |
| **Estado actual** | ✅ Implementado |

#### Output
```typescript
interface MedicoSesion {
  medicoId: string;
  nombre: string;
  apellido: string;
  tipoDoc: string;
  numDoc: string;
  registroHash: string;
  especialidad: string;
  admin: boolean;
}
```

#### Comunicación
```
→ Supabase: supabase.auth.getUser() → userId
→ Supabase: core.profiles
    .select("id, name, medico_id, role:roles(nombre)")
    .eq("id", userId)
    .single()
→ (dependiendo de rol, también consulta hc.medicos)
```

---

## 2. Admisiones

### UC-ADM-01: Buscar Paciente por Documento

| Atributo | Valor |
|----------|-------|
| **Trigger** | Componente `BusquedaPaciente` — usuario ingresa tipo y número de documento |
| **Componente** | `src/features/billing/admission/ui/components/step/busqueda/` |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{
  documento: string;           // número de identificación
  tipo_identificacion: string; // código: "CC", "TI", "CE", "PA", "RC", "AS"
}
```

#### Output
```typescript
interface PacienteFull {
  id: string;
  nombres: string;
  apellidos: string;
  num_identificacion: string;
  cod_tipo_identificacion: string;
  fecha_nacimiento: string;
  id_genero: string;
  id_estado_civil: string;
  id_ocupacion: string;
  id_direccion: string | null;
  id_contacto: string | null;
  id_grupo_sanguineo: string;
  id_escolaridad: string;
  estrato: number;
  id_pais_origen: number;
  tipo_identificacion: { codigo: string; descripcion: string; cod_rips: string };
  direccion?: {
    municipio: { cod: string; nombre: string; departamento: { codigo: string; nombre: string } };
    barrio: string;
    detalle: string;
    zona_territorial: { cod: string; descripcion: string };
  };
  genero: { id: string; descripcion: string };
  grupo_sanguineo: { id: string; descripcion: string };
  estado_civil: { id: string; descripcion: string };
  ocupacion: { id: string; descripcion: string };
  escolaridad: { id: string; descripcion: string };
  contacto: { id: string; email: string; telefono: string };
  pais_origen: { id: number; descripcion: string };
}
```

#### Comunicación
```
→ Supabase: core.pacientes
    .select("*, tipo_identificacion:cod_tipo_identificacion(*),
             direccion:id_direccion(municipio:cod_municipio(*), barrio, detalle,
               zona_territorial:cod_zona_territorial(*)),
             genero:id_genero(*), grupo_sanguineo:id_grupo_sanguineo(*),
             estado_civil:id_estado_civil(*), ocupacion:id_ocupacion(*),
             escolaridad:id_escolaridad(*), contacto:id_contacto(*),
             pais_origen:id_pais_origen(*)")
    .eq("num_identificacion", documento)
    .eq("cod_tipo_identificacion", tipo_identificacion)
```

---

### UC-ADM-02: Obtener Datos de Catálogo (Options)

| Atributo | Valor |
|----------|-------|
| **Trigger** | Mount de AdmissionPage — carga inicial |
| **Hook** | `useOptions()` vía React Query (`staleTime: Infinity`) |
| **Estado actual** | ✅ Implementado |

#### Output agregado
```typescript
interface Options {
  departamentos: DepartamentoConMunicipios[];
  tiposIdentificacion: TipoIdentificacion[];
  generos: Genero[];
  estadosCivil: EstadoCivil[];
  ocupaciones: Ocupacion[];
  gruposSanguineos: GrupoSanguineo[];
  escolaridades: Escolaridad[];
  paises: Pais[];
  tiposUsuario: TipoUsuario[];
  entidades: EntidadOption[];
  zonasTerritoriales: ZonaTerritorial[];
  parentescos: { id: string; descripcion: string }[];
  tiposRecaudo: TipoRecaudo[];
}
```

#### Comunicación (13 consultas Supabase en paralelo)
```typescript
// Cada una es una consulta independiente — se ejecutan todas en la carga inicial
optionsService.getDepartamentosConMunicipios()
  → Supabase: core.departamento.select("codigo, nombre, municipio:municipio(cod, nombre)")

optionsService.getTiposIdentificacion()
  → Supabase: core.tipo_identificacion.select("codigo, descripcion")
    .in("codigo", ["CC", "CE", "PA", "TI", "RC", "AS"])

optionsService.getGeneros()
  → Supabase: core.generos.select("id, descripcion")

// ... similar para: estados_civil, ocupaciones, grupos_sanguineos,
//     escolaridades, paises, tipo_usuario, entidades (con JOIN a cobertura),
//     zonas_territoriales, parentescos, tipo_recaudo
```

---

### UC-ADM-03: Obtener Citas Confirmadas del Paciente

| Atributo | Valor |
|----------|-------|
| **Trigger** | Paciente encontrado en UC-ADM-01 y se requiere vincular cita |
| **Componente** | `AdmissionContext` → paso de requisitos médicos |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{
  patientId: string;
  sedeId?: string | null;   // desde sessionStorage "sede"
}
```

#### Output
```typescript
interface AppointmentSummary {
  id: string;
  patient_id: string;
  appointment_date: string;        // YYYY-MM-DD
  appointment_time: string;        // HH:MM:SS
  appointment_type: string;
  specialty: string | null;
  doctor_id: string;
  doctor_name: string;
  sede_id: string;
  status: string;                  // "confirmed"
}
```

#### Comunicación
```
→ Supabase RPC: appointments.rpc("get_confirmed_appointments_by_patient", {
    p_patient_id: string,
    p_sede_id: number | null
  })
```

---

### UC-ADM-04: Obtener Cuentas Médicas Abiertas

| Atributo | Valor |
|----------|-------|
| **Trigger** | Después de buscar paciente — para ofrecer reutilización |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{
  patientId: string;
  entityId?: string;
  authorizationId?: string | null;
}
```

#### Output
```typescript
interface MedicalAccount {
  id: string;
  id_paciente: string;
  id_entidad: string;
  id_autorizacion: string | null;
  fecha_apertura: string;
  estado: string;           // "abierta" | "cerrada" | "cancelada" | "facturada"
  entidad: { id: string; razon_social: string } | null;
  autorizacion: {
    id: string;
    num_autorizacion: string;
    cantidad_autorizada: number;
    cantidad_utilizada: number;
  } | null;
}
```

#### Comunicación
```
→ Supabase RPC: facturacion.rpc("get_open_medical_accounts", {
    p_patient_id: string,
    p_entity_id: string | null,
    p_authorization_id: string | null
  })
```

---

### UC-ADM-05: Obtener Cuenta Médica para Reutilización

| Atributo | Valor |
|----------|-------|
| **Trigger** | Usuario decide reutilizar una cuenta médica abierta |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{ accountId: string }
```

#### Output
```typescript
interface MedicalAccountForReuse {
  entidad: { id: string; razon_social: string } | null;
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

#### Comunicación
```
→ Supabase RPC: facturacion.rpc("get_medical_account_for_reuse", {
    p_account_id: string
  })
```

---

### UC-ADM-06: Obtener Tarifas por Entidad

| Atributo | Valor |
|----------|-------|
| **Trigger** | Selección de entidad en formulario de requisitos médicos |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{ entidadId: string }
```

#### Output
```typescript
interface TarifaConProcedimiento {
  id: string;
  precio: number;
  nota: string | null;
  entidad: string;
  procedimiento: {
    id: string;
    nombre_interno: string;
    codigo_interno: string;
    detalle: string | null;
    tiene_sesiones: boolean;
    esta_activo: boolean;
    servicio: { codigo: string; descripcion: string };
  };
}
// NOTA: filtrado por procedimiento.esta_activo !== false
```

#### Comunicación
```
→ Supabase: servicios_salud.tarifas
    .select("*, procedimiento:tarifas_id_servicio_fkey(*)")
    .eq("entidad", entidadId)
```

---

### UC-ADM-07: Obtener Bancos y Medios de Pago

| Atributo | Valor |
|----------|-------|
| **Trigger** | Paso de recaudo en formulario de admisión |
| **Estado actual** | ✅ Implementado |

#### Output
```typescript
interface Banco { id: string; nombre: string }
interface MedioPago { cod: number; medio: string }
```

#### Comunicación
```
→ Supabase: facturacion.bancos.select("id, nombre").order("nombre")
→ Supabase: facturacion.medios_pago.select("cod, medio").order("cod")
```

---

### UC-ADM-08: Obtener Categorías RIPS

| Atributo | Valor |
|----------|-------|
| **Trigger** | Formulario de requisitos médicos — selección de categoría RIPS |
| **Estado actual** | ✅ Implementado |

#### Output
```typescript
ServicioHabilitado[]  // Lista completa de servicios_habilitados
```

#### Comunicación
```
→ Supabase: servicios_salud.servicios_habilitados.select("*")
```

---

### UC-ADM-09: Obtener Parentescos

| Atributo | Valor |
|----------|-------|
| **Trigger** | Sección de acompañante en formulario de datos personales |
| **Estado actual** | ✅ Implementado |

#### Output
```typescript
Map<string, string>  // Map<parentescoId, nombre>
```

#### Comunicación
```
→ Supabase: core.parentescos.select("id, nombre")
```

---

### UC-ADM-10: Obtener Contactos del Paciente

| Atributo | Valor |
|----------|-------|
| **Trigger** | Sección de acompañante — para reutilizar contacto existente |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{ patientId: string }
```

#### Output
```typescript
interface ContactoPacienteOption {
  id: string;
  nombres: string;
  telefono: string;
  parentescoNombre: string;
  id_parentesco: string;
}
```

#### Comunicación
```
→ Supabase: core.contactos_paciente
    .select("id, id_paciente, id_parentesco, nombre, telefono")
    .eq("id_paciente", patientId)
  + join con Map de parentescos (UC-ADM-09)
```

---

### UC-ADM-11: Crear Contacto de Paciente

| Atributo | Valor |
|----------|-------|
| **Trigger** | Usuario ingresa nuevo acompañante en formulario |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{
  patientId: string;
  id_parentesco: string;
  nombre: string;
  telefono: string;
}
```

#### Output
```typescript
string  // id del contacto creado
```

#### Comunicación
```
→ Supabase: core.contactos_paciente.insert({...}).select("id").single()
```

---

### UC-ADM-12: Obtener Tipo de Facturación de Entidad

| Atributo | Valor |
|----------|-------|
| **Trigger** | Determinar si la cuenta médica se abre o se cierra inmediatamente |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{ entityId: string }
```

#### Output
```typescript
"POR_SESION" | "ACUMULADO"   // default: "ACUMULADO"
```

#### Comunicación
```
→ Supabase: core.entidades
    .select("tipo_facturacion")
    .eq("id", entityId)
    .single()
```

---

### UC-ADM-13: Submit de Admisión Completa

| Atributo | Valor |
|----------|-------|
| **Trigger** | Botón "Guardar admisión" — paso final del wizard |
| **Componente** | `admissionService.submitAdmission()` |
| **Estado actual** | ✅ Implementado (1025 líneas — el UC más complejo) |

**ATENCIÓN:** Esta es la operación más crítica del sistema. Actualmente orquesta **~10 operaciones Supabase secuenciales sin transacción**. Cada paso puede fallar independientemente.

#### Input
```typescript
interface AdmissionSubmitRequest {
  formData: AdmissionFormData;       // formulario completo (3 sub-formularios)
  selectedMedicalAccountId?: string | null;   // si se reutiliza cuenta
  accountDecision?: "reuse" | "new" | null;   // decisión del usuario
  selectedAppointmentId?: string | null;       // cita a vincular
}
```

Donde `AdmissionFormData` contiene:

**FormularioPacienteData** (49 campos):
```typescript
{
  // Identificación
  tipoIdentificacion: string;   // "CC"|"TI"|"CE"|"PA"|"RC"|"AS"
  documento: string;
  // Nombre
  nombres: string;
  apellidos: string;
  // Datos demográficos
  fechaNacimiento: string;       // YYYY-MM-DD
  genero: string;                // uuid
  estadoCivil: string;           // uuid
  ocupacion: string;             // uuid
  estrato: number;
  paisOrigen: number;
  grupoSanguineo: string;        // uuid
  escolaridad: string;           // uuid
  // Dirección
  departamento: string;
  municipio: string;
  barrio: string;
  detalles: string;
  codZonaTerritorial: string;
  // Contacto
  correo: string;
  telefono: string;
  // Acompañante
  tieneAcompañante: boolean;
  acompañante: {
    nombres: string;
    telefono: string;
    id_parentesco: string;
  } | null;
  acompañanteId: string | null;  // id existente en contactos_paciente
}
```

**FormularioPacienteRequisitosMedicosData** (22 campos):
```typescript
{
  tipoUsuario: string;
  entidad: string;               // uuid
  tieneSesiones: boolean;
  cantidadSesiones: number;
  sesionesAUtilizar: number;
  numAutorizacion: string;
  codigo_cups: string;           // uuid del procedimiento
  categoriaRips: string;
  valorUnitarioProcedimiento: number;
  tipoRecaudo: string;           // "05" = Sin recaudo, otro = copago
  valorCopago: number;
  esParticular: boolean;
  tieneConsentimiento: boolean;
}
```

**FormularioRecaudoData** (7 campos):
```typescript
{
  metodoPago: string;             // código numérico (ej: "10")
  bancoNombre: string;
  codigoTransferencia: string;
  urlComprobante: string | null;  // URL de storage Supabase
}
```

#### Output
```typescript
interface AdmissionSubmitResponse {
  admissionId: string;
  status: string;             // "ok"
  createdAt: string;          // ISO timestamp
  invoiceError?: string;      // si falló emisión de factura electrónica
}
```

#### Comunicación — Orquestación completa (orden secuencial)

```
1. getCurrentUserId()
   → Supabase: supabase.auth.getUser()

2. resolvePacienteId(formData)
   ├─ Si NO existe pacienteId:
   │  ├─ createContacto(correo, telefono)
   │  │  → Supabase: core.contacto.insert({ email, telefono }).select("id")
   │  ├─ createDireccion(municipio, zonaTerritorial, detalle, barrio)
   │  │  → Supabase: core.direccion.insert({...}).select("id")
   │  └─ createPaciente(formData, contactoId, direccionId)
   │     → Supabase: core.pacientes.insert({...}).select("id")
   └─ Si YA existe pacienteId:
      ├─ getPatientReferences(patientId)
      │  → Supabase: core.pacientes.select("id, id_contacto, id_direccion").eq("id", patientId)
      ├─ Si no tiene contacto: createContacto(...)
      ├─ Si no tiene dirección: createDireccion(...)
      ├─ Si tiene contacto: updateContacto(contactoId, email, telefono)
      │  → Supabase: core.contacto.update({...}).eq("id", contactoId)
      ├─ Si tiene dirección: updateDireccion(direccionId, ...)
      │  → Supabase: core.direccion.update({...}).eq("id", direccionId)
      └─ updatePaciente(patientId, formData, contactoId, direccionId)
         → Supabase: core.pacientes.update({...}).eq("id", patientId)

3. resolveAuthorizationId(formData)
   ├─ Buscar por num_autorizacion + id_entidad
   │  → Supabase: core.autorizaciones.select("id, num_autorizacion")
   │      .eq("num_autorizacion", num).eq("id_entidad", entidadId).maybeSingle()
   └─ Si no existe: crear autorización
      → Supabase: core.autorizaciones.insert({...}).select("id")

4. SI se requiere recaudo (accountDecision !== "reuse" && tipoRecaudo !== "05"):
   createConceptoRecaudo(tipoRecaudo, valor, codMedioPago, idBanco, referencia, urlComprobante, nota)
   → Supabase: core.conceptos_recaudo.insert({ id: uuid(), ... }).select("id")

5. SI accountDecision === "reuse": usar selectedMedicalAccountId
   SINO:
   createMedicalAccount(patientId, entidadId, authorizationId, recaudoId, openedBy, estado, sedeId)
   → Supabase: core.cuentas_medicas.insert({...}).select("id")
   (estado = "abierta" si tipo_facturacion="ACUMULADO" && tieneSesiones, sino "cerrada")

6. SI paciente tiene acompañante:
   createContactoPacienteRecord({ patientId, id_parentesco, nombre, telefono })
   → Supabase: core.contactos_paciente.insert({...}).select("id")

7. createAdmissionRecord(formData, patientId, entidadId, authorizationId, admittedBy, idContactoPaciente)
   → Supabase: core.admisiones.insert({...}).select("id")

8. SI selectedAppointmentId:
   linkAppointmentToAdmission({ appointmentId, admissionId, linkedBy })
   → Supabase: core.appointment_admissions.insert({...})

9. createAccountItem(medicalAccountId, admissionId, codigo_cups, cantidad, valorUnitario)
   → Supabase: core.item_cuenta_medica.insert({...})

10. SI authorizationId:
    updateAuthorizationUsage(authorizationId, cantidad)
    → Supabase: core.autorizaciones.update({ cantidad_utilizada }).eq("id", authorizationId)
    SI cantidad_utilizada >= cantidad_autorizada:
      closeMedicalAccount(medicalAccountId)
      → Supabase: core.cuentas_medicas.update({ estado: "cerrada" }).eq("id", medicalAccountId)

11. SI es particular o tiene copago Y tiene medio de pago:
    emitirFactura({ cuentaMedicaId, codMedioPago, idBanco, referencia, valor, urlComprobante, nota, esRecaudo })
    → REST: POST /api/v1/facturas/emitir  (o /emitir/recaudo si es recaudo)
```

#### Errores posibles
- Cada paso lanza `throw new Error("mensaje")` si Supabase devuelve error
- `emitirFactura()` captura error y lo devuelve como string en `invoiceError`
- No hay rollback: si falla el paso 7, los pasos 1-6 ya se ejecutaron

---

### UC-ADM-14: Subir Comprobante de Recaudo (Storage)

| Atributo | Valor |
|----------|-------|
| **Trigger** | Usuario selecciona archivo en paso de recaudo |
| **Componente** | `recaudo.section.tsx` — `FilePicker` component |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
File  // cualquier tipo de archivo (imagen, PDF)
```

#### Output
```typescript
string  // URL pública del archivo en Supabase Storage
```

#### Comunicación
```
→ Supabase Storage: supabase.storage.from("comprobantes").upload(path, file)
→ Supabase Storage: supabase.storage.from("comprobantes").getPublicUrl(path)
```

---

### UC-ADM-15: Emitir Factura Electrónica

| Atributo | Valor |
|----------|-------|
| **Trigger** | Submit de admisión (paso 11 de UC-ADM-13) / Botón facturar en Medical Accounts |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
interface EmitirFacturaCommand {
  cuentaMedicaId: string;
  pago?: {
    cod_medio_pago: number;
    id_banco: string | null;
    referencia: string | null;
    valor: number | null;
    url_comprobante: string | null;
  };
  nota: string;
}
```

#### Output
```typescript
interface FacturaResponse {
  numeroFactura: number;
  estado: string;
  fechaCreacion: string;
}
```

#### Comunicación
```
→ REST: POST /api/v1/facturas/emitir
  Body: { cuentaMedicaId, pago: { cod_medio_pago, id_banco, referencia, valor, url_comprobante }, nota }

→ REST: POST /api/v1/facturas/emitir/recaudo  (para facturas de recaudo)
  Body: { cuentaMedicaId, pago: {...}, nota }
```

#### Endpoints relacionados
```
GET  /api/v1/facturas/{numeroFactura}/descargar  → Blob ZIP
GET  /api/v1/facturas/{numeroFactura}/pdf         → PDF (declarado en ENDPOINTS)
```

---

## 3. Cuentas Médicas

### UC-MA-01: Listar Cuentas Médicas (Dashboard)

| Atributo | Valor |
|----------|-------|
| **Trigger** | Navegación a `/billing` |
| **Página** | `src/app/(billing)/billing/page.tsx` |
| **Componente** | `MedicalAttentions` → `AttentionsTable` |
| **Hook** | `useBillingAccounts` → `useQuery` sobre `billingService.getMedicalAccounts()` |
| **Estado actual** | ✅ Implementado |

#### Output
```typescript
interface MedicalAccountRow {
  id: string;
  fecha_apertura: string;
  estado: string;                             // "abierta" | "cerrada" | "facturada"
  paciente_num_identificacion: string;
  paciente_nombre_completo: string;
  entidad_razon_social: string;
  servicios: Array<{
    codigo: string;
    descripcion: string;
    cantidad: number;
    precio_unitario: number;
  }>;
  cod_medio_pago: number | null;
  id_banco: string | null;
  referencia: string | null;
  url_comprobante: string | null;
  nota: string | null;
}
```

**Mapeo a `MedicalAttention`** (para la tabla visual):
```typescript
interface MedicalAttention {
  id: string;
  patientName: string;         // paciente_nombre_completo
  patientId: string;           // paciente_num_identificacion
  entidadName: string;         // entidad_razon_social
  date: string;                // fecha_apertura
  totalAmount: number;         // suma de servicios[].precio_unitario * cantidad
  status: MedicalAccountStatus; // "abierta" | "cerrada" | "cancelada" | "facturada"
  servicios: MedicalAccountServicio[];
}
```

#### Comunicación
```
→ Supabase RPC: facturacion.rpc("get_medical_accounts")
  Sin parámetros
```

#### Filtros disponibles (frontend)
```typescript
// Filtros locales (client-side, NO via backend):
- entidad (select con opciones de la data)
- documento (texto, busca en paciente_num_identificacion)
- fecha (date range, desde/hasta)
```

---

### UC-MA-02: Cerrar Cuenta Médica

| Atributo | Valor |
|----------|-------|
| **Trigger** | Botón "Cerrar cuenta" → diálogo de confirmación con motivo |
| **Componente** | `AttentionsTable` → `AlertDialog` |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{ accountId: string; motivo?: string }
```

#### Output
```typescript
void
```

#### Comunicación
```
→ Supabase: core.cuentas_medicas.update({ estado: "cerrada" }).eq("id", accountId)
```

---

### UC-MA-03: Ver Detalle de Atención

| Atributo | Valor |
|----------|-------|
| **Trigger** | Click en fila de tabla → Drawer lateral |
| **Componente** | `AttentionDetailDrawer` |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{ attentionId: string }  // id de la MedicalAccountRow
```

#### Output (visual — datos ya están en MedicalAccountRow)
```typescript
// Renderiza usando datos existentes en el MedicalAccountRow:
- Info del paciente (nombre, documento)
- Info de la atención (entidad, fecha, estado)
- Lista de servicios (código, descripción, cantidad, valor unitario)
- Total calculado
- Info de recaudo (medio de pago, banco, referencia, comprobante)
```

#### Navegación
- Drawer incluye navegación prev/next entre atenciones
- Atajos de teclado: ArrowLeft/ArrowRight (vía `useDrawerKeyboardNav`)

---

### UC-MA-04: Emitir Factura desde Cuenta Médica

| Atributo | Valor |
|----------|-------|
| **Trigger** | Botón "Facturar" → diálogo de confirmación con nota |
| **Componente** | `AttentionsTable` |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{
  medicalAccountId: string;
  note?: string;        // nota opcional para la factura
  acceptance: boolean;  // checkbox de aceptación de términos
}
```

#### Comunicación
```
→ REST: POST /api/v1/facturas/emitir
  Body: { cuentaMedicaId: medicalAccountId, nota: note }
```

---

### UC-MA-05: Descargar ZIP de Factura

| Atributo | Valor |
|----------|-------|
| **Trigger** | Botón "Descargar" en detalle de factura |
| **Componente** | Radicación / Invoice Processing |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{ numeroFactura: string }
```

#### Output
```typescript
Blob  // archivo ZIP
```

#### Comunicación
```
→ REST: GET /api/v1/facturas/{numeroFactura}/descargar
  Response: Blob (application/zip)
  Luego: trigger browser download via URL.createObjectURL
```

---

## 4. Procesamiento de Facturas

### UC-IP-01: Listar Facturas en Procesamiento

| Atributo | Valor |
|----------|-------|
| **Trigger** | Navegación a `/invoice-processing` |
| **Página** | `src/app/(billing)/invoice-processing/page.tsx` |
| **Estado actual** | ⚠️ **MOCK — sin backend real** |

#### Output (mock)
```typescript
interface ProcessingInvoice {
  id: string;
  attentionId: string;
  patientName: string;
  patientId: string;
  entidadName: string;
  amount: number;
  createdAt: string;
  steps: {
    dian: StepDetail;
    minsalud: StepDetail;
    ready: StepDetail;
  };
}

interface StepDetail {
  status: StepStatus;  // "pending" | "processing" | "completed" | "error"
  elapsed: number | null;     // segundos
  startedAt: string | null;   // ISO
  finishedAt: string | null;  // ISO
  errorMsg?: string;
}
```

#### Comunicación
```
→ Mock data: src/features/billing/medical-accounts/service/medicalAttentionsData.ts
  8 registros hardcodeados con pipeline DIAN → MinSalud → Ready
  NO hay consulta a backend ni Supabase
```

---

### UC-IP-02: Filtrar Facturas en Procesamiento

| Atributo | Valor |
|----------|-------|
| **Trigger** | Inputs de filtro en la página de invoice processing |
| **Estado actual** | ⚠️ **Mock — filtro 100% frontend** |

#### Input de filtros
```typescript
interface FiltersState {
  invoiceId: string;
  cedula: string;
  tipoCedula: "all" | "CC" | "TI" | "CE" | "PA";
  entidad: string;
  status: string;     // "all" | "processing" | "completed" | "error" | "pending"
  dateFrom?: Date;
  dateTo?: Date;
}
```

#### Comportamiento
- Los filtros se aplican 100% del lado del cliente sobre el array mockeado
- No hay paginación server-side ni búsqueda backend

---

### UC-IP-03: Ver Detalle de Procesamiento (Pipeline)

| Atributo | Valor |
|----------|-------|
| **Trigger** | Click en fila → Drawer con pipeline DIAN + MinSalud + Ready |
| **Estado actual** | ⚠️ **Mock** |

#### Pipeline visual
```
[Validación DIAN]  →  [Validación MinSalud]  →  [Listo Para Radicar]
     CUFE                    CUV
```
Cada paso muestra: status badge, elapsed time, started/finished timestamps, botón de retry en error.

---

## 5. Radicación

### UC-RAD-01: Listar ERPs (Entidades para Radicar)

| Atributo | Valor |
|----------|-------|
| **Trigger** | Navegación a `/radication` |
| **Página** | `src/app/(billing)/radication/RadicacionInner.tsx` |
| **Componente** | `ERPGrid` |
| **Estado actual** | ✅ Implementado |

#### Output
```typescript
interface ERP {
  id: string;        // NIT
  nombre: string;    // razón social
  tipo: "ARL" | "EPS";
  color: string;     // color HSL para la card
}
```

#### Comunicación
```
→ Supabase: core.entidades
    .select("num_identificacion, razon_social, esta_activo")
    .eq("esta_activo", true)
    .in("num_identificacion", ["860002503"])   // ← hardcoded!
```

**⚠️ Solo un NIT habilitado:** `860002503`. El array `NITS_HABILITADOS` está hardcodeado.

---

### UC-RAD-02: Obtener Facturas de una Entidad

| Atributo | Valor |
|----------|-------|
| **Trigger** | Click en "Gestionar Radicación" de un ERP |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{ nit: string }
```

#### Output
```typescript
interface FacturaRadicacion {
  id: string;                    // CUFE
  erpId: string;                 // NIT
  paciente: string;
  documento: string;
  tipoDocumento: "CC" | "TI" | "CE" | "PA";
  monto: number;
  fecha: string;
  cufe: string;
  cuv: string;                   // siempre "" por ahora
  numFacturaDisplay: string;     // formateado: "PRE-000001"
  estadoCufe: "validado" | "pendiente" | "error";
  estadoCuv: "validado" | "pendiente" | "error";
  estadoRadicacion: "pendiente" | "radicada";
}
```

#### Comunicación (3 consultas encadenadas)
```
1. Supabase: core.entidades.select("id").eq("num_identificacion", nit).single()
   → Obtiene uuid de la entidad

2. Supabase: core.cuentas_medicas
    .select("id, id_paciente, fecha_apertura, estado")
    .eq("id_entidad", entidadId)
    .eq("estado", "facturada")
   → Filtra solo cuentas facturadas

3. Supabase: facturacion.facturas
    .select("cufe, num_factura, valor_total, id_paciente, id_cuenta_medica, estado_radicacion")
    .in("id_cuenta_medica", cuentaIds)
    .eq("estado_radicacion", "SIN_RADICAR")
   → Filtra solo facturas sin radicar

4. Supabase: core.pacientes.select("id, num_identificacion, nombres, apellidos, cod_tipo_identificacion")
    .in("id", pacienteIds)
   → Obtener datos de pacientes

5. Por cada factura: facturacion.rpc("formatear_numero_factura", { p_cufe })
   → Formatea número de factura (PRE-000001)
```

---

### UC-RAD-03: Seleccionar Facturas para Radicar

| Atributo | Valor |
|----------|-------|
| **Trigger** | Checkboxes en tabla de facturas |
| **Componente** | `FacturasTable` → selección múltiple |
| **Estado actual** | ✅ Implementado |

#### Comportamiento
- Checkbox habilitado solo si CUFE y CUV están validados
- Selección múltiple de facturas
- Botón "Radicar seleccionadas" inicia el proceso RPA

---

### UC-RAD-04: Iniciar Ejecución del Bot RPA

| Atributo | Valor |
|----------|-------|
| **Trigger** | Botón "Radicar seleccionadas" |
| **Hook** | `useRpaExecution` |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
interface BotEjecucionRequest {
  nitEntidad: string;       // NIT de la ARL
  cufes: string[];          // CUFE de cada factura seleccionada
}
```

#### Output
```typescript
interface BotEjecucionResponse {
  id: string;               // ID de ejecución
  estado: BotEjecucionEstado;
  nitEntidad: string;
  fechaInicio: string;
  fechaFin: string | null;
  actaRadicacion: string | null;
  detalleError: string | null;
}
```

Donde `BotEjecucionEstado` puede ser:
```
"PENDING" | "RUNNING" | "WAITING_CAPTCHA" | "CAPTCHA_SOLVED" |
"COMPLETED_WITH_STOP_FLAG" | "COMPLETED" | "VALIDATION_FAILED" | "FAILED"
```

#### Comunicación
```
→ REST: POST /api/v1/rpa/ejecuciones
  Body: { nitEntidad: string, cufes: string[] }
```

---

### UC-RAD-05: Consultar Estado de Ejecución del Bot

| Atributo | Valor |
|----------|-------|
| **Trigger** | Polling fallback si SSE falla |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{ executionId: string }
```

#### Output
```typescript
BotEjecucionResponse
```

#### Comunicación
```
→ REST: GET /api/v1/rpa/ejecuciones/{id}
```

---

### UC-RAD-06: Suscribirse a Eventos SSE del Bot

| Atributo | Valor |
|----------|-------|
| **Trigger** | Inicio de ejecución RPA |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{
  executionId: string;
  handlers: {
    onStatus: (status: string) => void;
    onError: (error: string) => void;
    onEnd: (response: BotEjecucionResponse) => void;
  };
}
```

#### Output
```typescript
() => void  // unsubscribe function (aborta controller)
```

#### Comunicación
```
→ REST (SSE): GET /api/v1/rpa/ejecuciones/{id}/eventos
  Eventos: "status", "error", "end"
  Protocolo: líneas "event:" y "data:" en el stream
```

#### Manejo de errores
- Si SSE falla, cae en polling (UC-RAD-05) cada intervalo
- Detecta si la ventana de VNC (Captcha) fue bloqueada por el navegador

---

### UC-RAD-07: Ver Detalle de Factura Radicada

| Atributo | Valor |
|----------|-------|
| **Trigger** | Click en fila de factura → Drawer/Diálogo |
| **Componente** | `FacturaDetailDialog` / `FacturaDetailDrawer` |
| **Estado actual** | ✅ Implementado |

#### Información mostrada
```typescript
// Usa los componentes compartidos:
- PatientAttentionDetail (datos del paciente + atención)
- ElectronicValidationDetail (CUFE + CUV con badges de estado)
- Servicios (código, descripción, cantidad, valor)
```

---

### UC-RAD-08: Descargar Acta de Radicación

| Atributo | Valor |
|----------|-------|
| **Trigger** | Botón en detalle de ejecución completada |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{ actaRadicacion: string }  // URL o contenido del acta
```

---

### UC-RAD-09: Ver Historial de Lotes Radicados

| Atributo | Valor |
|----------|-------|
| **Trigger** | Tab "Historial" en página de radicación |
| **Componente** | `HistorialTable` |
| **Estado actual** | ⚠️ **Mock parcial** |

#### Output
```typescript
interface LoteHistorial {
  id: string;
  fecha: string;
  montoTotal: number;
  estado: string;
  facturas: FacturaLote[];
}

interface FacturaLote {
  id: string;
  paciente: string;
  documento: string;
  tipoDocumento: string;
  monto: number;
  fechaAtencion: string;
  entidad: string;
  codigoAutorizacion: string;
  numeroCups: string;
  cufe: string;
  cuv: string;
  codigoIPS: string;
  diagnostico: string;
  servicios: Servicio[];
}

interface Servicio {
  codigo: string;
  descripcion: string;
  cantidad: number;
  valor: number;
}
```

Los servicios se generan con `generateServicios()` que usa datos mock.

---

## 6. Admin — Usuarios

### UC-ADMIN-USR-01: Listar Usuarios

| Atributo | Valor |
|----------|-------|
| **Trigger** | Navegación a `/admin/usuarios` |
| **Página** | `src/app/(billing)/admin/usuarios/page.tsx` |
| **Estado actual** | ✅ Implementado |

#### Output
```typescript
interface Usuario {
  id: string;
  email: string;
  name: string;
  role_id: string;
  rol?: { id: string; nombre: string; descripcion: string };
  password_change_required: boolean;
  esta_activo: boolean;
  created_at: string;
}
```

#### Comunicación
```
→ Supabase: core.profiles
    .select("*, rol:role_id(id, nombre, descripcion)")
    .order("created_at", { ascending: false })
```

---

### UC-ADMIN-USR-02: Obtener Usuario por ID

| Atributo | Valor |
|----------|-------|
| **Trigger** | Click en editar usuario |
| **Estado actual** | ✅ Implementado |

#### Comunicación
```
→ Supabase: core.profiles
    .select("*, rol:role_id(id, nombre, descripcion)")
    .eq("id", userId)
    .single()
```

---

### UC-ADMIN-USR-03: Crear Usuario

| Atributo | Valor |
|----------|-------|
| **Trigger** | Formulario de nuevo usuario |
| **Componente** | Server Action `createUsuarioAction` |
| **Estado actual** | ✅ Implementado [SR] |

#### Input
```typescript
interface UsuarioFormValues {
  name: string;
  email: string;
  password: string;
  role_id: string;
  es_medico: boolean;
  // Si es_medico:
  tipo_documento?: string;
  numero_documento?: string;
  registro_medico?: string;
  especialidad?: string;
}
```

#### Comunicación
```
→ Server Action [SR]: supabaseAdmin.auth.admin.createUser({
    email, password, email_confirm: true
  })
→ Server Action [SR] (si es_medico):
    supabaseAdmin.schema("hc").from("medicos").insert({...}).select("id")
→ Server Action [SR]:
    supabaseAdmin.schema("core").from("profiles").upsert({
      id: user.id, email, name, role_id, medico_id, esta_activo: true
    })
```

---

### UC-ADMIN-USR-04: Actualizar Usuario

| Atributo | Valor |
|----------|-------|
| **Trigger** | Formulario de edición de usuario |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
interface UsuarioEditFormValues {
  name: string;
  email: string;
  role_id: string;
  esta_activo: boolean;
}
```

#### Comunicación
```
→ Supabase: core.profiles.update({...}).eq("id", userId)
```

---

### UC-ADMIN-USR-05: Resetear Contraseña de Usuario

| Atributo | Valor |
|----------|-------|
| **Trigger** | Botón "Reset password" en tabla de usuarios |
| **Componente** | Server Action `resetPasswordAction` |
| **Estado actual** | ✅ Implementado [SR] |

#### Input
```typescript
{ userId: string; tempPassword: string }
```

#### Comunicación
```
→ Server Action [SR]: supabaseAdmin.auth.admin.updateUserById(userId, {
    password: tempPassword
  })
→ Server Action [SR]: core.profiles.update({
    password_change_required: true
  }).eq("id", userId)
```

---

### UC-ADMIN-USR-06: Activar/Desactivar Usuario

| Atributo | Valor |
|----------|-------|
| **Trigger** | Toggle switch en tabla |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{ userId: string; activo: boolean }
```

#### Comunicación
```
→ Supabase: core.profiles.update({ esta_activo: activo }).eq("id", userId)
```

---

### UC-ADMIN-USR-07: Listar Roles

| Atributo | Valor |
|----------|-------|
| **Trigger** | Formulario de usuario (crear/editar) |
| **Estado actual** | ✅ Implementado |

#### Output
```typescript
interface Rol {
  id: string;
  nombre: string;       // "administracion" | "admisiones" | "facturacion" | "medico" | "asesor"
  descripcion: string;
}
```

#### Comunicación
```
→ Supabase: core.roles.select("id, nombre, descripcion")
```

---

## 7. Admin — Entidades

### UC-ADMIN-ENT-01: Listar Entidades

| Atributo | Valor |
|----------|-------|
| **Trigger** | Navegación a `/admin/entidades` |
| **Estado actual** | ✅ Implementado |

#### Output
```typescript
interface Entidad {
  id: string;
  num_identificacion: string;
  digito_verificacion: string | null;
  razon_social: string;
  id_tipo_usuario: string;
  cod_tipo_identificacion: string;
  cod_responsabilidad_tributaria: string | null;
  tipo_facturacion: "POR_SESION" | "ACUMULADO";
  esta_activo: boolean;
  tipo_usuario?: { cod: string; descripcion: string };
  direccion?: { /* nested */ };
  contacto?: { id: string; email: string; telefono: string };
}
```

#### Comunicación
```
→ Supabase: core.entidades
    .select("*, tipo_usuario(*), ...")
    .order("razon_social")
```

---

### UC-ADMIN-ENT-02: Obtener Entidad por ID

| Atributo | Valor |
|----------|-------|
| **Estado actual** | ✅ Implementado |

#### Comunicación
```
→ Supabase: core.entidades
    .select("*, tipo_usuario(*), direccion(*, municipio(*), zona_territorial(*)),
             contacto(*), tipo_responsabilidad_tributaria(*)")
    .eq("id", entidadId)
    .single()
```

---

### UC-ADMIN-ENT-03: Crear Entidad

| Atributo | Valor |
|----------|-------|
| **Trigger** | Formulario de nueva entidad |
| **Componente** | Server Action `createEntidadAction` |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
interface EntidadFormValues {
  // Identificación
  tipoIdentificacion: string;
  numIdentificacion: string;
  digitoVerificacion: string;
  // Datos generales
  razonSocial: string;
  tipoUsuario: string;
  responsabilidadTributaria: string;
  tipoFacturacion: "POR_SESION" | "ACUMULADO";
  // Dirección
  departamento: string;
  municipio: string;
  barrio: string;
  detalle: string;
  zonaTerritorial: string;
  // Contacto
  email: string;
  telefono: string;
}
```

#### Comunicación
```
1. Server Action: core.contacto.insert({ email, telefono }).select("id")
2. Server Action: core.direccion.insert({...}).select("id")
3. Server Action: core.entidades.insert({
     num_identificacion, digito_verificacion, razon_social,
     id_tipo_usuario, cod_tipo_identificacion,
     cod_responsabilidad_tributaria, tipo_facturacion,
     id_direccion, id_contacto, esta_activo: true
   }).select("id")
```

---

### UC-ADMIN-ENT-04: Actualizar Entidad

| Atributo | Valor |
|----------|-------|
| **Trigger** | Formulario de edición de entidad |
| **Estado actual** | ✅ Implementado |

#### Comunicación
```
1. Server Action: Si cambió contacto → core.contacto.update() o create()
2. Server Action: Si cambió dirección → core.direccion.update() o create()
3. Server Action: core.entidades.update({...}).eq("id", entidadId)
```

---

### UC-ADMIN-ENT-05: Activar/Desactivar Entidad

| Atributo | Valor |
|----------|-------|
| **Trigger** | Toggle switch en tabla de entidades |
| **Estado actual** | ✅ Implementado |

#### Comunicación
```
→ Supabase: core.entidades.update({ esta_activo }).eq("id", entidadId)
```

---

## 8. Admin — Procedimientos

### UC-ADMIN-PROC-01: Listar Procedimientos

| Atributo | Valor |
|----------|-------|
| **Trigger** | Navegación a `/admin/procedimientos` |
| **Estado actual** | ✅ Implementado |

#### Output
```typescript
interface ProcedimientoRecord {
  id: string;
  nombre_interno: string;
  codigo_interno: string;
  detalle: string | null;
  tiene_sesiones: boolean;
  esta_activo: boolean;
  servicio_data: { codigo: string; descripcion: string } | null;
  cups_data: { cups: string; descripcion: string } | null;
  tarifas: Array<{ id: string; entidad: string; precio: number; nota: string | null }>;
}
```

#### Comunicación
```
→ Supabase: servicios_salud.procedimientos
    .select("*, servicio_data:cod_servicio(*), cups_data:cups(*), tarifas(*)")
    .order("nombre_interno")
  Con filtros opcionales: search, servicio, entidad (via tarifas)
  Paginación: page, pageSize
```

---

### UC-ADMIN-PROC-02: Obtener Procedimiento por ID

| Atributo | Valor |
|----------|-------|
| **Estado actual** | ✅ Implementado |

#### Comunicación
```
→ Supabase: servicios_salud.procedimientos
    .select("*, servicio_data:cod_servicio(*), cups_data:cups(*),
             tarifas(*, entidad:entidad(*))")
    .eq("id", id)
    .single()
```

---

### UC-ADMIN-PROC-03: Crear Procedimiento

| Atributo | Valor |
|----------|-------|
| **Trigger** | Wizard de nuevo procedimiento (3 pasos) |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
interface ProcedimientoFormValues {
  codigo_interno: string;
  nombre_interno: string;
  detalle: string;
  tiene_sesiones: boolean;
  cod_servicio: string;
  cups: string;
  tarifas: TarifaDraft[];
}

interface TarifaDraft {
  tempId: string;
  entidadId: string;
  entidadSigla: string;
  entidadNombre: string;
  precio: number;
  nota: string;
}
```

#### Comunicación
```
1. Supabase: servicios_salud.procedimientos.insert({...}).select("id")
2. Por cada tarifa:
   → Supabase: servicios_salud.tarifas.insert({
       entidad, precio, nota, id_servicio: procedimientoId
     })
```

---

### UC-ADMIN-PROC-04: Actualizar Procedimiento

| Atributo | Valor |
|----------|-------|
| **Estado actual** | ✅ Implementado |

#### Comunicación
```
1. Supabase: servicios_salud.procedimientos.update({...}).eq("id", id)
2. syncTarifas(id, tarifas):
   → Supabase: servicios_salud.tarifas.delete().eq("id_servicio", id)
   → Supabase: servicios_salud.tarifas.insert(nuevas tarifas)
```

---

### UC-ADMIN-PROC-05: Activar/Desactivar Procedimiento

| Atributo | Valor |
|----------|-------|
| **Estado actual** | ✅ Implementado |

#### Comunicación
```
→ Supabase: servicios_salud.procedimientos.update({ esta_activo }).eq("id", id)
```

---

### UC-ADMIN-PROC-06: Sincronizar Tarifas por Entidad

| Atributo | Valor |
|----------|-------|
| **Trigger** | Editor de tarifas en wizard de procedimiento |
| **Estado actual** | ✅ Implementado |

#### Comunicación
```
→ Supabase: servicios_salud.tarifas.delete().eq("id_servicio", procedimientoId)
→ Supabase: servicios_salud.tarifas.insert(bulk tarifas)
```

---

### UC-ADMIN-PROC-07: Buscar CUPS

| Atributo | Valor |
|----------|-------|
| **Trigger** | Input de búsqueda de CUPS en wizard |
| **Estado actual** | ✅ Implementado |

#### Input
```typescript
{ query: string }  // búsqueda por código o descripción
```

#### Output
```typescript
interface CupsResult {
  cups: string;
  descripcion: string;
  categoria_rips: string;
}
```

#### Comunicación
```
→ Supabase: servicios_salud.cups
    .select("cups, descripcion, categoria_rips")
    .or(`cups.ilike.%${query}%, descripcion.textSearch(${query})`)
    .limit(20)

  NOTA: Usa textSearch (config Spanish) + ilike combinados
```

---

### UC-ADMIN-PROC-08: Obtener Catálogo CUPS

| Atributo | Valor |
|----------|-------|
| **Estado actual** | ✅ Implementado |

#### Comunicación
```
→ Supabase: servicios_salud.cups.select("cups, descripcion, categoria_rips").order("cups")
```

---

### UC-ADMIN-PROC-09: Obtener Servicios Habilitados

| Atributo | Valor |
|----------|-------|
| **Estado actual** | ✅ Implementado |

#### Comunicación
```
→ Supabase: servicios_salud.servicios_habilitados.select("codigo, descripcion").order("descripcion")
```

---

### UC-ADMIN-PROC-10: Obtener Categorías RIPS

| Atributo | Valor |
|----------|-------|
| **Estado actual** | ✅ Implementado |

#### Comunicación
```
→ Supabase: servicios_salud.categorias_rips.select("codigo, descripcion")
```

---

## 9. Catálogos Compartidos

### UC-OPT-01 a UC-OPT-13: Catálogos

| ID | Nombre | Supabase Query |
|----|--------|----------------|
| UC-OPT-01 | Departamentos con Municipios | `core.departamento.select("codigo, nombre, municipio:municipio(cod, nombre)")` |
| UC-OPT-02 | Tipos de Identificación | `core.tipo_identificacion.select("codigo, descripcion").in("codigo", ["CC","CE","PA","TI","RC","AS"])` |
| UC-OPT-03 | Géneros | `core.generos.select("id, descripcion")` |
| UC-OPT-04 | Estados Civil | `core.estados_civil.select("id, descripcion")` |
| UC-OPT-05 | Ocupaciones | `core.ocupaciones.select("id, descripcion")` |
| UC-OPT-06 | Grupos Sanguíneos | `core.grupos_sanguineos.select("id, descripcion")` |
| UC-OPT-07 | Escolaridades | `core.escolaridades.select("id, descripcion")` |
| UC-OPT-08 | Países | `core.paises.select("id, descripcion")` |
| UC-OPT-09 | Tipos de Usuario | `core.tipo_usuario.select("cod, descripcion")` |
| UC-OPT-10 | Entidades (con cobertura) | `core.entidades.select("id, num_identificacion, razon_social, tipo_facturacion, ...")` |
| UC-OPT-11 | Zonas Territoriales | `core.zonas_territoriales.select("cod, descripcion")` |
| UC-OPT-12 | Parentescos | `core.parentescos.select("id, nombre")` |
| UC-OPT-13 | Tipos de Recaudo | `core.tipo_recaudo.select("codigo, descripcion")` |

---

## Apéndice A: Resumen de Endpoints REST Actuales vs. Necesarios

### Endpoints REST Actualmente Implementados (Backend `localhost:8080`)

| Método | Endpoint | Usado por | Propósito |
|--------|----------|-----------|-----------|
| POST | `/api/v1/facturas/emitir` | UC-ADM-13, UC-MA-04 | Emitir factura electrónica |
| POST | `/api/v1/facturas/emitir/recaudo` | UC-ADM-13 | Emitir factura de recaudo |
| GET | `/api/v1/facturas/{num}/descargar` | UC-MA-05, UC-RAD-07 | Descargar ZIP |
| POST | `/api/v1/rpa/ejecuciones` | UC-RAD-04 | Iniciar bot RPA |
| GET | `/api/v1/rpa/ejecuciones/{id}` | UC-RAD-05 | Estado del bot |
| GET | `/api/v1/rpa/ejecuciones/{id}/eventos` | UC-RAD-06 | SSE eventos |

### Endpoints REST Declarados pero No Usados

| Método | Endpoint | Nota |
|--------|----------|------|
| POST | `/api/v1/auth/login` | Declarado en ENDPOINTS, nunca usado — auth va directo a Supabase |
| GET | `/api/v1/facturas/{num}/pdf` | Declarado en ENDPOINTS, solo se usa descargar ZIP |
| POST | `/api/v1/admisiones` | Declarado en ENDPOINTS, nunca usado — admisiones van directo a Supabase |

### Operaciones que Actualmente Van Directo a Supabase (necesitan migración)

| Dominio | # Operaciones | Prioridad para migrar |
|---------|---------------|-----------------------|
| Auth (login, roles, sesión) | 7 | 🔴 Alta |
| Admisiones (submit completo) | 1 (orquesta 10+ sub-operaciones) | 🔴 Alta |
| Admisiones (lecturas) | 10 | 🟡 Media |
| Catálogos (options) | 13 | 🟢 Baja (son read-only) |
| Admin Usuarios | 7 | 🟡 Media |
| Admin Entidades | 5 | 🟡 Media |
| Admin Procedimientos | 10 | 🟡 Media |
| Radicación (lecturas Supabase) | 2 | 🟢 Baja |
| Medical Accounts (lecturas) | 2 | 🟢 Baja |

---

## Apéndice B: Schemas de Base de Datos Referenciados

### Schema `core`
```sql
admisiones, autorizaciones, contacto, contactos_paciente, departamento,
direccion, entidades, escolaridades, estados_civil, generos,
grupos_sanguineos, municipio, ocupaciones, pacientes, paises,
parentescos, profiles, roles, sede, tipo_identificacion,
tipo_usuario, zonas_territoriales, cuentas_medicas, conceptos_recaudo,
item_cuenta_medica, appointment_admissions
```

### Schema `facturacion`
```sql
adquirentes, conceptos_recaudo, cuentas_medicas, datos_generales,
facturas, item_cuenta_medica, lineas_factura, referencias_nota,
resoluciones_rangos_numeracion, tipo_coberturas, tipo_factura,
tipo_operacion, tipo_persona, tipo_recaudo,
tipo_responsabilidad_tributaria, totales, bancos, medios_pago
```

### Schema `servicios_salud`
```sql
categorias_rips, cups, grupos_servicios, procedimientos,
servicios_habilitados, tarifas
```

### Schema `appointments`
```sql
(rpc: get_confirmed_appointments_by_patient)
```

### RPCs de Supabase (Database Functions)
```sql
appointments.get_confirmed_appointments_by_patient(p_patient_id, p_sede_id)
facturacion.get_open_medical_accounts(p_patient_id, p_entity_id, p_authorization_id)
facturacion.get_medical_account_for_reuse(p_account_id)
facturacion.get_medical_accounts()  -- sin parámetros
facturacion.formatear_numero_factura(p_cufe)
```
