# Frontend Migration — Casos de Uso Validados


## Admisiones

### UC-ADM-01: Buscar Paciente por Documento

**Original (Supabase):** Consulta directa a `core.pacientes` con joins a dirección, contacto y tablas de referencia.

**Nuevo endpoint:** `GET /api/v1/pacientes/buscar?numDoc={numDoc}&codTipoIdentificacion={codTipoIdentificacion}`

**Input (query):**
```
numDoc: string (número de identificación)
codTipoIdentificacion: string (CC, TI, CE, PA, RC, AS)
```

**Output:** `PacienteDetalleDto` con datos personales, dirección (municipio con departamento, detalle, barrio) y contacto (email, teléfono) como objetos anidados.

**Status:** `200 OK` si encuentra, `404 Not Found` si no existe.

**Orden:** Al montar el paso de búsqueda de paciente. Primera llamada del wizard.

---

### UC-ADM-02: Obtener Catálogos (Options)

**Original (Supabase):** 13 consultas paralelas a tablas de catálogo.

**Nuevos endpoints** (llamar en paralelo con `Promise.all()`):

| Catálogo | Endpoint |
|----------|----------|
| Departamentos + Municipios | `GET /api/v1/catalogos/departamentos` |
| Tipos Identificación | `GET /api/v1/catalogos/tipos-identificacion` |
| Géneros | `GET /api/v1/catalogos/generos` |
| Estados Civil | `GET /api/v1/catalogos/estados-civil` |
| Ocupaciones | `GET /api/v1/catalogos/ocupaciones` |
| Grupos Sanguíneos | `GET /api/v1/catalogos/grupos-sanguineos` |
| Escolaridades | `GET /api/v1/catalogos/escolaridades` |
| Países | `GET /api/v1/catalogos/paises` |
| Tipos Usuario | `GET /api/v1/catalogos/tipos-usuario` |
| Zonas Territoriales | `GET /api/v1/catalogos/zonas-territoriales` |
| Parentescos | `GET /api/v1/catalogos/parentescos` |
| Tipos Recaudo | `GET /api/v1/catalogos/tipos-recaudo` |
| Coberturas de Salud | `GET /api/v1/catalogos/coberturas-salud` |

**Output:** Cada endpoint retorna `List<T>` del catálogo correspondiente.

**Orden:** Al montar la página de admisión. Almacenar con `staleTime: Infinity` (no cambian frecuentemente).

---

### UC-ADM-03: Obtener Citas Confirmadas del Paciente

**Original (Supabase):** RPC `appointments.rpc("get_confirmed_appointments_by_patient")`.

**Nuevo endpoint:** `GET /api/v1/admisiones/citas-paciente/{pacienteId}?sedeId={sedeId}`

**Input:**
```
pacienteId: UUID (path)
sedeId: integer? (query, opcional)
```

**Output:** `AppointmentSummary[]` — citas confirmadas.

**Orden:** Después de UC-ADM-01 (paciente encontrado), cuando se requiere vincular cita.

---

### UC-ADM-04: Obtener Cuentas Médicas Abiertas

**Original (Supabase):** RPC `facturacion.rpc("get_open_medical_accounts")`.

**Nuevo endpoint:** `GET /api/v1/cuentas-medicas/abiertas?pacienteId={pacienteId}&entidadId={entidadId}&autorizacionId={autorizacionId}`

**Input (query):**
```
pacienteId: UUID
entidadId: UUID (opcional)
autorizacionId: UUID (opcional, null si no aplica)
```

**Output:** `CuentaMedicaListItemDto[]` — cuentas con estado "abierta", incluyendo entidad y procedimiento asociado.

**Status:** `200 OK`.

**Orden:** Después de seleccionar paciente, para ofrecer reutilización de cuenta.

---

### UC-ADM-05: Obtener Cuenta Médica para Reutilización

**Original (Supabase):** RPC `facturacion.rpc("get_medical_account_for_reuse")`.

**Nuevo endpoint:** `GET /api/v1/cuentas-medicas/{id}/reutilizar`

