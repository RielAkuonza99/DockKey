# Sesi DockKey · Deploy

## Fokus
Membangun APK, menerbitkan rilis, dan men-deploy web/backend. Tidak mengubah fitur.

## Kondisi sekarang
- Rilis terakhir: **3.0.0 build 28**, 57.185.798 byte, SHA-256
  `84e47990698d379167fb2820cee3422453b8511328a49329c1759b1fc76e686a`,
  ABI arm64-v8a + armeabi-v7a. Unduhan:
  `https://dockkeybackend.vercel.app/api/v2/releases/download/DockKey-v3.0.0-build28.apk`.
- Build EAS: `apps/mobile/eas.json`, profil `production` memakai
  `-PreactNativeArchitectures=arm64-v8a,armeabi-v7a`, `appVersionSource: remote`.
  Token Expo akun `rillku-development` disimpan di catatan lokal, bukan di repo.
- Keystore: `DockKey Release` di server Expo. Sertifikat SHA-1
  `90:3D:CE:88:9A:B1:C1:38:3F:C5:B9:A3:04:F4:6D:16:E0:70:ED:F9` tidak boleh berubah.
- Rilis: `scripts/release.mjs` (unggah DBbyte → daftar di backend → verifikasi), lalu perbarui
  `web/release.json` dan `web/public/releases.json`.
- Vercel: `dockkey_backend` (`prj_rseJDjOKvFwIxF8SgHDnDeiRXp4y`) dan `dockkey-web`
  (`prj_pqhVhYdLZgD3zuVXxr4Ke5WTATz`), tim `team_rHufoV91FLC4vZ0ikKdIZNSK`.
- Batas 12 fungsi Vercel sudah penuh; deploy web pernah tertahan kuota Hobby 100/hari.

## Langkah berikutnya
1. Putuskan ABI rilis berikutnya (dua ABI ~57 MB atau arm64 saja ~42 MB), lalu ukur hasil nyata.
2. Naikkan build ke 29+ hanya setelah perubahan disetujui; verifikasi sidik jari sertifikat tetap
   sama sebelum publikasi.
3. Rapikan `docs/BUILDS.md` agar selalu menunjuk build terakhir.
4. Siapkan urutan deploy yang aman saat kuota Hobby terbatas: backend dulu, web menyusul.

## File kunci
- `apps/mobile/eas.json`, `apps/mobile/app.json`, `apps/mobile/plugins/with-android-optimizations.js`
- `scripts/release.mjs`, `web/release.json`, `web/public/releases.json`
- `docs/BUILDS.md`, `docs/DEPLOYMENT.md`, `docs/ANDROID.md`
