# CHANGELOG - API (Gestión de Ventas)

## Integración con el cliente web

- `POST /auth/login` ahora devuelve `access_token`, `rol`, `nombre` e `id_agente` para que el cliente conserve la sesión sin decodificar el JWT.
- CORS se configura con `CORS_ORIGIN`. Swagger declara el servidor local y, si difiere, el de `API_PUBLIC_URL`.



## [Versión 3.2.0] - Evidencias E2E y contrato de seguridad

- Se añadieron pruebas HTTP E2E para validación de entrada, login, ausencia de token, autorización por rol y creación de gastos.
- Las pruebas E2E son aisladas y usan servicios/tokens de prueba para no requerir PostgreSQL; el README declara el alcance de estos mocks.
- Se documentaron respuestas `401` y `403` en operaciones protegidas mediante el decorador `ApiAuthErrors`.
- Se preparó el informe Word de la etapa y el registro de resultados en `evidence/`.

## [Versión 3.1.0] - Componentes transversales y pruebas unitarias

- Se añadió un middleware HTTP que registra método, ruta, estado y duración, sin cabeceras de autorización ni cuerpos.
- Se añadió un interceptor global que mide el tiempo de las respuestas exitosas sin ocultar errores.
- Se ampliaron las pruebas Jest de gastos y registros diarios: alta autorizada, recurso inexistente, acceso ajeno, cálculo de `totalGastos` y delegación del controlador.
- Esta versión aportó cobertura de servicios Jest y componentes transversales; los pendientes de entrega de esa etapa se completan en la versión 3.2.0.

## [Versión 3.0.0] - Autorización, OpenAPI y pruebas automatizadas

- Se añadió validación efectiva de roles AGENTE/SUPERVISOR en las operaciones sensibles.
- Se restringió la consulta de usuarios y agentes a supervisores; los agentes solo consultan o modifican sus registros y gastos propios. Los supervisores pueden operar sobre todos los agentes.
- Se añadió el filtro global `{ statusCode, timestamp, path, message }`; los errores inesperados se registran con stack trace y se exponen al cliente como error interno genérico.
- Se publicó Swagger UI en `/docs` con autenticación Bearer, DTOs, filtros y ejemplos.
- Se cambió el conjunto de pruebas unitarias a Jest y se añadieron pruebas de autorización para crear, actualizar y eliminar gastos, además de un caso de registro inexistente.
- El usuario supervisor inicial debe provisionarse de forma administrativa; los registros públicos nunca pueden elegir un rol.

## [Versión 2.0.0] - Modelo Relacional y Persistencia TypeORM

### ⚠️ Cambios Importantes en el Contrato de Entrada (Breaking Changes)

#### 1. Eliminación de `totalGastos` y `descripcionGastos` en los DTOs de Entrada

- **Endpoints Afectados:**
  - `POST /registro-diario/agente/:idAgente`
  - `PATCH /registro-diario/agente/:idAgente/:idRegistro`
  - `PATCH /registro-diario/supervisor/:id`
- **Descripción:**
  - Los campos `totalGastos` y `descripcionGastos` han sido retirados de `CreateRegistroDiarioDto` y `UpdateRegistroDiarioDto`.
  - Con la directiva global `ValidationPipe` (`forbidNonWhitelisted: true`), enviar estos campos en el cuerpo de la petición (`payload`) provocará un error `400 Bad Request` ("property totalGastos should not exist").
- **Motivo Arquitectónico:**
  - La persistencia de gastos fue normalizada y migrada a una entidad independiente `Gasto` (tabla `gastos`), vinculada a `RegistroDiario` mediante una relación 1 a N (`@OneToMany`).
  - El total de gastos (`totalGastos`) ahora se calcula dinámicamente como la suma agregada de los montos de cada gasto asociado a la jornada (`SUM(gasto.monto)`).

#### 2. Extracción de `id_agente` desde Parámetros de Ruta

- **Endpoint Afectado:** `POST /registro-diario/agente/:idAgente`
- **Descripción:**
  - Se eliminó el campo `id_agente` del cuerpo JSON en `CreateRegistroDiarioDto`.
  - La asignación del agente responsable se obtiene obligatoria y exclusivamente del parámetro de ruta `:idAgente`, previniendo discrepancias entre la URL y el body.

---

### 🛠️ Correcciones de Bugs e Inconsistencias (Bug Fixes)

#### 1. Corrección en `PATCH /registro-diario/supervisor/:id`

- **Antes:** Utilizaba erróneamente `CreateRegistroDiarioDto` y exigía de forma forzada un `id_agente` en el body (`if (dto.id_agente == null) throw new BadRequestException(...)`).
- **Ahora:** Utiliza adecuadamente `UpdateRegistroDiarioDto`, permitiendo actualizaciones parciales (PATCH estándar) y eliminando la validación errónea de `dto.id_agente`.

#### 2. Fortalecimiento de Validaciones en `CreateAgenteDto`

- **Endpoint Afectado:** `POST /supervisor/agentes`
- **Cambios:**
  - Se añadió `@IsEmail()` al campo `email` para garantizar formato de correo válido.
  - Se añadió `@MinLength(8)` al campo `password` para requerir una contraseña de al menos 8 caracteres.

#### 3. Respuestas de Recurso No Encontrado (`404 Not Found`)

- Todos los métodos de búsqueda y actualización de `UsuarioService`, `AgenteService` y `RegistroDiarioService` ahora arrojan formalmente `NotFoundException` (HTTP 404) si el ID solicitado no existe en base de datos.

---

### 🛡️ Compatibilidad del Contrato de Salida (Response Contract)

- **`totalGastos` se mantiene en el Response:** A pesar de ya no almacenarse en la tabla ni recibirse en el body, todas las respuestas JSON de `RegistroDiario` continúan retornando la propiedad `totalGastos: number`, calculada en tiempo de consulta como la sumatoria de sus gastos asociados (o `0` si no registra egresos).