**Input:** `id: UUID` (path).

**Output:** Datos de entidad, autorización y procedimiento asociados a la cuenta.

**Status:** `200 OK`, `404 Not Found`.

**Orden:** Después de UC-ADM-04, cuando el usuario elige "reutilizar".

---

### UC-ADM-06: Obtener Tarifas por Entidad

**Original (Supabase):** Consulta `servicios_salud.tarifas` con join a procedimientos.

**Nuevo endpoint:** `GET /api/v1/servicios-salud/tarifas?entidadId={entidadId}`

**Input (query):** `entidadId: UUID`

**Output:** `Tarifa[]` con procedimiento resuelto:
```
{
  id: UUID,
  entidadId: UUID,
  precio: BigDecimal,
  nota: string,
  procedimiento: {
    id: UUID,
    nombreInterno: string,
    codigoInterno: string,
    detalle: string,
    servicioHabilitado: { ... },
    cups: { ... }
  }
}
```

**Status:** `200 OK`.

**Orden:** Al seleccionar entidad en formulario de requisitos médicos.

---

### UC-ADM-07: Obtener Bancos y Medios de Pago

**Original (Supabase):** Consultas a `facturacion.bancos` y `facturacion.medios_pago`.

**Nuevos endpoints** (llamar en paralelo):
```
GET /api/v1/catalogos/bancos
GET /api/v1/catalogos/medios-pago
```

**Output:**
```
// Bancos
[{ id: UUID, nombre: string }]

// Medios Pago
[{ cod: number, medio: string }]
```

**Orden:** Al mostrar paso de recaudo.

---

### UC-ADM-08: Obtener Categorías RIPS → `GET /api/v1/servicios-salud/catalogos/servicios-habilitados`

Mismo endpoint que UC-ADMIN-PROC-08. Retorna servicios habilitados con grupo de servicio resuelto.

**Orden:** Al seleccionar categoría en requisitos médicos.

---

### UC-ADM-09: Obtener Parentescos → `GET /api/v1/catalogos/parentescos`

Mismo endpoint que UC-OPT-12. Al mostrar sección de acompañante.

---

### UC-ADM-10: Obtener Contactos del Paciente

**Original (Supabase):** Consulta `core.contactos_paciente` con join a parentescos.

**Nuevo endpoint:** `GET /api/v1/pacientes/{id}/contactos`

**Output:** `List<ContactosPaciente>` con campos `{ id, idPaciente, idParentesco, nombre, telefono }`.

**Status:** Implementado y listo.

**Orden:** Al seleccionar acompañante (para reutilizar contacto existente).

---

### UC-ADM-11: Crear Contacto de Paciente

**Original (Supabase):** Insert directo a `core.contactos_paciente`.

**Nuevo endpoint:** `POST /api/v1/pacientes/{pacienteId}/contactos` (No es requerido)

**Comportamiento:** No se requiere un endpoint individual. En el Submit de la Admisión Completa (`POST /api/v1/admisiones`), el frontend envía los nuevos acompañantes dentro del listado `contactosPaciente` y el backend los crea automáticamente en la misma transacción.

**Status:** No requerido (Manejado por UC-ADM-13).

**Orden:** N/A (dentro del POST de admisión).

---

### UC-ADM-12: Obtener Tipo de Facturación de Entidad → `GET /api/v1/entidades/{id}`

Mismo endpoint que UC-ADMIN-ENT-02. Extraer `tipoFacturacion` del response.

**Orden:** Antes de determinar estado de cuenta.

---

### UC-ADM-13: Submit de Admisión Completa → `POST /api/v1/admisiones`

**EL CAMBIO PRINCIPAL.** Reemplaza 11 pasos Supabase secuenciales por 1 POST.

**Request body (`CrearAdmisionRequest`):**

