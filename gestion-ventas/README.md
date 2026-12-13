<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

API de gestión de ventas construida con NestJS, TypeORM y PostgreSQL. Gestiona usuarios, agentes, registros diarios y gastos, con autenticación JWT y control de acceso por rol.

## Instalación y configuración

```bash
npm install
Copy-Item .env.example .env
```

Configura `.env` antes de iniciar el servidor:

| variable         | descripción                               | valor de ejemplo        |
| ---------------- | ----------------------------------------- | ----------------------- |
| `PORT`           | Puerto HTTP                               | `3050`                  |
| `DB_HOST`        | Host PostgreSQL                           | `localhost`             |
| `DB_PORT`        | Puerto PostgreSQL                         | `5432`                  |
| `DB_USER`        | Usuario de base de datos                  | `postgres`              |
| `DB_PASSWORD`    | Contraseña de base de datos               | —                       |
| `DB_NAME`        | Nombre de base de datos existente         | `gestion_ventas`        |
| `JWT_SECRET`     | Secreto largo y aleatorio para firmar JWT | —                       |
| `JWT_EXPIRES_IN` | Duración del token                        | `1d`                    |
| `API_PUBLIC_URL` | URL pública de la API, sin barra final    | `http://localhost:3050` |
| `CORS_ORIGIN`    | Orígenes del cliente, separados por coma  | `http://localhost:5173` |

La base de datos PostgreSQL debe existir, aunque esté vacía. Al iniciar la aplicación, TypeORM ejecuta las migraciones pendientes. `synchronize` permanece en `false`; el esquema se modifica únicamente mediante migraciones.

## Migraciones

La migración inicial crea las tablas `usuarios`, `agentes`, `registros_diarios` y `gastos`, además de sus relaciones e índices. Para ejecutarlas manualmente:

```bash
npm run migration:run
```

Para generar una migración después de un cambio de entidades:

```bash
npm run migration:generate -- src/migrations/NombreMigracion
```

La aplicación ejecuta las migraciones pendientes en el arranque (`migrationsRun: true`). No uses `synchronize` en desarrollo ni producción.

## Compilar y ejecutar

```bash
# development
npm run start

# watch mode
npm run start:dev

# production mode
npm run build
npm run start:prod
```

## Endpoints

Las respuestas de autenticación no incluyen hashes de contraseña. Las rutas sensibles usan JWT Bearer y validan el rol y la pertenencia del recurso. La documentación interactiva está disponible en `GET /docs`.

| método   | endpoint                                        | acceso                          | descripción                                                       |
| -------- | ----------------------------------------------- | ------------------------------- | ----------------------------------------------------------------- |
| `POST`   | `/auth/register`                                | público                         | Registra una cuenta AGENTE y su perfil; no permite elegir el rol. |
| `POST`   | `/auth/login`                                   | público                         | Devuelve `{ access_token, rol, nombre, id_agente }`.              |
| `POST`   | `/usuarios`                                     | público                         | Crea una cuenta AGENTE y su perfil asociado.                      |
| `GET`    | `/usuarios`                                     | Supervisor                      | Lista usuarios sin contraseña.                                    |
| `GET`    | `/usuarios/:id`                                 | Supervisor                      | Obtiene usuario sin contraseña.                                   |
| `GET`    | `/agente`                                       | Supervisor                      | Lista agentes sin contraseñas.                                    |
| `GET`    | `/registro-diario/:id`                          | Agente propietario o supervisor | Obtiene registro, gastos y `totalGastos`.                         |
| `GET`    | `/registro-diario/:id/gastos`                   | Agente propietario o supervisor | Lista gastos del registro.                                        |
| `GET`    | `/registro-diario/agente/:idAgente`             | Agente propietario o supervisor | Lista registros del agente.                                       |
| `POST`   | `/registro-diario/agente/:idAgente`             | JWT del agente o supervisor     | Crea registro para el agente.                                     |
| `PATCH`  | `/registro-diario/agente/:idAgente/:idRegistro` | JWT del agente o supervisor     | Actualiza registro propio o del agente autorizado.                |
| `GET`    | `/registro-diario/supervisor`                   | Supervisor                      | Lista registros con filtros y paginación.                         |
| `PATCH`  | `/registro-diario/supervisor/:id`               | Supervisor                      | Actualiza registro.                                               |
| `DELETE` | `/registro-diario/supervisor/:id`               | Supervisor                      | Elimina registro.                                                 |
| `POST`   | `/gastos`                                       | Agente propietario o supervisor | Crea gasto en registro autorizado.                                |
| `GET`    | `/gastos/:id`                                   | Agente propietario o supervisor | Obtiene gasto propio o autorizado.                                |
| `PATCH`  | `/gastos/:id`                                   | Agente propietario o supervisor | Actualiza gasto propio o autorizado.                              |
| `DELETE` | `/gastos/:id`                                   | Agente propietario o supervisor | Elimina gasto propio o autorizado.                                |
| `POST`   | `/supervisor/agentes`                           | Supervisor                      | Crea agente.                                                      |
| `GET`    | `/supervisor/agentes`                           | Supervisor                      | Lista agentes.                                                    |
| `DELETE` | `/supervisor/agentes/:id`                       | Supervisor                      | Elimina agente.                                                   |

