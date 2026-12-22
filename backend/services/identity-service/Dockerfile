# Contexto de build: carpeta backend/ (ver docker-compose.yml)
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app

# 1) Kernel compartido (dependencia local "file:../../shared")
COPY shared ./shared

# 2) Dependencias del servicio en su propia capa (se cachea si package.json no cambia)
COPY services/identity-service/package.json ./services/identity-service/
WORKDIR /app/services/identity-service
RUN npm install --omit=dev --install-links --no-audit --no-fund

# 3) Código fuente
COPY services/identity-service/src ./src

USER node
EXPOSE 3001
CMD ["node", "src/server.js"]
