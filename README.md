# Practicas-ServidorWEB

API NestJS de gestión de ventas y cliente web en React, Vite y TypeScript.

## URLs

| entorno    | API                       | Swagger                      | Cliente                 |
| ---------- | ------------------------- | ---------------------------- | ----------------------- |
| Local      | http://localhost:3050     | http://localhost:3050/docs   | http://localhost:5173   |
| Producción | valor de `API_PUBLIC_URL` | `{API_PUBLIC_URL}/docs`      | origen de `CORS_ORIGIN` |

## Ejecutar en local

```bash
cd gestion-ventas
npm install
# crea .env a partir de .env.example y completa la base de datos
npm run start:dev
```

```bash
cd cliente
npm install
# crea .env a partir de .env.example
npm run dev
```

La configuración de CORS, Swagger y variables está descrita en [gestion-ventas/README.md](gestion-ventas/README.md).
