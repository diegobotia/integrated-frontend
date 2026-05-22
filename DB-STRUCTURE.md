# Pertenece al schema core:
## Table `admisiones`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `id_paciente` | `uuid` |  |
| `id_entidad` | `uuid` |  Nullable |
| `fecha_admision` | `date` |  |
| `autorizacion` | `uuid` |  Nullable |
| `tiene_consentimiento` | `bool` |  |
| `admitido_por` | `uuid` |  Nullable |
| `id_contacto_paciente` | `uuid` |  Nullable |

## Table `autorizaciones`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `num_autorizacion` | `varchar` |  |
| `servicio_autorizado` | `uuid` |  |
| `cantidad_autorizada` | `int2` |  |
| `cantidad_utilizada` | `int2` |  |
| `id_entidad` | `uuid` |  |

## Table `contacto`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `email` | `varchar` |  Nullable Unique |
| `telefono` | `varchar` |  Nullable Unique |

## Table `contactos_paciente`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `id_paciente` | `uuid` |  |
| `id_parentesco` | `uuid` |  |
| `nombre` | `varchar` |  |
| `telefono` | `varchar` |  |

## Table `departamento`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `codigo` | `varchar` | Primary |
| `nombre` | `varchar` |  Nullable |

## Table `direccion`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `cod_municipio` | `varchar` |  |
| `cod_zona_territorial` | `varchar` |  |
| `detalle` | `varchar` |  |
| `barrio` | `varchar` |  |

## Table `entidades`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `num_identificacion` | `varchar` |  Nullable Unique |
| `digito_verificacion` | `varchar` |  Nullable |
| `razon_social` | `varchar` |  |
| `id_direccion` | `uuid` |  Nullable |
| `id_contacto` | `uuid` |  Nullable |
| `id_tipo_usuario` | `varchar` |  Nullable |
| `cod_tipo_identificacion` | `varchar` |  |
| `cod_responsabilidad_tributaria` | `varchar` |  Nullable |
| `esta_activo` | `bool` |  |

## Table `escolaridades`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `descripcion` | `varchar` |  |

## Table `estados_civil`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `descripcion` | `varchar` |  |

## Table `generos`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `descripcion` | `varchar` |  |

## Table `grupos_sanguineos`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `descripcion` | `varchar` |  |

## Table `municipio`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `cod` | `varchar` | Primary |
| `nombre` | `varchar` |  Nullable |
| `cod_departamento` | `varchar` |  Nullable |

## Table `ocupaciones`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `descripcion` | `varchar` |  |

## Table `pacientes`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `nombres` | `varchar` |  |
| `num_identificacion` | `varchar` |  |
| `cod_tipo_identificacion` | `varchar` |  |
| `fecha_nacimiento` | `date` |  |
| `id_genero` | `uuid` |  |
| `id_estado_civil` | `uuid` |  |
| `id_ocupacion` | `uuid` |  |
| `id_direccion` | `uuid` |  |
| `id_contacto` | `uuid` |  |
| `id_grupo_sanguineo` | `uuid` |  |
| `id_escolaridad` | `uuid` |  |
| `estrato` | `int2` |  |
| `id_pais_origen` | `int8` |  |
| `apellidos` | `varchar` |  |

## Table `paises`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `int8` | Primary Identity |
| `descripcion` | `varchar` |  Nullable |

## Table `parentescos`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `codigo` | `varchar` |  Unique |
| `nombre` | `varchar` |  Unique |

## Table `profiles`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `role_id` | `uuid` |  |
| `created_at` | `timestamp` |  Nullable |
| `name` | `varchar` |  Nullable |
| `password_change_required` | `bool` |  Nullable |
| `email` | `varchar` |  Nullable |
| `esta_activo` | `bool` |  |

## Table `roles`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `nombre` | `varchar` |  Unique |
| `descripcion` | `varchar` |  Nullable |

## Table `sede`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `int2` | Primary Identity |
| `nombre` | `varchar` |  |
| `direccion` | `uuid` |  |
| `matricula_mercantil` | `varchar` |  |

## Table `tipo_identificacion`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `codigo` | `varchar` | Primary |
| `descripcion` | `varchar` |  Nullable |
| `cod_rips` | `varchar` |  Nullable |

## Table `tipo_usuario`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `cod` | `varchar` | Primary |
| `descripcion` | `varchar` |  Nullable |

## Table `zonas_territoriales`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `cod` | `varchar` | Primary |
| `descripcion` | `varchar` |  Nullable |



# Pertenece al schema facturacion:
## Table `adquirentes`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `num_identificacion` | `varchar` |  |
| `digito_verificacion` | `varchar` |  Nullable |
| `nombre` | `varchar` |  |
| `cod_tipo_persona` | `varchar` |  |
| `id_direccion` | `uuid` |  Unique |
| `cod_responsabilidad_tributaria` | `varchar` |  |
| `contacto` | `uuid` |  Nullable Unique |
| `id` | `uuid` | Primary |
| `cod_tipo_identificacion` | `varchar` |  |

## Table `conceptos_recaudo`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `cod_tipo_recaudo` | `varchar` |  |
| `valor` | `float8` |  Nullable |

