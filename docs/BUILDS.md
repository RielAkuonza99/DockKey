# DockKey build & release registry

Catatan artefak build. Jangan menaruh token atau kredensial di file ini.

> **DockKey 3.0 tidak memakai OTA.** `expo-updates` dihapus; rilis dikirim sebagai APK baru
> dan metadata versi dibaca dari `https://www.dockkey.web.id/releases.json`.
> Entri OTA di bawah adalah arsip historis 2.0.0–2.5.0.

## Runtime

| Item | Nilai |
|------|-------|
| Runtime policy | `appVersion` |
| Runtime | `2.5.0` |
| EAS project | `0662f904-e313-48a1-968d-75732f61bbca` (`@rillku-development/dockkey`) |
| EAS project lama | `88f3bef4-be16-4125-8ee7-f8268730688a` (`@rillku/dockkey`, arsip) |
| Signing certificate SHA-256 | `C7:51:AC:BA:55:16:A0:61:6C:6A:2B:40:D3:13:33:2F:2A:DB:7C:00:68:45:4B:5B:28:92:E2:94:A2:A1:2A:C9` |

Sertifikat production sama untuk semua build, sehingga APK baru dapat dipasang di atas versi lama tanpa uninstall (versionCode naik).

## APK migration

| Varian | Build ID | Version code | Package | Channel | Ukuran | SHA-256 |
|--------|----------|-------------|---------|---------|--------|---------|
| Production (akun rillku-development) | `1dbdfee4-6a1f-420c-a811-fedbf3a18bf2` | 26 | `com.dockkey.app` | `production` | 59.968.005 byte | `19515b126a8560c998d87f5be5861bf27b30a32432b8fb0cf5f34d62f34ff1e1` |
| Production (Phase 0 3.0) | `1040768b-fc69-47a6-9aa1-b529d292f18c` | 19 | `com.dockkey.app` | `production` | 51.700.725 byte | `a715d0effe3072f24c8308806c4b56972a03a591a73a8fe7ca950c9d5bf96ea4` |
| Production (perbaikan tema) | `d3eb7b37-ed68-42b2-a3f8-d9d9d3ed5851` | 18 | `com.dockkey.app` | `production` | 51.700.477 byte | `f6433847dbc37627a3a8b134aaa4b128bc119f07c1c44e5dda3125a0d6e31c79` |
| Production | `fb7b517c-8d94-4778-a431-7a5606f6afb1` | 6 | `com.dockkey.app` | `production` | 36.516.574 byte | `ed8bae8cd4b9abb87d968670f6acbda1af5a3f5305751f8fab4fba47b61dc84a` |
| Preview | `07195250-dbe4-4139-ba28-62f1df53a909` | 2 | `com.dockkey.app.preview` | `preview` | 36.516.538 byte | `9885ddece53c9c01c2b6e9ce3c8433e993a19cb319eef4eee8f1b745c37c1c5d` |

Tautan:

- Build 26 (3.0.0 final): https://expo.dev/accounts/rillku-development/projects/dockkey/builds/1dbdfee4-6a1f-420c-a811-fedbf3a18bf2
- Production build 19 (Phase 0): https://expo.dev/accounts/rillku/projects/dockkey/builds/1040768b-fc69-47a6-9aa1-b529d292f18c
- Production APK 19: https://expo.dev/artifacts/eas/CDDSBDcbHqiey_Js5Jv_US4j3hS3NBLgrhJhvTkhAVY.apk
- Production build (tema): https://expo.dev/accounts/rillku/projects/dockkey/builds/d3eb7b37-ed68-42b2-a3f8-d9d9d3ed5851
- Production APK (tema): https://expo.dev/artifacts/eas/YEuquGpLYitc1Aj38MKMUFhMuu1gRoTHb6h1Dl_8SzY.apk
- Production build: https://expo.dev/accounts/rillku/projects/dockkey/builds/fb7b517c-8d94-4778-a431-7a5606f6afb1
- Production APK: https://expo.dev/artifacts/eas/rd5lBlsj4154EceKORmYuYlPfyAXD9vAxq7wBwjbX8U.apk
- Preview build: https://expo.dev/accounts/rillku/projects/dockkey/builds/07195250-dbe4-4139-ba28-62f1df53a909
- Preview APK: https://expo.dev/artifacts/eas/tlEeBlgiselgZdBP8Ae9oiYSLT-HeXYy2Qt4pCoUn_0.apk

