# Compila y sirve el panel de React con Vite Preview.
FROM node:22-bookworm-slim AS frontend
WORKDIR /home/node
USER node
COPY --chown=node:node tutor-panel/package*.json ./
RUN CYPRESS_INSTALL_BINARY=0 npm ci
COPY --chown=node:node tutor-panel/ ./
RUN npm run build
EXPOSE 5173
CMD ["./node_modules/.bin/vite", "preview", "--host", "0.0.0.0", "--port", "5173", "--strictPort"]

# Compila la API de Express.
FROM node:22-bookworm-slim AS backend
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci
COPY backend/ ./
RUN npm run build

# Copia las migraciones que aplica Compose antes de iniciar Express.
COPY database/migrations/ /app/database/migrations/

# Inicia Express en modo producción con un usuario sin privilegios.
ENV NODE_ENV=production
USER node
EXPOSE 3000
CMD ["node", "dist/src/index.js"]
