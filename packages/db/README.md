# @dockkey/db

Skema database DockKey 3.0 (Neon Postgres + Drizzle ORM).

**Neon opsional.** Tanpa `DATABASE_URL`, aplikasi berjalan seperti sekarang (tanpa akun/langganan).
Semua endpoint cloud harus memeriksa `getDatabase()` yang mengembalikan `null` bila tidak dikonfigurasi.

## Struktur

- `src/schema.ts` — tabel: auth (`user`, `session`, `account`, `verification`), langganan & pembayaran
  (`plans`, `subscriptions`, `payments`, `payment_events`), kuota (`usage_counters`, `usage_events`),
  rilis (`releases`), sinkronisasi (`sync_objects`), audit (`audit_logs`).
- `src/client.ts` — `createDatabase`, `getDatabase`, `isCloudEnabled`.
- `drizzle.config.ts` — konfigurasi migrasi.

## Perintah

```bash
# dari packages/db
export DATABASE_URL="postgres://..."        # Neon pooled
npm run generate     # buat file migrasi di ./drizzle
npm run migrate      # terapkan migrasi
npm run push         # sinkron skema langsung (dev)
```

Rahasia tidak boleh masuk repo. Set `DATABASE_URL` di Vercel (server-side) dan CI secrets.

Lihat [`docs/DATABASE.md`](../../docs/DATABASE.md) untuk desain lengkap.