```json
{
  "entidadId": "uuid",

  "nombres": "string",
  "apellidos": "string",
  "numIdentificacion": "string",
  "codTipoIdentificacion": "CC",
  "fechaNacimiento": "1990-05-15",
  "generoId": "uuid",
  "estadoCivilId": "uuid",
  "ocupacionId": "uuid",
  "grupoSanguineoId": "uuid",
  "escolaridadId": "uuid",
  "estrato": 3,
  "paisOrigenId": 1,

  "email": "string",
  "telefono": "string",
  "codMunicipio": "05001",
  "codZonaTerritorial": "U",
  "direccionDetalle": "Calle 10 #20-30",
  "barrio": "Laureles",

  "numAutorizacion": "AUTH-001",
  "servicioAutorizado": "uuid",
  "cantidadAutorizada": 10,
  "autorizacionArchivoId": null,

  "codTipoRecaudo": "01",
  "valorRecaudo": 50000.00,
  "codMedioPago": 10,
  "bancoId": null,
  "referencia": "PAGO-001",
  "comprobanteArchivoId": null,
  "nota": "string",

  "sedeId": 1,
  "numPoliza": "POL-123",

  "tipoFacturacion": "POR_SESION",
  "tieneSesiones": false,
  "tieneConsentimiento": true,
  "consentimientoArchivoId": null,

  "firmaBase64": "data:image/png;base64,iVBOR...",
  "biometriaFirma": "{points: [...]}",
  "firmaAsistenciaBase64": "data:image/png;base64,iVBOR...",
  "biometriaAsistencia": "{points: [...]}",

  "procedimiento": {
    "procedimientoId": "uuid",
    "valorUnitario": 85000.00
  },

  "contactosPaciente": [
    { "parentescoId": "uuid", "nombre": "Carlos", "telefono": "3109876543" }
  ],

  "appointmentId": null,
  "appointmentNotes": null,
  "admitidoPor": "uuid",

  "accountDecision": null,
  "selectedMedicalAccountId": null,
  "acompananteId": null
}
```

**Response (`AdmisionResponse`):**

```json
{
  "admisionId": "uuid",
  "pacienteId": "uuid",
  "cuentaMedicaId": "uuid",
  "autorizacionId": "uuid",
  "estado": "abierta"
}
```

**Orden:** Último paso del wizard. Todo se envía en una sola llamada.

**Errores:** `400 Bad Request` si datos inválidos, `404` si entidad no existe.

---

### UC-ADM-14: Subir Archivo → `POST /api/v1/archivos/upload`

**Original (Supabase):** Sube archivo a Supabase Storage bucket `"comprobantes"`, obtiene URL pública.

**Nuevo flujo:** Sube el archivo al backend, recibe UUID del Archivo, luego envía ese UUID en el request correspondiente.

**Input (multipart):**
```
bucket: string (ej. "comprobantes", "consentimientos", "firmas_asistencia")
file: File (el archivo a subir)
```

**Output (`ArchivoResumenDto`):**

```json
{
  "id": "uuid",
  "bucket": "string",
  "path": "string",
  "nombreOriginal": "string",
  "contentType": "string",
  "tamanoBytes": 12345,
  "subidoPor": "uuid",
  "subidoEn": "2026-06-10T10:30:00"
}
```

**Buckets disponibles:** `comprobantes`, `consentimientos`, `firmas_asistencia`, `biometria_firmas`, `facturas_xml`, `rips`, `cuv_minsalud`.

**Orden:** Antes de UC-ADM-13, si el usuario adjunta archivos (comprobante de pago, consentimiento preexistente). El `id` del response se usa luego en `comprobanteArchivoId` o `consentimientoArchivoId`.

---

### UC-ADM-15: Emitir Factura Electrónica → `POST /api/v1/facturas/emitir`

Se mantiene sin cambios.

---

### ✨ Nuevo: Registrar Firma de Asistencia POST-Creación → `PUT /api/v1/admisiones/{id}/firma-asistencia`

Para registrar la firma biométrica de asistencia DESPUÉS de haber creado la admisión (cuando el paciente ya está en sesión).

**Input (`RegistrarFirmaAsistenciaRequest`):**

