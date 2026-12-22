# Contexto de build: carpeta backend/ (ver docker-compose.yml)
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app

COPY shared ./shared

COPY services/api-gateway/package.json ./services/api-gateway/
WORKDIR /app/services/api-gateway
RUN npm install --omit=dev --install-links --no-audit --no-fund

COPY services/api-gateway/src ./src

USER node
EXPOSE 8080
CMD ["node", "src/server.js"]
