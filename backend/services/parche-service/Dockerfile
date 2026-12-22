# Contexto de build: carpeta backend/ (ver docker-compose.yml)
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app

COPY shared ./shared

COPY services/parche-service/package.json ./services/parche-service/
WORKDIR /app/services/parche-service
RUN npm install --omit=dev --install-links --no-audit --no-fund

COPY services/parche-service/src ./src

USER node
EXPOSE 3003
CMD ["node", "src/server.js"]