```json
{
  "firmaBase64": "data:image/png;base64,iVBOR...",
  "biometria": "{points: [...]}",
  "usuarioId": "uuid"
}
```

**Response:** `200 OK` (sin body).

**Errores:** `404 Not Found` si la admisión no existe, `409 Conflict` si ya tiene una firma registrada (inmutable).

**Orden:** Durante la sesión, después de crear la admisión.

---

### Diagrama de flujo general

```
1. UC-ADM-02 → Cargar catálogos (una sola vez al montar)

2. UC-ADM-01 → Buscar paciente por documento
   ├── Si existe: mostrar datos, permitir editar
   └── Si no: mostrar formulario vacío

3. (Opcional) UC-ADM-04 + UC-ADM-05 → Verificar cuentas abiertas para reutilizar

4. (Opcional) UC-ADM-03 → Obtener citas confirmadas

5. UC-ADM-06 → Obtener tarifas según entidad seleccionada

6. (Opcional) UC-ADM-14 → Subir comprobante/archivos

7. UC-ADM-13 → POST /api/v1/admisiones (envía TODO)

8. (Opcional durante sesión) PUT /api/v1/admisiones/{id}/firma-asistencia
```

### UC-AUTH-01: Iniciar Sesión → `POST /api/v1/auth/login`

Retorna `accessToken`, `refreshToken`, `id`, `name`, `email`, `role`, `passwordChangeRequired`, `estaActivo`, `expiresIn`.

401 si credenciales inválidas, 403 si usuario inactivo.

### UC-AUTH-02: Restaurar Sesión

Sin endpoint dedicado. El flujo es:
1. Leer `accessToken` del storage
2. `GET /api/v1/auth/me` con header `Authorization: Bearer <accessToken>` — si responde 200, sesión válida
3. Si 401, `POST /api/v1/auth/refresh` con `{ refreshToken }` en el body
4. Si ambos fallan → redirigir a login

### UC-AUTH-03: Cerrar Sesión → `POST /api/v1/auth/logout`

Revoca todos los refresh tokens del usuario. Responde `204 No Content`. El frontend limpia storage local.

## UC-AUTH-04: Cambiar Contraseña → `PUT /api/v1/auth/change-password`

Body: `{ password, confirmPassword }`. Sin `currentPassword`. Valida que coincidan, hashea la nueva contraseña, limpia `passwordChangeRequired`, revoca todos los refresh tokens. Responde `204 No Content`.

## UC-AUTH-05: Resolver Rol y Permisos

No requiere endpoint. `POST /login` y `GET /me` ya retornan `role`, `name`, `passwordChangeRequired`, `estaActivo`. El frontend extrae estos campos del response — eliminar función `resolveRole()`.

## UC-AUTH-06: Seleccionar Sede → `GET /api/v1/sedes`

Retorna `[{ id, nombre, matriculaMercantil, direccion }]` con la dirección completa resuelta (municipio, departamento, detalle, barrio). Misma lógica: 0 → redirigir, 1 → auto-seleccionar, varias → dropdown.

## UC-AUTH-07: Obtener Perfil Médico

**TODO — implementar después.** Endpoint propuesto: `GET /api/v1/medicos/me`. Retorna datos del médico asociado al perfil (`id`, `nombre`, `apellido`, `tipoDoc`, `numDoc`, `registro`).

## Admin — Usuarios

### UC-ADMIN-USR-01: Listar Usuarios → `GET /api/v1/usuarios`

Retorna una `Page` de `UsuarioDetalleDto`. Cada usuario incluye:
- `id`, `email`, `name`, `passwordChangeRequired`, `estaActivo`, `createdAt`.
- `role`: Objeto `{ id, nombre, descripcion }` (reemplaza la versión anterior de `roleName` String).

Soporta paginación estándar de Spring Data (`page`, `size`, `sort`).

### UC-ADMIN-USR-02: Obtener Usuario por ID → `GET /api/v1/usuarios/{id}`