Build 18 membawa `expo-updates`, URL `https://u.expo.dev/88f3bef4-be16-4125-8ee7-f8268730688a`, dan runtime `2.5.0`. UI baru (LogoHeader) sudah tertanam di dalamnya, jadi tidak bergantung pada popup OTA.

## Update uji preview

| Item | Nilai |
|------|-------|
| Group ID | `4235f991-7a00-4d39-8cf1-c52171264f80` |
| Update Android | `01a23a1e-fcf0-72ba-8584-f744be9ce818` |
| Branch | `preview` |
| Runtime | `2.0.0` |
| Launch asset hash | `ywhF4Elq_AnOEqFiuUf9y-Hd7ldkLr28daL72ZzNQt0` |
| Pesan | `test: verifikasi OTA + badge Berjalan dari OTA` |

## Update production

| Item | Nilai |
|------|-------|
| Group ID | `f208f7c5-10b5-49e5-a5d1-5b62fee7e757` |
| Update Android | `01a23a7d-43c4-744e-9821-cb46783c48a3` |
| Branch | `production` |
| Runtime | `2.0.0` |
| Launch asset hash | `ywhF4Elq_AnOEqFiuUf9y-Hd7ldkLr28daL72ZzNQt0` |
| Commit | `38ac5ea` |
| Pesan | `release: migration build 2.0.0 + OTA` |
| Permalink | https://u.expo.dev/update/01a23a7d-43c4-744e-9821-cb46783c48a3 |

Update production dipublikasikan dari Termux dengan `--no-bytecode` karena `hermesc` x86_64 crash (`SIGILL`). Bundle tetap berisi kode final (hash sama dengan hasil export lokal). Untuk rilis production berikutnya, publish dari CI/mesin x86_64 agar memakai Hermes bytecode.

## Update tema 2.5.0 (runtime baru)

| Item | Nilai |
|------|-------|
| Group production | `f0702262-84f1-4976-acd1-0dc5bba62d3e` |
| Group preview | `58a83154-b149-40d9-8639-8d497f336205` |
| Branch | `production` / `preview` |
| Runtime | `2.5.0` |
| Pesan | `Fix tema: sumber NativeWind tunggal, system tidak terkunci, inline + logo sinkron` |

Perbaikan tema terang juga sudah tertanam permanen di APK build 18 (lihat APK migration), jadi tidak bergantung pada persetujuan popup OTA.

## Update UI final 2.5.0 (runtime 2.5.0)

| Item | Nilai |
|------|-------|
| Group production | `b6dcf9b0-864c-4d8b-b496-53b16c58d80a` |
| Update Android production | `01a25eab-54f0-7ff9-acd9-b151735f3867` |
| Group preview | `776e5344-6250-4114-9b6d-83a126b8202d` |
| Update Android preview | `01a25eac-e8f8-7b31-b53b-e6189413fd65` |
| Branch | `production` / `preview` |
| Runtime | `2.5.0` |
| Commit | `fe12914` |
| Pesan | `Update Patch 2.5.0: UI final (bottom nav, logo header, consent, tema sinkron) + Instagram (segera)` |

Dipublikasikan dari Termux dengan `expo export --no-bytecode` lalu `eas update --input-dir … --skip-bundler`. Manifest runtime `2.5.0` untuk kedua channel mengembalikan update ID di atas (HTTP 200).

## Status validasi

