# Production Deployment

This guide records the deployment setup for the DockKey project maintainer.

## Backend on Vercel

1. Import the DockKey repository into the Vercel project.
2. Set the project Root Directory to `apps/api`.
3. Configure the environment variables listed in [apps/api/.env.example](../apps/api/.env.example).
4. Set `AM_API_KEY` using the credential issued by AM API Service.
5. Configure Upstash Redis REST credentials for distributed rate limiting.
6. Set `FASTSAVER_API_KEY` (primary media provider, https://api.fastsaver.io).
7. Set `INTERAPI_API_KEY` (automatic failover provider, https://api.interapi.dev).
   Failover triggers on 402/429/5xx/timeouts — no manual switching needed.
8. Set `VECTORIZER_API_ID` and `VECTORIZER_API_SECRET` for Vectorizer.AI.
   Set `VECTORIZE_MAINTENANCE=true` while the vector feature is paused.
9. Set `APP_MODE=central` for the official DockKey service.
10. (Opsional) Set `DATABASE_URL` ke Neon Postgres untuk mengaktifkan lapisan cloud
    (akun, langganan, kuota per user, rilis, admin). Tanpa nilai ini DockKey tetap
    berjalan lokal dan `GET /api/v2/status` melaporkan `cloud:false`.
11. Deploy the project and check `GET /api/v1/health`. The response reports
    booleans for `fastsaver`, `interapi`, and `vectorizer` configuration.
12. Check `GET /api/v2/status` to confirm `cloud` and `database` state.

Keep provider credentials in Vercel server-side environment variables. Never place them in the mobile app, Expo public variables, GitHub, or build artifacts.

## Android release with EAS

1. From the repository root, install dependencies with `npm install`.
2. Ensure the EAS project is linked in `apps/mobile/app.json`.
3. Set `EXPO_PUBLIC_API_BASE_URL` in the appropriate EAS environment to the HTTPS URL of the production API.
4. Build a preview APK with `npm run build:apk:preview`.
5. Test the send and verify flow on a physical Android device.
6. Build the production APK with `npm run build:apk:production`.

The preview and production profiles are configured to produce APK files.

## Release & updates (tanpa OTA)

DockKey 3.0 tidak memakai EAS Update. `expo-updates` sudah dihapus; aplikasi memeriksa
metadata versi dari `https://www.dockkey.web.id/releases.json` dan menampilkan tautan unduh.

Sinkronkan APK + metadata dengan `scripts/release.mjs` (atau workflow **Release APK**).
Skrip mengunggah APK ke DBbyte, mendaftarkan rilis di backend, lalu memverifikasi tautannya;
situs membaca hasilnya dari `GET /api/v2/releases/latest`. Detail lengkap ada di
[OTA.md](OTA.md) (judul dipertahankan untuk tautan lama, isinya kini menjelaskan alur rilis
tanpa OTA).

## Local development

Run the mobile app from the repository root:

```bash
npm run dev:mobile
```

Run the API locally:

```bash
npm run dev:api
```

For physical-device testing, configure a reachable LAN address or HTTPS API URL instead of `localhost`.

## Release checks

- Confirm the health endpoint reports provider and rate-limit configuration as available.
- Test email generation with an address you control.
- Test verification using the HTTPS magic link received by email.
- Confirm rate limiting responds with HTTP 429 when the configured limit is exceeded.
- Test the preview APK before producing the production APK.
- Confirm no provider key or deployment secret is present in the repository or APK.