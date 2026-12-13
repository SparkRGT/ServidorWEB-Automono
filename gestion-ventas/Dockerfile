FROM node:24-alpine AS build
WORKDIR /app

COPY gestion-ventas/package.json gestion-ventas/package-lock.json ./
RUN npm ci

COPY gestion-ventas/ ./
RUN npm run build
RUN npm prune --omit=dev

FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/package.json ./package.json

USER node
EXPOSE 3050
CMD ["node", "dist/main.js"]
