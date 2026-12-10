# DockKey 3.0 — Database Design (Neon Postgres)

Status: **design / Phase 1 groundwork**. Neon bersifat **opsional**: aplikasi tetap berfungsi
tanpa `DATABASE_URL`. Fitur cloud (akun, langganan, sinkronisasi, admin) hanya aktif bila
database tersedia.

## Prinsip

1. **Satu sumber kebenaran cloud** (Neon Postgres) + **penyimpanan lokal** (SQLite/AsyncStorage)
   untuk mode offline-first.
2. **Server-authoritative** untuk akun, langganan, kuota, dan pembayaran.
3. **Offline-first** untuk data pengguna (mis. Finance Tracker) dengan antrian sinkronisasi dan
   resolusi konflik per-entitas.
4. **PII minimal**, terenkripsi saat transit; rahasia tidak pernah masuk client.

## Tabel inti

```sql
-- ============================================================
-- Auth (selaras dengan Better Auth / Drizzle adapter)
-- ============================================================
create table users (
  id            text primary key,              -- nanoid/uuid
  email         text not null unique,
  email_verified boolean not null default false,
  name          text,
  image         text,
  role          text not null default 'user',  -- user | support | admin
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz
);

create table accounts (               -- OAuth provider accounts (Google)
  id                 text primary key,
  user_id            text not null references users(id) on delete cascade,
  provider_id        text not null,            -- 'google'
  account_id         text not null,            -- provider user id
  access_token       text,
  refresh_token      text,
  id_token           text,
  access_token_expires_at timestamptz,
  scope              text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (provider_id, account_id)
);

create table sessions (
  id         text primary key,
  user_id    text not null references users(id) on delete cascade,
  token      text not null unique,
  expires_at timestamptz not null,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index sessions_user_idx on sessions (user_id);

create table verifications (          -- magic link / email verification
  id         text primary key,
  identifier text not null,
  value      text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- Subscription & pembayaran (DOKU)
-- ============================================================
create table plans (
  id             text primary key,
  code           text not null unique,          -- free | pro_monthly | pro_yearly
  name           text not null,
  price_idr      integer not null default 0,    -- 0 untuk free
  interval       text not null default 'month', -- month | year | none
  tool_limits    jsonb not null default '{}',   -- { youtube: 20, vectorize: 10, ... }
  features       jsonb not null default '[]',
  active         boolean not null default true,
  created_at     timestamptz not null default now()
);

create table subscriptions (
  id                  text primary key,
  user_id             text not null references users(id) on delete cascade,
  plan_id             text not null references plans(id),
  status              text not null default 'pending', -- pending|active|past_due|canceled|expired
  provider            text not null default 'doku',
  provider_ref        text,                      -- invoice number
  current_period_start timestamptz,
  current_period_end   timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index subscriptions_user_idx on subscriptions (user_id, status);

create table payments (
  id             text primary key,
  user_id        text not null references users(id) on delete cascade,
  subscription_id text references subscriptions(id) on delete set null,
  provider       text not null default 'doku',
  provider_ref   text not null unique,           -- DOKU invoice number
  amount_idr     integer not null,
  currency       text not null default 'IDR',
  status         text not null default 'pending',-- pending|paid|failed|refunded
  paid_at        timestamptz,
  raw            jsonb,                            -- payload tersanitasi
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table payment_events (        -- idempotency & replay protection webhook
  id           text primary key,
  provider     text not null default 'doku',
  event_key    text not null unique,             -- hash(invoice+status+timestamp)
  payload      jsonb not null,
  processed_at timestamptz not null default now()
);

-- ============================================================
-- Kuota & pemakaian per tool
-- ============================================================
create table usage_counters (
  user_id    text not null references users(id) on delete cascade,
  tool       text not null,                      -- youtube|tiktok|vectorize|...
  period     text not null,                      -- '2026-12' | '2026-12-10' | 'lifetime'
  used       integer not null default 0,
  limit_value integer,                            -- snapshot limit tier saat itu
  updated_at timestamptz not null default now(),
  primary key (user_id, tool, period)
);

create table usage_events (          -- audit pemakaian (opsional, retensi terbatas)
  id         text primary key,
  user_id    text references users(id) on delete set null,
  tool       text not null,
  status     text not null,                      -- ok|error|rate_limited
  provider   text,
  cost_units integer default 0,
  created_at timestamptz not null default now()
);

create index usage_events_user_idx on usage_events (user_id, created_at desc);

-- ============================================================
-- Rilis & distribusi (pengganti OTA)
-- ============================================================
create table releases (
  id            text primary key,
  platform      text not null default 'android',
  version       text not null,                   -- 2.5.0
  build         integer not null,                -- versionCode
  file_name     text not null,
  bytes         bigint not null,
  sha256        text not null,
  url           text not null,                   -- /assets/source/dockkey.apk atau blob
  min_sdk       integer not null default 24,
  notes         text,
  mandatory     boolean not null default false,
  published_at  timestamptz not null default now(),
  unique (platform, version, build)
);

-- ============================================================
-- Sinkronisasi offline-first (contoh: Finance Tracker)
-- ============================================================
create table sync_objects (
  user_id     text not null references users(id) on delete cascade,
  entity      text not null,                     -- transaction|account|category
  local_id    text not null,
  payload     jsonb not null,
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz,                        -- tombstone
  primary key (user_id, entity, local_id)
);

create index sync_objects_updated_idx on sync_objects (user_id, updated_at);

-- ============================================================
-- Audit admin
-- ============================================================
create table audit_logs (
  id         bigserial primary key,
  actor_id   text references users(id) on delete set null,
  action     text not null,
  target     text,
  metadata   jsonb,
  created_at timestamptz not null default now()
);
```

## Aturan implementasi

- **ORM:** Drizzle (`packages/db`), migrasi ter-version, dijalankan via CI/CD terkontrol.
- **Auth:** Better Auth (Google OAuth) memakai tabel `users/accounts/sessions/verifications`.
- **Kuota:** `usage_counters` adalah sumber kebenaran; Upstash dipakai untuk limiter cepat pada hot path.
- **Pembayaran:** `payment_events.event_key` unik untuk idempotency; verifikasi signature DOKU sebelum menulis.
- **Rilis:** satu baris `releases` per build; mobile memeriksa `GET /api/v2/releases/latest`.
- **RLS (opsional):** aktifkan Row Level Security pada tabel pengguna bila memakai koneksi per-user.
- **Retensi:** `usage_events` dan `audit_logs` dibatasi (mis. 90/365 hari) via job terjadwal.
- **Privasi:** tidak menyimpan isi berkas pengguna; hanya metadata; data keuangan terenkripsi di perangkat + sinkronisasi terenkripsi.

## Env terkait

```
DATABASE_URL=              # Neon pooled connection string (opsional; cloud features off bila kosong)
DATABASE_URL_UNPOOLED=     # Neon direct (migrasi)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
BETTER_AUTH_SECRET=
DOKU_CLIENT_ID=
DOKU_SECRET_KEY=
DOKU_BASE_URL=https://api-sandbox.doku.com
DOCKKEY_APP_ORIGIN=https://app.dockkey.web.id
```

Semua nilai di atas **server-side** (Vercel). Mobile hanya menerima session token dan status entitlement.
