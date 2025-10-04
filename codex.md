@workspace
Perbaiki agar project bisa build & jalan di Docker prod:

- prisma/schema.prisma:
  * Ubah generator & datasource jadi blok multiline standar (tanpa semicolon).
  * Format seperti `prisma format`. Jangan ubah enum/model lain.

- src/lib/auth.ts:
  * `import type { Secret } from 'jsonwebtoken'`
  * `const SECRET: Secret = (process.env.JWT_SECRET ?? 'dev-secret-change') as Secret`
  * Pastikan signJwt/verifyJwt compile tanpa TS error.

- src/app/api/tryouts/route.ts:
  * `import type { Prisma, $Enums } from '@prisma/client'`
  * body.sets.create → map ke `Prisma.TryoutSetCreateManyTryoutInput[]`
    (bankId: BigInt(...), pickCount: number, pickStrategy: $Enums.PickStrategy)
  * Gunakan `sets: { createMany: { data: ... } }`
  * `return { id: Number(t.id) }`.

- Dockerfile:
  * Di builder stage tambahkan `RUN mkdir -p public`.
  * Di runner stage tambahkan `RUN chmod +x ./scripts/entrypoint.sh`.
  * COPY tetap: node_modules, .next, public, package.json, next.config.mjs, prisma, scripts/entrypoint.sh.

- docker-compose.prod.yml:
  * Kedua service pakai `env_file: .env.prod`.
  * Healthcheck db pakai var runtime: `pg_isready -U $$POSTGRES_USER -d $$POSTGRES_DB`
    (perhatikan $$), expose `8077:3000`, `depends_on: service_healthy`.

- src/app/api/auth/logout/route.ts:
  * Jika `Accept` mengandung `application/json` → balas JSON {ok:true}
  * Selain itu, clear cookie & `redirect('/login')`.

Berikan patch minimal per file.
