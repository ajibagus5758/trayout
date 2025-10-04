# Tryout Pro — UI Upgrade (Split User/Admin)

Paket ini berisi file baru untuk memisahkan layout User vs Admin + endpoint logout.
Cara pakai (overlay ke root proyek): lihat langkah di chat atau file ini.

## 1) Salin file ini ke proyek
- src/app/(user)/layout.tsx
- src/app/(user)/dashboard/page.tsx
- src/app/(admin)/layout.tsx
- src/app/(admin)/page.tsx
- src/app/api/auth/logout/route.ts

Jika sebelumnya ada:
- src/app/dashboard/page.tsx
- src/app/admin/page.tsx
pindahkan/hapus agar tidak duplikat.

## 2) Jalankan
Docker dev: docker compose -f docker-compose.dev.yml up -d
Tanpa docker: npm run dev
