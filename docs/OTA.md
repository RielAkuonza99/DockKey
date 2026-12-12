# DockKey — Rilis & Pembaruan (tanpa OTA)

DockKey 3.0 **tidak lagi memakai EAS Update (OTA)** sebagai jalur pembaruan pengguna.
`expo-updates` dihapus dari aplikasi. Pembaruan dilakukan dengan mengunduh APK resmi
dari situs DockKey; aplikasi hanya **memeriksa metadata versi** dari web.

## Prinsip

- **Satu jalur distribusi:** APK resmi di `https://www.dockkey.web.id`.
- **Tanpa unduhan/reload otomatis:** aplikasi tidak pernah mengganti bundle-nya sendiri.
- **Manifest terbuka:** `https://www.dockkey.web.id/releases.json` (dihasilkan `scripts/release.mjs`).

## Manifest rilis

`releases.json` berisi metadata rilis terbaru:

```json
{
  "catalogVersion": "2.5.0",
  "apkVersion": "2.5.0",
  "apkBuild": 19,
  "apkFile": "DockKey-v2.5.0.apk",
  "apkSize": "51,70 MB",
  "apkBytes": 51700725,
  "sha256": "…",
  "publishedAt": "2026-12-10T14:15:56.616Z",
  "minSdk": 24,
  "targetSdk": 35,
  "mandatory": false,
  "notes": "Ringkasan changelog."
}
```

Aplikasi membaca `apkBuild` (versionCode) dan membandingkannya dengan build terpasang
(`Constants.nativeBuildVersion`). Bila build manifest lebih tinggi → update tersedia.
`mandatory: true` membuat banner tidak bisa ditutup oleh pengguna.

## Alur rilis

```bash
# 1) Build APK di EAS
cd apps/mobile
eas build --platform android --profile production --non-interactive

# 2) Unduh artefak APK, lalu sinkronkan ke DockWeb + metadata
cd ../..
node scripts/release.mjs \
  --apk /path/ke/dockkey.apk \
  --version 2.5.0 --apk-version 2.5.0 --build 20 \
  --notes "Perbaikan …" \
  --dockweb /path/ke/DockWeb \
  --push
```

Atau lewat GitHub Actions **Release APK to DockWeb** (`.github/workflows/release.yml`),
yang membutuhkan `EXPO_TOKEN`, `DOCKWEB_TOKEN`, dan `API_BASE_URL`.

## Perubahan UI di aplikasi

- `features/releases/release-client.ts` — ambil & parser manifest (timeout + pesan ramah).
- `features/releases/release-store.ts` — status rilis + `dismissedBuild` (AsyncStorage).
- `features/releases/use-release-check.ts` — cek saat start & foreground, throttle 6 jam.
- `components/feedback/ReleaseNotice.tsx` — banner non-modal.
- `app/settings/updates.tsx` — halaman Pembaruan: versi terpasang, versi terbaru, changelog,
  build, ukuran, status wajib/opsional, tombol unduh, tombol periksa ulang.

## Kegagalan jaringan

Pengecekan bersifat non-blocking dan senyap di latar belakang. Halaman Pembaruan menampilkan
pesan error + tombol “Periksa pembaruan” untuk mencoba lagi. Tidak ada unduhan yang dimulai
tanpa aksi pengguna.

## Validasi rilis

1. `GET https://www.dockkey.web.id/releases.json` mengembalikan build terbaru.
2. APK di `/assets/source/dockkey.apk` SHA-256-nya sama dengan `sha256` di manifest.
3. Aplikasi build lama menampilkan banner; build terbaru menampilkan status “Terbaru”.
4. Mode offline: tidak ada crash, hanya pesan error.
