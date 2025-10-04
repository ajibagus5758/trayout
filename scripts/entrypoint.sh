#!/bin/sh
set -e

echo "▶️ Tryout Pro starting (NODE_ENV=${NODE_ENV})"

# Pastikan DATABASE_URL ada
if [ -z "$DATABASE_URL" ]; then
  echo "❌ DATABASE_URL is not set"
  exit 1
fi

# 1) Tunggu DB siap (menggunakan DATABASE_URL, aman IPv4/IPv6)
CHECK_DATABASE_URL="${DATABASE_URL%%\?*}"
i=0
until pg_isready -q -d "$CHECK_DATABASE_URL"; do
  i=$((i+1))
  echo "⏳ Waiting for database... ($i)"
  sleep 2
  if [ $i -gt 60 ]; then
    echo "❌ DB not ready after 120s"
    exit 1
  fi
done
echo "✅ Database is ready"

# 2) Strategi sync schema Prisma
#    MIGRATION_MODE=deploy (default) | push | skip
MODE="${MIGATION_MODE:-${MIGRATION_MODE:-deploy}}"

if [ "$MODE" = "deploy" ]; then
  echo "📦 prisma migrate deploy"
  npx prisma migrate deploy || true
elif [ "$MODE" = "push" ] || [ "${PRISMA_DB_PUSH:-false}" = "true" ]; then
  echo "📦 prisma db push"
  npx prisma db push
else
  echo "↩️  Skip schema sync"
fi

# 3) Seed opsional
if [ "${SEED_DB:-false}" = "true" ]; then
  echo "🌱 Seeding..."
  node prisma/seed.mjs || true
fi

# 4) Jalankan Next.js (bind IPv4)
echo "🚀 Starting Next.js"
exec npm run start -- -p "${PORT:-3000}" -H 0.0.0.0
