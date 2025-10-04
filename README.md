# Tryout Pro — Full Project

Next.js (App Router) + TypeScript + Tailwind + Prisma + JWT Auth + Exam Engine (persist urutan & timer server) + Docker + Seed & CSV importer.

## Jalankan (Local)
```bash
cp .env.example .env                 # sesuaikan DATABASE_URL & JWT_SECRET
npm i
npx prisma generate
npx prisma db push
node prisma/seed.mjs
npm run dev
# buka http://localhost:3000
```
Admin: `admin@tryout.pro` / `admin123`

## Docker (Dev)
```bash
docker compose -f docker-compose.dev.yml up -d
docker compose -f docker-compose.dev.yml exec web npx prisma db push
docker compose -f docker-compose.dev.yml exec web node prisma/seed.mjs
```

## Docker (Prod)
```bash
export JWT_SECRET="$(openssl rand -hex 32)"
SEED_DB=true docker compose -f docker-compose.prod.yml up -d --build
```

## Import CSV
```bash
node scripts/import-csv.mjs data/banks.sample.csv data/questions.sample.csv
```

## Struktur
```
src/
  app/
    api/...
    admin/
    dashboard/
    exam/[sessionId]/
    login/
  lib/
prisma/
scripts/
data/
```
# trayout
