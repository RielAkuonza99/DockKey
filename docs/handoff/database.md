# Sesi DockKey · Database

## Fokus
Skema Neon Postgres, Drizzle ORM, migrasi, dan kebersihan data. Neon opsional: aplikasi tetap
jalan tanpa `DATABASE_URL`, fitur cloud mati dengan sopan.

## Kondisi sekarang
- Paket: `packages/db` (Drizzle). Konfigurasi `packages/db/drizzle.config.ts`.
- Migrasi: `packages/db/drizzle/0000_init-3.sql`, `0001_plans_v3.sql`,
  `0002_release_minsdk28.sql`.
- Tabel di `packages/db/src/schema.ts`: `user`, `session`, `account`, `verification`, `plans`,
  `subscriptions`, `payments`, `releases`, `usage_events`, `sync_objects`.
- `plans` diisi lewat `scripts/seed-plans.mjs`.
- `usage_events` dan `sync_objects` belum dipakai kode produksi (temuan audit).

## Batasan
- Server adalah sumber kebenaran untuk akun, langganan, kuota, dan pembayaran.
- PII minimal. Jangan menyimpan rahasia atau token penyedia di tabel.
- Setiap perubahan skema harus lewat migrasi baru, bukan sunting migrasi lama.
- Rilis harus tetap tercatat dengan `minSdk` yang benar untuk manifest aplikasi.

## Langkah berikutnya
1. Putuskan nasib `usage_events` dan `sync_objects`: dipakai dengan retensi jelas, atau hapus.
2. Tambah indeks yang kurang untuk kuery harian (kuota per user per hari, langganan aktif).
3. Buat prosedur migrasi aman: cadangan, uji di cabang Neon, baru produksi.
4. Samakan `docs/DATABASE.md` dengan skema nyata.

## File kunci
- `packages/db/src/schema.ts`, `client.ts`, `index.ts`
- `packages/db/drizzle/*`, `packages/db/drizzle.config.ts`
- `scripts/seed-plans.mjs`, `docs/DATABASE.md`