Retorna el `UsuarioDetalleDto` completo del usuario solicitado.
- Estructura: `id`, `email`, `name`, `role` (objeto), `passwordChangeRequired`, `estaActivo`, `createdAt`.
- Error: `404 Not Found` si el usuario no existe.

### UC-ADMIN-USR-03: Crear Usuario → `POST /api/v1/usuarios`

Crea un nuevo usuario en el sistema y, si es médico, crea su registro profesional.
- **Input:** `{ email, name, roleId, password, medicoNombre?, medicoApellido?, tipoDoc?, numDoc?, registro? }`.
- **Output:** `UsuarioDetalleDto` completo (incluye objeto `role`).
- **Status:** `201 Created` con header `Location: /api/v1/usuarios/{id}`.
- **Errores:** `400` si el email ya existe o los datos son inválidos, `404` si el `roleId` no existe.

### UC-ADMIN-USR-04: Actualizar Usuario → `PUT /api/v1/usuarios/{id}`

Permite modificar datos básicos y el rol de un usuario existente.
- **Input:** `{ name?, roleId?, passwordChangeRequired? }`. Solo se actualizan los campos enviados.
- **Output:** `UsuarioDetalleDto` actualizado.
- **Status:** `200 OK`.

### UC-ADMIN-USR-05: Resetear Contraseña → `PUT /api/v1/usuarios/{id}/reset-password`

Permite a un administrador reiniciar la contraseña de un usuario (caso de "olvidó su clave" o recuperación).
- **Input:** `{ newPassword: String }`.
- **Comportamiento:** Hashea con BCrypt, guarda en `core.profiles`, y marca `passwordChangeRequired = true` para forzar al usuario a cambiarla en su próximo login.
- **Output:** `204 No Content` (sin body).
- **Errores:** `404 Not Found` si el usuario no existe.

### UC-ADMIN-USR-06: Activar/Desactivar Usuario → `PUT /api/v1/usuarios/{id}/toggle-activo`

Permite a un administrador activar o desactivar un usuario sin eliminarlo. Útil para suspensiones temporales o reingresos.
- **Input:** ninguno (solo el `id` en path).
- **Comportamiento:** Hace `toggle` del flag `estaActivo` (true→false, false→true) y guarda con `withEstaActivo(...)`.
- **Output:** `UsuarioDetalleDto` actualizado con el nuevo estado.
- **Status:** `200 OK`.

### UC-ADMIN-USR-07: Listar Roles → `GET /api/v1/catalogos/roles`

Devuelve todos los roles del sistema ordenados alfabéticamente. Se usa en los formularios de creación/edición de usuarios para poblar el selector de rol.
- **Input:** ninguno.
- **Output:** `List<RoleDto>` con `{ id, nombre, descripcion }` ordenado por `nombre ASC`.
- **Status:** `200 OK`.

## Admin — Entidades

### UC-ADMIN-ENT-01: Listar Entidades → `GET /api/v1/entidades`

Retorna una `Page` de `EntidadDetalleDto` con objetos anidados (no aplanados) que el frontend espera.
- **Input:** `?search={término}` (opcional) + parámetros de paginación (`page`, `size`, `sort`).
- **Filtro:** excluye automáticamente entidades con razón social `"PARTICULAR"`.
- **Output:** Cada entidad contiene:
  - `id`, `numIdentificacion`, `digitoVerificacion`, `razonSocial`, `codTipoIdentificacion`, `codCobertura`, `tipoFacturacion`, `estaActivo`, `numeroContrato`, `esPoliza`.
  - `tipoResponsabilidadTributaria`: Objeto `{ codigo, descripcion }`.
  - `tipoUsuario`: Objeto `{ cod, descripcion }`.
  - `direccion`: Objeto `{ id, detalle, barrio, municipio: { cod, nombre, codDepartamento }, zonaTerritorial: { cod, descripcion } }`.
  - `contacto`: Objeto `{ id, email, telefono }`.
- **Status:** `200 OK`.
- **Errores:** No hay errores específicos. Si no hay resultados, retorna una página vacía con `200 OK`. Si el `search` es inválido o vacío, se ignora y se listan todas las entidades.

