# Contexto de build: carpeta backend/ (ver docker-compose.yml)
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app

COPY shared ./shared

COPY services/news-service/package.json ./services/news-service/
WORKDIR /app/services/news-service
RUN npm install --omit=dev --install-links --no-audit --no-fund

COPY services/news-service/src ./src

USER node
EXPOSE 3002
CMD ["node", "src/server.js"]
