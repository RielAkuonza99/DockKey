# DockKey OTA (EAS Update)

Dokumen ini menjelaskan cara mengirim pembaruan frontend DockKey tanpa membuat APK baru, termasuk channel, runtime version, prosedur rollback, dan batasannya.

## Ringkasan

- **APK** membawa native runtime + bundle JS bawaan.
- **OTA (EAS Update)** hanya mengganti bundle JS dan aset. Modul native, izin, SDK, ikon, splash, dan `applicationId` **tidak** bisa diubah lewat OTA.
- `EXPO_PUBLIC_*` di-inline ke bundle JS, jadi nilainya bisa diperbarui lewat OTA. Jika nilai itu dipakai untuk konfigurasi native, build APK baru tetap diperlukan.
- APK lama (versionCode ≤ 5) **belum** memuat `expo-updates`, jadi wajib dipasang satu **migration build** sebelum OTA bisa digunakan.
- Setelah migration build terpasang, perubahan frontend berikutnya cukup dipublikasikan ke channel yang sesuai.

## Konfigurasi saat ini

| Item | Nilai |
|------|-------|
| EAS project ID | `88f3bef4-be16-4125-8ee7-f8268730688a` |
| Updates URL | `https://u.expo.dev/88f3bef4-be16-4125-8ee7-f8268730688a` |
| Runtime policy | `appVersion` |
| Runtime saat ini | `2.5.0` (mengikuti `expo.version`) |
| Cek otomatis native | `ON_LOAD` + pengecekan di kode aplikasi dengan throttle 15 menit |
| Fallback timeout | `0` (launch tidak menunggu download) |

### Channel dan identitas build

| Channel | Profil build | Package Android | Penggunaan |
|---------|--------------|-----------------|------------|
| `production` | `production` | `com.dockkey.app` | Pengguna umum |
| `preview` | `preview` | `com.dockkey.app.preview` | Pengujian OTA |
| `development` | `development` | `com.dockkey.app.preview` | Development client |

Preview memakai package terpisah supaya bisa terpasang berdampingan dengan production di perangkat yang sama. Channel ditanam saat build; APK production hanya menerima update dari channel `production`.

## Alur update di aplikasi

1. Setelah splash dan hydrate selesai, aplikasi memanggil `checkForUpdateAsync()` di latar belakang.
2. Jika ada update yang cocok, `fetchUpdateAsync()` mengunduh di latar belakang.
3. Popup tengah muncul saat update terdeteksi, lalu mengunduh setelah pengguna menekan **Perbarui**.
4. `reloadAsync()` dipanggil setelah unduhan selesai dan dengan persetujuan pengguna.
5. Update juga bisa ditunda; pengguna dapat menerapkannya nanti dari **Settings → Pembaruan**.
6. Catatan rilis tercatat di Riwayat; pemberitahuan otomatis hilang setelah maksimal 5 hari.
7. Saat aplikasi kembali ke foreground, pengecekan diulang dengan jeda minimal 15 menit.

Kegagalan jaringan tidak memblokir aplikasi. Pengecekan otomatis yang gagal bersifat senyap; pengecekan manual menampilkan pesan yang jelas.

## Deploy update OTA

```bash
cd apps/mobile

# Pastikan login EAS
eas whoami

# Publikasi ke pengguna umum
APP_VARIANT=production eas update --channel production --environment production --platform android --message "fix: perbaikan tampilan generator"

# Publikasi ke pengujian
APP_VARIANT=preview eas update --channel preview --environment preview --platform android --message "test: banner pembaruan"
```

`APP_VARIANT` membuat `app.config.js` memakai identitas yang sesuai. Channel tetap ditentukan oleh flag `--channel`.

`--platform android` menghindari bundling iOS yang tidak diperlukan. EAS mempublikasikan update ke branch yang tertaut pada channel. Periksa tautan channel:

```bash
eas channel:list
eas branch:list
eas update:list --branch production --platform android --limit 10
```

> **Catatan Termux/ARM:** `hermesc` bawaan dapat crash dengan `SIGILL` saat `eas update` dijalankan dari Termux. Untuk pengujian, gunakan `--no-bytecode` (bundle JS biasa, tetap didukung `expo-updates`):
>
> ```bash
> APP_VARIANT=preview eas update --channel preview --environment preview --platform android --no-bytecode --message "test: ..."
> ```
>
> Untuk production, publish dari CI/mesin x86_64 tanpa `--no-bytecode` agar bundle tetap memakai Hermes bytecode.

Untuk melihat detail satu update group:

```bash
eas update:view <GROUP_ID>
```

## Runtime version dan perubahan native

Runtime memakai kebijakan `appVersion`, sehingga nilai runtime sama dengan `expo.version` di `app.json` (saat ini `2.0.0`).

Aturannya:

- Perubahan **JS/aset** saja → publish OTA, tidak perlu APK baru.
- Perubahan **native** → wajib bump `version` dan build APK baru.
- Jangan mengubah `runtimeVersion` secara manual tanpa build native baru.
- Update hanya diterima jika runtime-nya cocok. Build `2.0.0` tidak akan menerima update untuk runtime `2.0.1`.

Contoh perubahan yang wajib build baru:

- Menambah/menghapus modul native (misalnya kamera, notifikasi, file system baru).
- Mengubah izin Android atau konfigurasi `expo-build-properties`.
- Menaikkan SDK Expo / React Native.
- Mengganti app icon, splash, nama aplikasi, atau `applicationId`.
- Mengubah nilai environment variable yang dipakai untuk konfigurasi native (misalnya `applicationId` atau plugin di `app.config.js`).