- [x] APK berisi `expo/modules/updates/UpdatesPackage`.
- [x] Package, channel, runtime, dan URL update sesuai varian.
- [x] Sertifikat signing production sama dengan APK lama.
- [x] Server menolak runtime `1.0.0` (HTTP 404).
- [x] Channel `production` menerima update production untuk runtime `2.0.0` (HTTP 200).
- [x] Manifest preview mengembalikan update ID dan runtime `2.0.0`.
- [x] Hash SHA-256 bundle Android lokal sama dengan `launchAsset.hash` manifest (`ywhF4Elq_AnOEqFiuUf9y-Hd7ldkLr28daL72ZzNQt0`).
- [x] Bundle Android lolos `node --check` dan memuat string UI pembaruan.
- [x] OTA production dipublikasikan (group `f208f7c5-10b5-49e5-a5d1-5b62fee7e757`).
- [x] OTA UI final 2.5.0 production dipublikasikan (group `b6dcf9b0-864c-4d8b-b496-53b16c58d80a`).
- [x] OTA UI final 2.5.0 preview dipublikasikan (group `776e5344-6250-4114-9b6d-83a126b8202d`).
- [x] Manifest runtime `2.5.0` production & preview mengembalikan update ID baru (HTTP 200).
- [ ] Instalasi APK preview di perangkat.
- [ ] Alur cek → unduh → banner → Terapkan → reload.
- [ ] Mode pesawat, error jaringan, dan rollback.
- [ ] Instalasi APK production di atas versi 5.

## Perintah verifikasi cepat

```bash
# Channel dan branch
eas channel:list
eas update:list --branch preview --platform android --limit 5

# Build
eas build:view d3eb7b37-ed68-42b2-a3f8-d9d9d3ed5851
eas build:view fb7b517c-8d94-4778-a431-7a5606f6afb1
eas build:view 07195250-dbe4-4139-ba28-62f1df53a909

# Hash APK
sha256sum assets/source/dockkey.apk
```

---

## Rilis 3.0.0 stabil (Android 9–15)

Versi aplikasi tetap **3.0.0** (tanpa label beta). Dukungan perangkat diperbarui
menjadi **Android 9 (API 28) – Android 15 (API 35)**; `compileSdk` tetap 36 agar
sesuai persyaratan Expo SDK 56.

| Item | Nilai |
|------|-------|
| Versi | `3.0.0` |
| APK terbit saat ini | build 26 (`DockKey-v3.0.0-build26.apk`) |
| minSdk / targetSdk | 28 / 35 |
| SHA-1 sertifikat rilis | `90:3D:CE:88:9A:B1:C1:38:3F:C5:B9:A3:04:F4:6D:16:E0:70:ED:F9` |
| SHA-256 sertifikat rilis | `C7:51:AC:BA:55:16:A0:61:6C:6A:2B:40:D3:13:33:2F:2A:DB:7C:00:68:45:4B:5B:28:92:E2:94:A2:A1:2A:C9` |

### Status build (per 13 Des 2026)

Kuota build Android paket **Free** akun Expo `rillku` habis untuk bulan ini dan baru
reset **1 Jan 2027**. Rilis 3.0.0 selanjutnya dibangun dari proyek baru
`@rillku-development/dockkey` (`0662f904-e313-48a1-968d-75732f61bbca`) di akun
`rillku-development`, sehingga tidak bergantung pada kuota akun lama.

Proyek baru memakai **keystore rilis yang sama** dengan proyek lama. Keystore
diimpor dari kredensial EAS lama, jadi SHA-1 `90:3D:CE:…:ED:F9` tetap berlaku
untuk Google Sign-In dan APK baru bisa dipasang di atas build 24. Version code
remote proyek baru dimulai dari **25** (di atas build 24).

Pilihan build:

```bash
# 1) Build cloud (butuh kuota/plan)
cd apps/mobile && eas build --platform android --profile production --non-interactive

# 2) Publikasikan APK hasil build (unggah DBbyte -> metadata -> verifikasi)
DBBYTE_API_KEY=... API_BASE_URL=https://dockkeybackend.vercel.app \
RELEASE_PUBLISH_TOKEN=... node scripts/release.mjs \
  --apk /path/DockKey.apk --version 3.0.0 --build <versionCode> \
  --notes "DockKey 3.0.0: Kompres Dokumen, login Google, Android 9–15"

# 3) Build lokal di mesin dengan JDK 17 + Android SDK (tanpa kuota cloud)
cd apps/mobile && eas build --local --platform android --profile production
```

`scripts/release.mjs` membaca `minSdk`/`targetSdk` dari `apps/mobile/app.json`,
memverifikasi ukuran + SHA-256 berkas di penyimpanan sebelum menerbitkan, dan
menolak publikasi bila salah satu tidak cocok.
