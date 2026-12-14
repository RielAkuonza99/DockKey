# Sesi DockKey · Transaksi

## Fokus
Paket berbayar, kuota, pemberian hak akses, dan pembayaran. Ini area yang paling sensitif:
salah hitung berarti pengguna dirugikan.

## Paket resmi
| Paket | Harga | Catatan |
|---|---|---|
| Free | Rp0 | Kuota harian dasar |
| Premium | Rp5.000 / minggu | Kuota lebih besar |
| Member Sultan | Rp35.000 / bulan | Kuota besar |
| Donatur Sultan | Rp50.000 / bulan | Tanpa batas + akses API web (nanti) |

## Kondisi sekarang
- Katalog: `apps/api/api/_lib/plans-catalogue.ts`; seed database `scripts/seed-plans.mjs`.
- Hak akses dan kuota: `_lib/entitlements.ts`. Kuota per keluarga tool per user per hari;
  kehabisan kuota dibalas pesan "coba lagi besok".
- Pembayaran DOKU: `_lib/doku.ts` + `apps/api/api/v2/payments/[path].ts`. Kredensial DOKU masih
  kosong, jadi checkout membalas **503**.
- Jalur aktif saat ini: permintaan paket manual ke admin lewat email dari `billing.tsx`,
  lalu admin memberi paket dari dashboard.
- Aplikasi memakai alur **beli**, bukan pendaftaran. Login hanya Google.

## Aturan yang tidak boleh dilanggar
- Failover penyedia tidak boleh menagih kuota dua kali.
- Kegagalan penyedia tidak boleh memotong kuota.
- Masa aktif langganan dihitung di server, bukan dari jam perangkat.
- Webhook pembayaran harus idempoten.

## Langkah berikutnya
1. Isi kredensial DOKU dan uji alur penuh di mode sandbox sebelum produksi.
2. Tambah idempotensi webhook dan pencatatan `payments` yang bisa diaudit.
3. Tulis aturan kuota per paket di satu tabel, jangan tersebar di kode.
4. Tambah uji: kuota habis, gagal bayar, perpanjangan, pembatalan.

## File kunci
- `apps/api/api/_lib/entitlements.ts`, `plans-catalogue.ts`, `doku.ts`
- `apps/api/api/v2/payments/[path].ts`, `api/v2/me/[path].ts`
- `apps/mobile/src/app/billing.tsx`
- `packages/db/src/schema.ts` (`plans`, `subscriptions`, `payments`)