Environment variable `EXPO_PUBLIC_*` yang hanya dipakai oleh kode JS dapat diubah lewat OTA karena ikut di-inline saat bundle dibuat. Deploy backend yang kompatibel lebih dulu, lalu publish OTA dengan environment yang sesuai (`--environment production` atau `preview`).

Saat bump versi:

```bash
# Ubah "version" di apps/mobile/app.json, misalnya 2.0.0 -> 2.0.1
# lalu build APK baru
eas build --profile production --platform android
```

Build lama tetap memakai update terakhir untuk runtime lamanya. Update baru hanya dikirim ke build dengan runtime yang sama.

## Migration build (sekali)

Karena APK lama belum memuat `expo-updates`, build migration diperlukan satu kali.

```bash
cd apps/mobile

# APK uji (package com.dockkey.app.preview, channel preview)
eas build --profile preview --platform android

# APK produksi (package com.dockkey.app, channel production)
eas build --profile production --platform android
```

Setelah APK terpasang, buka **Pengaturan → Pembaruan** dan pastikan:

- Channel sesuai (`preview` atau `production`).
- Runtime menampilkan `2.0.0`.
- Jenis launch menampilkan **Bundle bawaan APK** pada instalasi pertama.

## Rollback

### Rollback ke update stabil sebelumnya

```bash
# Lihat update group terakhir
eas update:list --branch production --platform android --limit 10

# Rollback ke group sebelumnya
eas update:rollback <GROUP_ID> --platform android --message "Rollback ke versi stabil" --non-interactive
```

`eas update:rollback` mempublikasikan ulang update group sebelumnya. Jika tidak ada update sebelumnya, rollback diarahkan ke bundle bawaan APK.

### Rollback dengan commit lama

```bash
git checkout <COMMIT_STABIL>
cd apps/mobile
APP_VARIANT=production eas update --channel production --environment production --platform android --message "Rollback ke <COMMIT_STABIL>"
git checkout main
```

### Fallback otomatis

`expo-updates` otomatis kembali ke bundle bawaan atau update terakhir yang berhasil jika update baru gagal diluncurkan. Halaman **Pengaturan → Pembaruan** menampilkan status “Mode pemulihan” bila ini terjadi.

### Rollback native

Update native tidak bisa di-rollback lewat OTA. Jika APK native bermasalah, build APK baru dengan `versionCode` lebih tinggi dan perbaiki konfigurasi native.

## Keamanan

- URL update di-bake saat build dan tidak dapat diganti saat runtime.
- Update diunduh melalui HTTPS dari server EAS resmi.
- Tidak ada token atau kredensial Expo di dalam APK.
- Jangan memakai `setUpdateURLAndRequestHeadersOverride()`; API ini memerlukan `disableAntiBrickingMeasures` dan membuka risiko mengambil update dari sumber lain.
- Aktifkan 2FA pada akun Expo/EAS.
- Jangan menaruh secret di `EXPO_PUBLIC_*`; nilai tersebut ikut masuk ke bundle.
- Code signing EAS Update belum diaktifkan. Jika nanti diaktifkan, private key harus disimpan di luar repositori dan setiap publish harus memakai `--private-key-path`.

## Kompatibilitas backend

Backend tetap dideploy terpisah ke Vercel. OTA hanya mengubah frontend.

Aturan transisi:

1. Deploy backend yang **backward-compatible** lebih dulu (tambah field/endpoint baru, jangan hapus yang lama).
2. Publikasikan OTA yang memakai kontrak baru.
3. Hapus field/endpoint lama hanya setelah versi aplikasi lama tidak lagi dipakai.

Jangan mengandalkan OTA untuk memperbaiki API yang sudah berubah secara breaking, karena pengguna bisa saja belum menerima update.

## Validasi OTA

Checklist minimum sebelum menganggap OTA stabil:

1. Publish update uji ke channel `preview` dengan penanda visual.
2. Pasang APK migration preview.
3. Buka aplikasi → cek otomatis → unduh → banner muncul.
4. Tekan **Terapkan** → konfirmasi → aplikasi reload → penanda visual terlihat.
5. Uji mode pesawat: pengecekan manual menampilkan pesan koneksi, aplikasi tetap berjalan.
6. Publish update dengan runtime berbeda → build lama tidak menerimanya.
7. Rollback ke group sebelumnya → aplikasi kembali ke versi stabil.
8. Jalankan regression: `npm run typecheck`, `expo export`, dan unit test backend.

## Troubleshooting

| Gejala | Kemungkinan penyebab | Tindakan |
|--------|----------------------|----------|
| “OTA tidak tersedia” | Build dev/Expo Go, atau APK lama tanpa `expo-updates` | Pasang APK migration |
| Tidak ada update | Channel salah, runtime berbeda, atau branch belum tertaut | `eas channel:list`, cek runtime di Pengaturan |
| Unduhan gagal | Jaringan buruk atau penyimpanan penuh | Coba lagi dari Pengaturan → Pembaruan |
| Update tidak muncul setelah publish | Belum selesai publish atau aplikasi belum cek ulang | Tunggu, buka ulang aplikasi, atau cek manual |
| Aplikasi kembali ke versi lama | Fallback otomatis karena update gagal | Cek “Mode pemulihan” dan log EAS |
| Update tidak bisa dipasang | Runtime tidak cocok | Build APK dengan `version` yang sesuai |