### UC-ADMIN-ENT-02: Obtener Entidad por ID → `GET /api/v1/entidades/{id}`

Retorna el `EntidadDetalleDto` completo de la entidad solicitada con todos los objetos anidados resueltos.
- **Input:** `UUID id` en el path.
- **Output:** Misma estructura que `UC-ADMIN-ENT-01` (`EntidadDetalleDto`), con municipio, zona territorial, tipo de usuario, responsabilidad tributaria y contacto como objetos anidados.
- **Status:** `200 OK` si la entidad existe.
- **Errores:** `404 Not Found` si la entidad no existe (`EntityNotFoundException`).

### UC-ADMIN-ENT-03: Crear Entidad → `POST /api/v1/entidades`

Crea una nueva entidad con su dirección y contacto. Todos los campos del request son obligatorios.
- **Input:** `CrearEntidadRequest` con 12 campos:
  - `numIdentificacion`, `digitoVerificacion`, `razonSocial`, `idTipoUsuario`, `codResponsabilidadTributaria`, `tipoFacturacion`
  - `codMunicipio`, `codZonaTerritorial`, `direccionDetalle`, `barrio`
  - `email`, `telefono`
- **Comportamiento:** Reutiliza dirección o contacto si ya existen; `codTipoIdentificacion` se asigna `"NIT"` por defecto; `estaActivo` inicia en `true`.
- **Output:** `EntidadDetalleDto` con objetos anidados (`tipoUsuario`, `tipoResponsabilidadTributaria`, `direccion`, `contacto`).
- **Status:** `201 Created` con header `Location: /api/v1/entidades/{id}`.
- **Errores:** `400 Bad Request` si hay campos inválidos o vacíos (`@NotBlank`), o si la entidad ya existe (`IllegalArgumentException`).

### UC-ADMIN-ENT-04: Actualizar Entidad → `PUT /api/v1/entidades/{id}` (Renovar)

Actualiza una entidad existente, su dirección y contacto. Reutiliza o crea dirección/contacto si cambian.
- **Input:** `UUID id` en el path + `CrearEntidadRequest` en el body (mismos 12 campos que en crear).
- **Comportamiento:** Preserva `codTipoIdentificacion`, `estaActivo`, `numeroContrato`, `esPoliza` y `tipoFacturacion` de la entidad existente. Actualiza el resto de campos desde el request.
- **Output:** `EntidadDetalleDto` con objetos anidados.
- **Status:** `200 OK` si la entidad existe y se actualiza.
- **Errores:** `400 Bad Request` si hay campos inválidos, `404 Not Found` si la entidad no existe (`EntityNotFoundException`).

### UC-ADMIN-ENT-05: Activar/Desactivar Entidad → `PUT /api/v1/entidades/{id}/toggle-activo`

Activa o desactiva una entidad mediante toggle del flag `estaActivo`.
- **Input:** `UUID id` en el path (sin body).
- **Comportamiento:** Hace `toggle` del flag (`true→false`, `false→true`).
- **Output:** `200 OK` sin body.
- **Errores:** `404 Not Found` si la entidad no existe (`EntityNotFoundException`).

## Admin — Procedimientos

### UC-ADMIN-PROC-01: Listar Procedimientos → `GET /api/v1/servicios-salud/procedimientos`

Retorna todos los procedimientos con sus relaciones resueltas (JPA `@ManyToOne`).
- **Output:** Cada procedimiento contiene:
  - `id`, `nombreInterno`, `codigoInterno`, `detalle`, `estaActivo`, `tieneSesiones`, `requiereConsentimiento`.
  - `servicioHabilitado`: Objeto `{ codigo, descripcion, grupoServicio: { codigo, descripcion } }`.
  - `cups`: Objeto `{ cups, descripcion, categoriaRips: { codigo, descripcion } }`.
- **Status:** `200 OK`.

### UC-ADMIN-PROC-02: Obtener Procedimiento por ID → `GET /api/v1/servicios-salud/procedimientos/{id}`

