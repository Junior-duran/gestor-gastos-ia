# ==============================================================================
# Dockerfile - Backend (Node.js 20 + Express + Prisma ORM)
# ==============================================================================
FROM node:20-alpine AS base

# OpenSSL es requerido por el motor de consultas de Prisma en Alpine Linux
RUN apk add --no-cache openssl

WORKDIR /app

# Instalar dependencias aprovechando la caché de capas de Docker
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# Copiar esquema de Prisma y generar el cliente
COPY prisma ./prisma/
RUN npx prisma generate

# Copiar código fuente de la aplicación
COPY src ./src/

ENV NODE_ENV=production
ENV BACKEND_PORT=4000

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:4000/api/health || exit 1

# Aplica migraciones (o sincroniza el esquema), ejecuta el seed idempotente de categorías y levanta la API
CMD ["sh", "-c", "if [ -d prisma/migrations ]; then npx prisma migrate deploy; else npx prisma db push --skip-generate; fi && npm run prisma:seed && node src/server.js"]
