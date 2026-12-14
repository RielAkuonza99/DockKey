# Situs web DockKey (dulu DockWeb)

Situs publik React/Vite ada di folder [`web/`](../web) pada repositori ini. Repo `DockWeb`
terpisah sudah tidak dipakai dan sudah dihapus; seluruh riwayat situs kini ikut riwayat DockKey.

Vercel project **`dockkey-web`** men-deploy folder ini otomatis: root directory `web`, branch
produksi `main`, domain `www.dockkey.web.id` (plus `support.dockkey.web.id` yang dialihkan ke
sana). Setiap push ke `main` langsung membangun produksi.

## Purpose & Scope (Penting)

**Situs ini BUKAN downloader web atau mesin eksekusi tool.**
Fungsinya hanya:
1. **Application Download Hub:** pusat unduhan APK Android resmi DockKey.
2. **Complete Documentation Hub:** ringkasan tool, fitur, arsitektur, dan panduan pengguna.
3. **Copyright & Ownership Portal:** lisensi (MIT/RillKU), hak cipta, dan ketentuan layanan.

Semua eksekusi tool (resolusi media, vectorisasi, dokumen, musik) hanya ada di aplikasi Android.

## Routes

Hash routing dipakai agar hosting statis tidak perlu aturan rewrite tambahan; bentuk path
(`/admin`, `/tools/<slug>`) tetap dilayani lewat rewrite di `web/vercel.json`.

| Route | Konten |
|---|---|
| `/` | Landing page: hero, katalog, unduhan, privasi, FAQ, dukungan, hak cipta |
| `#/tools/*` atau `/tools/*` | Dokumentasi detail tool dan tautan unduh APK |
| `#/admin` atau `/admin` | Dashboard admin (email OTP, hanya untuk pengelola) |
| `/langganan` | Dialihkan permanen ke `/` (tidak ada halaman langganan di web) |

## Configuration

| Variable | Where | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | Build environment `web/` | Origin API DockKey (HTTPS) |
| `DOCKKEY_ALLOWED_ORIGINS` | Environment API | Origin situs yang diizinkan CORS |

Situs memanggil `GET /api/v2/releases/latest` untuk metadata rilis terbaru; cadangannya
`web/release.json` dan `web/public/releases.json`. Tool interaktif tidak dijalankan dari browser.

## CSP

`web/vercel.json` mengizinkan:

```text
connect-src 'self' https://*.vercel.app https://dockkeybackend.vercel.app
img-src 'self' data: blob: https:
```

Kalau API pindah ke domain kustom di luar `*.vercel.app`, tambahkan origin itu ke `connect-src`.
Thumbnail YouTube/TikTok butuh `https:` di `img-src`; pratinjau SVG butuh `blob:`.

## Catalog and versioning

- `SITE.version` adalah versi katalog, sekarang `3.0.0`.
- `SITE.apkVersion` dan `SITE.apkBuild` mengikuti rilis stabil terakhir (build 28).
- Nilai awal dibaca dari manifest statis, lalu diperbarui dari API saat halaman dibuka.
- Jangan menaikkan angka di manifest sebelum APK benar-benar dibangun dan diverifikasi.

## Security and compliance

- Jangan pernah menaruh `VECTORIZER_API_ID`, `VECTORIZER_API_SECRET`, `FASTSAVER_API_KEY`, atau
  `INTERAPI_API_KEY` di variabel `VITE_*`. Semua `VITE_*` bersifat publik.
- Kotak centang hak penggunaan wajib sebelum fitur media dipakai.
- Instagram tidak diekspos karena alur SaveInsta melewati Cloudflare dan melanggar aturan
  tanpa-bypass DockKey.
- Situs menyatakan unduhan media hanya untuk konten yang pengguna berhak atasnya.