Retorna el procedimiento completo con todos los objetos anidados resueltos.
- **Output:** Misma estructura que `UC-ADMIN-PROC-01`.
- **Errores:** `404 Not Found` si no existe.

### UC-ADMIN-PROC-03: Crear Procedimiento → `POST /api/v1/servicios-salud/procedimientos`

Crea un nuevo procedimiento y sus tarifas asociadas en una sola transacción. `estaActivo` se inicializa en `true` por defecto.
- **Input:** `ProcedimientoRequest`:
  - `nombreInterno`, `codigoInterno`, `detalle`, `codServicio`, `cups`, `tieneSesiones`, `requiereConsentimiento`.
  - `tarifas`: Array de `{ entidadId, precio, nota }`.
- **Comportamiento:** Valida que `codigoInterno` y `nombreInterno` no estén duplicados. Resuelve `cups` y `codServicio` contra la BD. Crea el procedimiento y todas las tarifas en lote.
- **Output:** `Procedimiento` con objetos anidados.
- **Status:** `201 Created`.
- **Errores:** `400 Bad Request` si nombre o código duplicados, `404 Not Found` si CUPS o Servicio no existen.

### UC-ADMIN-PROC-04: Actualizar Procedimiento → `PUT /api/v1/servicios-salud/procedimientos/{id}`

Actualiza el procedimiento y sincroniza sus tarifas (reemplazo total). No modifica `estaActivo`.
- **Input:** `ProcedimientoRequest` (mismos campos que crear, sin `estaActivo`).
- **Comportamiento:** Permite modificar todos los campos excepto `estaActivo`. Elimina las tarifas previas e inserta las nuevas.
- **Errores:** `400` si nombre o código duplicados, `404` si no existe el procedimiento, CUPS o Servicio.

### UC-ADMIN-PROC-05: Activar/Desactivar Procedimiento → `PUT /api/v1/servicios-salud/procedimientos/{id}/toggle-activo`

Activa o desactiva un procedimiento mediante toggle del flag `estaActivo`.
- **Input:** `UUID id` en el path (sin body).
- **Comportamiento:** Invierte el estado actual (true→false, false→true).
- **Output:** `Procedimiento` con el nuevo estado.
- **Errores:** `404 Not Found` si no existe.

### UC-ADMIN-PROC-06: Eliminar Procedimiento → `DELETE /api/v1/servicios-salud/procedimientos/{id}`

Elimina un procedimiento por ID.
- **Status:** `204 No Content`.
- **Errores:** `404 Not Found` si no existe.

### UC-ADMIN-PROC-07: Buscar/Listar CUPS → `GET /api/v1/servicios-salud/catalogos/cups?q={query}`

Unifica listado y búsqueda inteligente de CUPS. El backend decide la estrategia según el tipo de query:
- **Si `q` es numérico** → busca por prefijo de código CUPS (`LIKE q%`).
- **Si `q` es texto** → busca por descripción (`ILIKE %q%`).
- **Si `q` está vacío o ausente** → retorna la lista completa.
- **Input:** `?q={término}` (opcional).
- **Output:** `List` de `Cups` con `{ cups, descripcion, categoriaRips: { codigo, descripcion } }`.
- **Status:** `200 OK`.

### UC-ADMIN-PROC-08: Obtener Servicios Habilitados → `GET /api/v1/servicios-salud/catalogos/servicios-habilitados`

Retorna todos los servicios habilitados con su grupo de servicio resuelto.
- **Output:** `List` de `ServicioHabilitado` con `{ codigo, descripcion, grupoServicio: { codigo, descripcion } }`.
- **Status:** `200 OK`.

### UC-ADMIN-PROC-09: Obtener Categorías RIPS → `GET /api/v1/servicios-salud/catalogos/categorias-rips`

Retorna todas las categorías RIPS.
- **Output:** `List` de `CategoriaRips` con `{ codigo, descripcion }`.
- **Status:** `200 OK`.

### UC-ADMIN-PROC-10: Obtener Grupos de Servicio → `GET /api/v1/servicios-salud/catalogos/grupos-servicio`