## Table `cuentas_medicas`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `id_paciente` | `uuid` |  |
| `id_entidad` | `uuid` |  |
| `id_autorizacion` | `uuid` |  Nullable Unique |
| `fecha_apertura` | `date` |  |
| `abierta_por` | `uuid` |  |
| `estado` | `estado_cuenta_medica` |  |
| `id_recaudo` | `uuid` |  Unique |
| `id_sede` | `int2` |  |

## Table `datos_generales`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `num_factura` | `int8` | Primary |
| `fecha_emision` | `date` |  |
| `hora_emision` | `time` |  |
| `fecha_vencimiento` | `date` |  |
| `cod_tipo_factura` | `varchar` |  |
| `cod_tipo_operacion` | `varchar` |  |
| `nota` | `varchar` |  Nullable |
| `metodo_pago` | `bpchar` |  |
| `medio_pago` | `varchar` |  |
| `numero_pago` | `varchar` |  |
| `fecha_inicio_factura` | `date` |  Nullable |
| `fecha_fin_factura` | `date` |  Nullable |
| `num_resolucion` | `int8` |  |

## Table `facturas`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `cufe` | `varchar` | Primary |
| `qr_code` | `int8` |  Unique |
| `id_totales` | `uuid` |  Nullable Unique |
| `id_referencia_nota` | `uuid` |  Nullable Unique |
| `id_paciente` | `uuid` |  Nullable |
| `cod_cobertura` | `varchar` |  Nullable |
| `numero_contrato` | `varchar` |  Nullable |
| `numero_poliza` | `varchar` |  Nullable |
| `valor_total` | `numeric` |  Nullable |
| `fecha_recibo` | `date` |  Nullable |
| `id_adquirente` | `uuid` |  |
| `num_factura` | `int8` |  |
| `id_cuenta_medica` | `uuid` |  |
| `id_sede_emisora` | `int2` |  Nullable |

## Table `item_cuenta_medica`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `id_cuenta_medica` | `uuid` |  Nullable |
| `id_admision` | `uuid` |  Nullable |
| `cantidad` | `int8` |  |
| `valor_unitario` | `numeric` |  |
| `id_procedimiento` | `uuid` |  Nullable |

## Table `lineas_factura`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `codigo_factura` | `varchar` | Primary |
| `codigo` | `varchar` | Primary |
| `descripcion` | `varchar` |  |
| `cantidad` | `numeric` |  |
| `precio_unitario` | `numeric` |  |
| `subtotal` | `numeric` |  |
| `numero_identificacion_mandante` | `varchar` |  Nullable |
| `dv_identificacion_mandante` | `varchar` |  Nullable |
| `cod_tipo_identificacion_mandante` | `varchar` |  Nullable |

## Table `referencias_nota`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `cude` | `uuid` | Primary |
| `id` | `varchar` |  |
| `tipo_nota` | `varchar` |  |
| `fecha_emision` | `date` |  |

## Table `resoluciones_rangos_numeracion`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `num_resolucion` | `int8` | Primary Identity |
| `prefijo` | `varchar` |  |
| `fecha_desde` | `date` |  |
| `fecha_hasta` | `date` |  |
| `rango_desde` | `int8` |  |
| `rango_hasta` | `int8` |  |
| `activo` | `bool` |  |

## Table `tipo_coberturas`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `codigo` | `varchar` | Primary |
| `descripcion` | `varchar` |  |

## Table `tipo_factura`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `codigo` | `varchar` | Primary |
| `descripcion` | `varchar` |  |

## Table `tipo_operacion`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `codigo` | `varchar` | Primary |
| `descripcion` | `varchar` |  |

## Table `tipo_persona`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `codigo` | `varchar` | Primary |
| `descripcion` | `varchar` |  Nullable |

## Table `tipo_recaudo`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `codigo` | `varchar` | Primary |
| `descripcion` | `varchar` |  |

## Table `tipo_responsabilidad_tributaria`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `codigo` | `varchar` | Primary |
| `descripcion` | `varchar` |  |

## Table `totales`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `total_sin_impuestos` | `numeric` |  |
| `total_base_imponible` | `numeric` |  |
| `total_con_impuestos` | `numeric` |  |
| `total_prepagos` | `numeric` |  |
| `total_a_pagar` | `numeric` |  |




# Pertenece al schema servicios_salud:

## Table `categorias_rips`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `codigo` | `varchar` | Primary |
| `descripcion` | `varchar` |  |

## Table `cups`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `descripcion` | `varchar` |  Unique |
| `categoria_rips` | `varchar` |  |
| `cups` | `varchar` | Primary |

## Table `grupos_servicios`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `codigo` | `int2` | Primary |
| `descripcion` | `varchar` |  |

## Table `procedimientos`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `nombre_interno` | `varchar` |  Unique |
| `codigo_interno` | `varchar` |  Unique |
| `detalle` | `varchar` |  Nullable |
| `cod_servicio` | `varchar` |  |
| `cups` | `varchar` |  |
| `tiene_sesiones` | `bool` |  |
| `esta_activo` | `bool` |  |

## Table `servicios_habilitados`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `codigo` | `varchar` | Primary |
| `descripcion` | `varchar` |  Nullable |
| `cod_grupo_servicio` | `int2` |  |

## Table `tarifas`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `entidad` | `uuid` |  |
| `precio` | `numeric` |  |
| `id_servicio` | `uuid` |  |
| `nota` | `varchar` |  Nullable |

