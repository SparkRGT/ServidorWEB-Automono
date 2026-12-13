# Practicas-ServidorWEB

API NestJS de gestión de ventas y cliente web en React, Vite y TypeScript.

## Inicio local

Desde la raíz del repositorio, ejecuta el único procedimiento de inicio:

```bash
docker compose -f gestion-ventas/compose.yaml up --build
```

Compose inicia PostgreSQL, ejecuta la API y sirve el cliente. La API aplica las migraciones pendientes en el arranque.

| servicio | URL |
| --- | --- |
| Cliente | http://localhost:8080 |
| API | http://localhost:3050 |
| Swagger | http://localhost:3050/docs |

La configuración de CORS, las variables de entorno, los contenedores y el despliegue están descritos en [gestion-ventas/README.md](gestion-ventas/README.md).

GitHub Actions compila la API y ejecuta sus pruebas en cada push a `main` y en cada pull request. El flujo está en [`.github/workflows/ci.yml`](.github/workflows/ci.yml).