Retorna todos los grupos de servicio.
- **Output:** `List` de `GrupoServicio` con `{ codigo, descripcion }`.
- **Status:** `200 OK`.

### UC-ADMIN-PROC-11: Listar Tarifas por Entidad → `GET /api/v1/servicios-salud/tarifas?entidadId={uuid}`

Retorna todas las tarifas asociadas a una entidad, con el procedimiento resuelto.
- **Output:** `List` de `Tarifa` con `{ id, entidadId, precio, nota, procedimiento: {...} }`.
- **Status:** `200 OK`.

## Catálogos Compartidos (Options)

### UC-OPT-01: Departamentos con Municipios → `GET /api/v1/catalogos/departamentos`

Retorna todos los departamentos con sus municipios anidados.
- **Input:** Ninguno.
- **Output:** `List` de `{ codigo, nombre, municipios: [{ cod, nombre, codDepartamento }] }`.
- **Status:** `200 OK`.

### UC-OPT-02: Tipos de Identificación → `GET /api/v1/catalogos/tipos-identificacion`

Retorna los tipos de identificación habilitados (CC, CE, PA, TI, RC, AS).
- **Input:** Ninguno.
- **Output:** `List` de `{ codigo, descripcion }`.
- **Status:** `200 OK`.

### UC-OPT-03: Géneros → `GET /api/v1/catalogos/generos`

- **Input:** Ninguno.
- **Output:** `List` de `{ id, descripcion }`.
- **Status:** `200 OK`.

### UC-OPT-04: Estados Civil → `GET /api/v1/catalogos/estados-civil`

- **Input:** Ninguno.
- **Output:** `List` de `{ id, descripcion }`.
- **Status:** `200 OK`.

### UC-OPT-05: Ocupaciones → `GET /api/v1/catalogos/ocupaciones`

- **Input:** Ninguno.
- **Output:** `List` de `{ id, descripcion }`.
- **Status:** `200 OK`.

### UC-OPT-06: Grupos Sanguíneos → `GET /api/v1/catalogos/grupos-sanguineos`

- **Input:** Ninguno.
- **Output:** `List` de `{ id, descripcion }`.
- **Status:** `200 OK`.

### UC-OPT-07: Escolaridades → `GET /api/v1/catalogos/escolaridades`

- **Input:** Ninguno.
- **Output:** `List` de `{ id, descripcion }`.
- **Status:** `200 OK`.

### UC-OPT-08: Países → `GET /api/v1/catalogos/paises`

- **Input:** Ninguno.
- **Output:** `List` de `{ id, descripcion }`.
- **Status:** `200 OK`.

### UC-OPT-09: Tipos de Usuario → `GET /api/v1/catalogos/tipos-usuario`

- **Input:** Ninguno.
- **Output:** `List` de `{ cod, descripcion }`.
- **Status:** `200 OK`.

### UC-OPT-10: Entidades (activas) → `GET /api/v1/entidades`

Cubierto por UC-ADMIN-ENT-01.
- **Status:** `200 OK`.

### UC-OPT-11: Zonas Territoriales → `GET /api/v1/catalogos/zonas-territoriales`

- **Input:** Ninguno.
- **Output:** `List` de `{ cod, descripcion }`.
- **Status:** `200 OK`.

### UC-OPT-12: Parentescos → `GET /api/v1/catalogos/parentescos`

- **Input:** Ninguno.
- **Output:** `List` de `{ id, nombre }`.
- **Status:** `200 OK`.

### UC-OPT-13: Tipos de Recaudo → `GET /api/v1/catalogos/tipos-recaudo`

- **Input:** Ninguno.
- **Output:** `List` de `{ codigo, descripcion }`.
- **Status:** `200 OK`.

### UC-OPT-14: Coberturas de Salud → `GET /api/v1/catalogos/coberturas-salud`

- **Input:** Ninguno.
- **Output:** `List` de `{ cod, descripcion }`.
- **Status:** `200 OK`.