En rutas `/registro-diario/agente/:idAgente`, el ID debe coincidir con el agente asociado al token, excepto para supervisores. Las operaciones sobre gastos también verifican la propiedad a través del registro diario. Los parámetros de `GET /registro-diario/supervisor` se detallan en la [tabla de query params](#listado-de-registros-diarios-del-supervisor).

Los errores siguen el formato `{ statusCode, timestamp, path, message }`. El filtro global normaliza excepciones HTTP; los errores inesperados se registran con stack trace y responden como `500` sin filtrar detalles internos.

Cada solicitud pasa por un middleware que registra método, ruta, estado y duración, sin guardar cabeceras `Authorization`, cuerpos ni contraseñas. Un interceptor global mide el tiempo de las respuestas exitosas. Ninguno de los dos reemplaza las reglas de negocio ni oculta excepciones.

La cuenta supervisora inicial debe provisionarse por un administrador de la base de datos; el registro público crea exclusivamente cuentas `AGENTE` para evitar elevación de privilegios. Después de crear un usuario con `/auth/register`, se puede asignar el rol de forma controlada con `UPDATE usuarios SET rol = 'SUPERVISOR' WHERE email = 'admin@empresa.com';`.

## Pruebas

```bash
# unitarias Jest
npm test

# e2e tests
npm run test:e2e

# test coverage
npm run test:cov
```

Las pruebas unitarias (`npm test`) no usan PostgreSQL ni red. Cubren la creación autorizada de un gasto, el rechazo de un gasto inexistente, la prohibición de operar sobre gastos o registros de otro agente, el cálculo de `totalGastos` y la delegación del controlador de gastos hacia el servicio.

Las pruebas HTTP de `test/api.e2e-spec.ts` cubren validación de DTO, login, token ausente, autorización por rol y creación de gasto. Para que puedan ejecutarse sin credenciales ni una base local, usan servicios simulados y tokens de prueba; comprueban routing, pipes globales, guards y contrato HTTP, pero no sustituyen una prueba de integración con PostgreSQL ni verifican el hashing/JWT de `AuthService` real.

En cada push a `main` y en cada pull request, GitHub Actions ejecuta [`.github/workflows/ci.yml`](../.github/workflows/ci.yml): instala las dependencias con `npm ci`, compila la API y corre `npm test` y `npm run test:e2e`. El resultado queda en la pestaña Actions del repositorio. Esas pruebas no necesitan PostgreSQL.

Los resultados verificados se incluyen dentro de la copia completada de la guía en [`evidence/Guia_Etapa3_Completada_con_Evidencias.docx`](evidence/Guia_Etapa3_Completada_con_Evidencias.docx) y se resumen también en [`evidence/Etapa3_Resultados.txt`](evidence/Etapa3_Resultados.txt).

## Entornos

CORS solo acepta los orígenes de `CORS_ORIGIN`. Swagger publica el servidor local y, si `API_PUBLIC_URL` es distinta, también el de producción.

| entorno    | API                       | Swagger                      | Cliente web                                                        |
| ---------- | ------------------------- | ---------------------------- | ------------------------------------------------------------------ |
| Local      | `http://localhost:3050`   | `http://localhost:3050/docs` | `http://localhost:8080` (Compose) o `http://localhost:5173` (Vite) |
| Producción | valor de `API_PUBLIC_URL` | `{API_PUBLIC_URL}/docs`      | origen público dentro de `CORS_ORIGIN`                             |

`CORS_ORIGIN` admite una lista separada por comas de orígenes completos (esquema, host y puerto, sin rutas), por ejemplo `http://localhost:8080,https://ventas.ejemplo.com`. La API compara esos orígenes con el encabezado `Origin` del navegador. No se habilitan credenciales de cookies; el cliente envía el JWT como Bearer. `API_PUBLIC_URL` define el servidor de producción que aparece en Swagger. El servidor local se deriva de `PORT`.

Swagger en `/docs` documenta las rutas que consume el cliente: `POST /auth/login`, `GET /registro-diario/agente/{idAgente}` para agentes o `GET /registro-diario/supervisor` para supervisores, `GET /registro-diario/{id}` y `POST /gastos`. También expone las demás operaciones de la API, sus parámetros, esquemas y errores de autorización.

Ejemplo de producción, cuando la API y el cliente ya estén publicados:

```text
API_PUBLIC_URL=https://api.ejemplo.com
CORS_ORIGIN=https://ventas.ejemplo.com
```

En local con Vite, `CORS_ORIGIN` debe incluir `http://localhost:5173`; con Compose, usa `http://localhost:8080`. Se pueden permitir ambos junto con producción, por ejemplo `CORS_ORIGIN=http://localhost:5173,http://localhost:8080,https://ventas.ejemplo.com`.

El cliente vive en [`../cliente`](../cliente). Desde esa carpeta, copia `.env.example` a `.env` y arranca con `npm install` y `npm run dev`. `VITE_API_URL` apunta a la API local o al valor de `API_PUBLIC_URL` en producción.

## Inicio único con Docker Compose

Desde la raíz del repositorio, ejecuta:

```bash
docker compose -f gestion-ventas/compose.yaml up --build
```

Este comando levanta PostgreSQL, espera a que acepte conexiones, inicia la API y sirve el cliente. La API ejecuta las migraciones pendientes al arrancar. URLs locales:

| servicio | URL                          |
| -------- | ---------------------------- |
| Cliente  | `http://localhost:8080`      |
| API      | `http://localhost:3050`      |
| Swagger  | `http://localhost:3050/docs` |

Para detener los servicios usa `Ctrl+C`; para detenerlos en segundo plano ejecuta `docker compose -f gestion-ventas/compose.yaml down`. Los datos de PostgreSQL se conservan en el volumen `postgres_data`; para reiniciar el entorno con datos vacíos, elimina ese volumen con `docker compose -f gestion-ventas/compose.yaml down -v`.

Compose toma las variables del entorno o de un archivo `.env` en la raíz del repositorio. Por defecto utiliza credenciales y un secreto **solo para desarrollo local**. Antes de desplegar, configura como mínimo `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `CORS_ORIGIN` y `API_PUBLIC_URL` con valores apropiados al entorno. `VITE_API_URL` se incorpora al compilar el cliente, así que debe apuntar a la API alcanzable desde el navegador; en producción establece esa variable antes de construir la imagen del cliente. `PORT` dentro del contenedor de API es `3050`; el puerto publicado local es `3050` y el cliente `8080`.

Los Dockerfiles usan el directorio raíz del repositorio como contexto. Si solo se entrega una copia de `gestion-ventas` sin el directorio hermano `cliente`, Compose no podrá construir el cliente; distribuye el repositorio completo.

La guía docente de [integración de la semana 13](https://epanchanaf.github.io/nestjs-course/semana-13/proyecto-integrador) y [contrato de la semana 14](https://epanchanaf.github.io/nestjs-course/semana-14/proyecto-integrador) se usó como referencia complementaria.

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Observability

In production applications, observability is essential for understanding how your system behaves, detecting issues early, and maintaining reliable performance.

[NestJS Observe](https://observe.nestjs.com) automatically instruments your NestJS application, giving you deep visibility into your system with minimal setup:

- **Distributed tracing:** Follow requests across services and understand how they flow through your system.
- **Waterfall analysis:** Visualize request execution and identify slow operations, bottlenecks, and unexpected delays.
- **Performance analysis:** Analyze application performance in real time and quickly pinpoint areas that need optimization.
- **Metrics:** Track key application and infrastructure metrics to understand system health and performance trends.
- **Logging:** Centralize and correlate logs with traces and other telemetry to make debugging easier.
- **Error tracking:** Detect errors quickly and investigate their root causes with the surrounding context.
- **SLA monitoring:** Track service-level objectives and identify when your application is approaching or exceeding defined thresholds.
- **Alarms and alerts:** Set up alerts for critical errors, performance degradation, SLA violations, and other anomalies so your team can react quickly.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Auto-instrument your application with [NestJS Observer](https://observer.nestjs.com). Distributed tracing, metrics, and logging made easy. Error tracking and performance monitoring for your NestJS applications.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## Modelo Relacional de Base de Datos (TypeORM + PostgreSQL)

### Entidades y Relaciones

- **`Usuario`** (`usuarios`): Identidad del sistema (`id_usuario`, `email` unique, `nombre`, `password` con `select: false`, `rol` enum `AGENTE` | `SUPERVISOR`, `createdAt`).
  - Relación 1:1 con `Agente`.
- **`Agente`** (`agentes`): Perfil del vendedor (`id_agente`, `apellido`, `telefono`).
  - `@OneToOne(() => Usuario, { onDelete: 'CASCADE' })`: Llave foránea `id_usuario`.
  - `@OneToMany(() => RegistroDiario, r => r.agente)`: Relación inversa (`registros`).
- **`RegistroDiario`** (`registros_diarios`): Cierre o balance de ventas de una jornada (`id_registroDiario`, `fecha` tipo `date`, `totalVentas` decimal(12,2), `descripcionVentas`, `observacion`).
  - `@ManyToOne(() => Agente, a => a.registros, { onDelete: 'RESTRICT', nullable: false })`: Llave foránea `id_agente`.
  - `@OneToMany(() => Gasto, g => g.registroDiario)`: Relación inversa (`gastos`).
- **`Gasto`** (`gastos`): Detalle individual de egresos de la jornada (`id_gasto`, `concepto`, `monto` decimal(12,2), `categoria`).
  - `@ManyToOne(() => RegistroDiario, r => r.gastos, { onDelete: 'CASCADE', nullable: false })`: Llave foránea `id_registroDiario`.

---

### Reglas de Borrado (`onDelete`)

1. **`Usuario` ➔ `Agente` (`onDelete: 'CASCADE'`):**
   - Si se elimina un usuario del sistema, el registro dependiente en la tabla de agentes se elimina automáticamente en cascada para evitar perfiles huérfanos sin cuenta de acceso.
2. **`Agente` ➔ `RegistroDiario` (`onDelete: 'RESTRICT'`):**
   - Un agente no puede ser eliminado si posee registros diarios de ventas vinculados. Esto protege la integridad referencial, el histórico financiero y la trazabilidad de operaciones contables de la empresa.
3. **`RegistroDiario` ➔ `Gasto` (`onDelete: 'CASCADE'`):**
   - Los gastos pertenecen intrínsecamente a la jornada del registro diario en que se generaron. Si un registro diario se da de baja, todos los ítems de gasto asociados se eliminan en cascada.

### Listado de registros diarios del supervisor

`GET /registro-diario/supervisor` acepta estos parámetros de consulta. Devuelve los registros en `data` y la información de paginación en `meta`.

| nombre       | tipo                     | default | ejemplo       |
| ------------ | ------------------------ | ------- | ------------- |
| `page`       | entero (>= 1)            | `1`     | `2`           |
| `limit`      | entero (1-100)           | `10`    | `25`          |
| `sortBy`     | `fecha` o `totalVentas`  | `fecha` | `totalVentas` |
| `order`      | `ASC` o `DESC`           | `DESC`  | `ASC`         |
| `search`     | texto                    | —       | `reunión`     |
| `fechaDesde` | fecha ISO (`YYYY-MM-DD`) | —       | `2026-01-01`  |
| `fechaHasta` | fecha ISO (`YYYY-MM-DD`) | —       | `2026-01-31`  |
| `id_agente`  | entero positivo          | —       | `4`           |

Ejemplo: `GET /registro-diario/supervisor?page=1&limit=10&sortBy=fecha&order=DESC&search=reunion&fechaDesde=2026-01-01&id_agente=4`.

### Autenticación y autorización

Las operaciones de `/registro-diario` y `/gastos` requieren `Authorization: Bearer <access_token>`. El rol y la pertenencia del recurso se validan en cada ruta, incluidas las consultas. En rutas `/registro-diario/agente/:idAgente`, el ID debe corresponder al agente vinculado al token; un supervisor puede operar sobre cualquier agente.

`requests.http` contiene los requests para comprobar el control de acceso de `POST /gastos`. Con el servidor y la base de datos activos, configura `email`, `password` y `registroDiarioId` al inicio del archivo con un agente y un registro existentes. Resultado esperado:

| caso                                       | resultado          |
| ------------------------------------------ | ------------------ |
| POST sin token                             | `401 Unauthorized` |
| POST con token válido y registro existente | `201 Created`      |
| POST con token inválido                    | `401 Unauthorized` |

---

### Justificación: Por qué `totalGastos` se calcula y no se persiste

1. **Principio de Fuente Única de la Verdad (Single Source of Truth):**
   - Almacenar una columna `totalGastos` en `registros_diarios` al mismo tiempo que se almacenan filas individuales en la entidad `gastos` genera redundancia de datos y desnormalización innecesaria.
2. **Prevención de anomalías de actualización y desincronización:**
   - Si un gasto es modificado, cancelado o añadido, un campo `totalGastos` estático requeriría actualización manual y sincronización transaccional continua, con alto riesgo de incurrir en discrepancias contables.
3. **Cálculo dinámico / Agregación precisa:**
   - El total de gastos de una jornada debe obtenerse dinámicamente mediante agregación (`SUM(gasto.monto)`), ya sea a través de un QueryBuilder, una vista, o al consultar la relación `gastos`. Esto garantiza que los informes y balances reflejen siempre el estado real y exacto de los egresos sin posibilidad de inconsistencias.

---

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
