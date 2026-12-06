# DockWeb integration

DockWeb is the public React/Vite site in the separate DockWeb repository. It mirrors the DockKey catalog and provides browser versions of the media and vector tools.

## Routes

Hash routing is used so static hosting needs no rewrite rules.

| Route | Content |
|---|---|
| `/` | Landing page: hero, catalog, download, privacy, FAQ, support |
| `#/tools/youtube` | YouTube MP4/MP3 tool |
| `#/tools/tiktok` | TikTok video/MP3 tool |
| `#/tools/vectorize` | Maintenance notice while Vector is paused |
| `#/tools/instagram` | Not exposed; Instagram remains Coming Soon |

## Configuration

| Variable | Where | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | DockWeb build environment | HTTPS DockKey API origin |
| `DOCKKEY_ALLOWED_ORIGINS` | DockKey API environment | Exact DockWeb origin(s) for CORS |

DockWeb calls:

- `POST /api/v1/media/resolve` for YouTube/TikTok metadata and signed download URLs.
- `POST /api/v1/vectorize` for SVG generation.

Media bytes are downloaded directly from the signed provider URL. The browser never receives provider credentials.

## CSP

DockWeb's `vercel.json` currently allows:

```text
connect-src 'self' https://*.vercel.app
img-src 'self' data: blob: https:
```

If the API uses a custom domain outside `*.vercel.app`, add that exact origin to `connect-src`. YouTube/TikTok thumbnails require `https:` in `img-src`; SVG previews require `blob:`.

## Behavior when the API is not configured

If `VITE_API_BASE_URL` is empty or not HTTPS, the tool pages render a clear notice and disable submission. They do not pretend to work. The Android app remains the primary way to use DockKey.

## Catalog and versioning

- `SITE.version` is the catalog version (`2.5.0`).
- `SITE.apkVersion` and `SITE.apkBuild` describe the last published stable APK.
- The download card states explicitly when the 2.5.0 APK is not yet published.
- Do not point `SITE.apkUrl` at a 2.5.0 file until the APK has been built and verified.

## Security and compliance

- Never put `VECTORIZER_API_ID`, `VECTORIZER_API_SECRET`, `FASTSAVER_API_KEY`, or `INTERAPI_API_KEY` in Vite variables. `VITE_*` values are public.
- The rights checkbox is required before resolving media.
- Instagram is not exposed because the previously available SaveInsta flow bypasses Cloudflare and conflicts with DockKey's no-bypass rule.
- The site states that media downloads are only for content the user has rights to.
