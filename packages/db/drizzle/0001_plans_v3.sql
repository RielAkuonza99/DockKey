-- DockKey 3.0 subscription tiers (idempotent).
-- Limits are daily per tool family and per user. -1 means unlimited.
-- Existing `pro` plan is kept but deactivated so historical subscriptions and
-- payments keep their foreign keys intact.

insert into plans (id, code, name, price_idr, interval, tool_limits, features, active)
values
  (
    'plan_free',
    'free',
    'Free',
    0,
    'month',
    '{"activation": 3, "media": 3, "removebg": 2, "vectorize": 1}'::jsonb,
    '["Akses semua tool dasar", "Kuota harian terbatas", "Riwayat lokal di perangkat"]'::jsonb,
    true
  ),
  (
    'plan_premium',
    'premium',
    'Premium',
    5000,
    'week',
    '{"activation": 20, "media": 20, "removebg": 15, "vectorize": 5}'::jsonb,
    '["Kuota harian lebih besar", "Semua tool downloader", "Hapus latar & vektor", "Dukungan prioritas"]'::jsonb,
    true
  ),
  (
    'plan_sultan',
    'sultan',
    'Member Sultan',
    35000,
    'month',
    '{"activation": 100, "media": 100, "removebg": 60, "vectorize": 20}'::jsonb,
    '["Kuota harian tinggi", "Semua tool aktif", "Prioritas antrean", "Dukungan prioritas"]'::jsonb,
    true
  ),
  (
    'plan_sultan_donor',
    'sultan_donor',
    'Donatur Sultan',
    50000,
    'month',
    '{"activation": -1, "media": -1, "removebg": -1, "vectorize": -1}'::jsonb,
    '["Tanpa batas harian", "Semua tool aktif", "Akses API web (segera)", "Dukungan proyek DockKey"]'::jsonb,
    true
  )
on conflict (code) do update set
  name = excluded.name,
  price_idr = excluded.price_idr,
  interval = excluded.interval,
  tool_limits = excluded.tool_limits,
  features = excluded.features,
  active = excluded.active;

update plans set active = false where code = 'pro';
