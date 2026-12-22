# Contexto de build: carpeta backend/ (ver docker-compose.yml)
# La misma imagen sirve para dos procesos: la API (src/server.js) y el Worker (src/worker.js).
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app

COPY shared ./shared

COPY services/media-service/package.json ./services/media-service/
WORKDIR /app/services/media-service
RUN npm install --omit=dev --install-links --no-audit --no-fund

COPY services/media-service/src ./src

# Carpeta de archivos (volumen compartido entre API y Worker) con dueño "node"
RUN mkdir -p /data/uploads/raw /data/uploads/processed && chown -R node:node /data/uploads

USER node
EXPOSE 3004
CMD ["node", "src/server.js"]
