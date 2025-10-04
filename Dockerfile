# ---- Builder ----
FROM node:20-alpine AS builder
ENV NODE_ENV=production

# Install dependencies needed for build
RUN apk add --no-cache libc6-compat openssl

# Set working directory
WORKDIR /app

# Ensure public dir exists even if repo omits it (Next.js build expects it)
RUN mkdir -p public

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install all dependencies (including devDependencies for build)
RUN npm ci --include=dev

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build Next.js application
RUN npm run build

# ---- Runner ----
FROM node:20-alpine AS runner
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

# Tambah klien Postgres & alat healthcheck
RUN apk add --no-cache postgresql-client curl wget openssl

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.mjs ./next.config.mjs
COPY --from=builder /app/prisma ./prisma
COPY scripts/entrypoint.sh ./scripts/entrypoint.sh
RUN chmod +x ./scripts/entrypoint.sh

CMD ["sh", "./scripts/entrypoint.sh"]
