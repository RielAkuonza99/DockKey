# API Reference

DockKey's backend exposes a small HTTP API through Vercel Functions. The base URL is the deployed API origin.

## Endpoints

### Health check

`GET /api/v1/health`

Returns service health, version, and non-sensitive configuration status.

### Cloud status (v2)

`GET /api/v2/status`

Reports whether the optional cloud layer (Neon database, accounts, subscriptions, sync, admin)
is active. Safe to call without a database.

```json
{
  "data": {
    "status": "ok",
    "service": "dockkey-api",
    "version": "3.0.0",
    "cloud": false,
    "database": "disabled"
  },
  "meta": { "action": "cloud-status" }
}
```

`cloud` is `true` only when `DATABASE_URL` is set. `database` is `up`, `down`, or `disabled`.
DockKey keeps working in local-only mode when cloud is disabled.

### Request a verification email

`POST /api/v1/generate`

Request body:

```json
{
  "email": "user@example.com"
}
```

### Verify a magic link

`POST /api/v1/verify`

Request body:

```json
{
  "email": "user@example.com",
  "magicLink": "https://..."
}
```

The magic link must be an HTTPS URL copied from the verification email.

### Remove background

`POST /api/v1/remove-bg`

Removes the background of an image and returns a transparent PNG. Provider keys stay server-side.

```json
{ "image": "<base64 or data URL>", "filename": "foto.jpg" }
```

- `image` — PNG, JPG, or WebP; maximum 3 MB after decoding (Vercel body limit applies).
- Provider chain: Cutout Labs → useknockout → iLoveAPI `removebackgroundimage` (failover only on quota/5xx/timeout/network).
- Rate limit: 6 requests per minute per IP.

Response:

```json
{
  "data": { "image": "<base64 PNG>", "bytes": 18234, "format": "png", "provider": "CutoutLabs" },
  "meta": { "action": "remove-bg" }
}
```

### Resolve a YouTube or TikTok URL

`POST /api/v1/media/resolve`

Request body:

```json
{
  "url": "https://www.youtube.com/watch?v=..."
}
```

Only single public video URLs are accepted. Playlists, channels, profiles,
LIVE rooms, non-HTTPS links, and unknown hosts are rejected with `422`.
Bare YouTube IDs and scheme-less links are normalized automatically. Instagram
Reels/video posts (`/reel/`, `/reels/`, `/p/`, `/tv/`) are supported through
APIPedia. The backend tries APIPedia, then FastSaver, then InterAPI, and switches
automatically when a provider runs out of credits, is rate-limited, or is
unavailable. Provider keys are server-side only. The responding provider is
returned in `meta.provider`. Video resolutions are capped at 1080p and sorted
from the highest available, so the first option is the source maximum.

Successful response:

```json
{
  "data": {
    "platform": "youtube",
    "title": "Video title",
    "author": "Channel",
    "durationSeconds": 42,
    "thumbnail": "https://...",
    "formats": [
      { "id": "video-best", "kind": "video", "label": "1080p", "ext": "mp4", "height": 1080, "url": "https://..." }
    ]
  },
  "meta": { "action": "media-resolve", "provider": "InterAPI" }
}
```

### Document tools

`POST /api/v1/document`

Compress a PDF (`action` omitted or `"compress"`):

```json
{
  "file": "<base64 PDF>",
  "filename": "laporan.pdf",
  "level": "recommended"
}
```

`level` is one of `low`, `recommended` (default), or `extreme`. Payloads are
limited to `DOCUMENT_MAX_BYTES` (3 MB by default) because the body is base64
JSON. iLoveAPI compresses first; CloudConvert (`optimize`, profile `web`) is the
automatic fallback when iLoveAPI is out of credits, rate-limited, or down.

Convert between formats (`action` = `"convert"`):

```json
{
  "action": "convert",
  "file": "<base64 PDF/DOCX/XLSX/PPTX/JPG>",
  "filename": "tugas.docx",
  "conversion": "word-to-pdf"
}
```

`conversion` is one of `pdf-to-word`, `word-to-pdf`, `excel-to-pdf`,
`ppt-to-pdf`, `pdf-to-jpg`, `jpg-to-pdf`. Word/Excel/PowerPoint/PDF conversions
use CloudConvert; PDF→JPG and JPG→PDF use iLoveAPI. Both actions are charged
once to the `document` daily family, even when the chain fails over.

Successful response:

```json
{
  "data": {
    "data": "<base64>",
    "format": "pdf",
    "mime": "application/pdf",
    "filename": "tugas.pdf",
    "inputBytes": 13264,
    "outputBytes": 9792,
    "provider": "CloudConvert",
    "conversion": "word-to-pdf"
  },
  "meta": { "action": "document.convert", "provider": "CloudConvert" }
}
```

### Alight Motion preset links

`POST /api/v1/preset`

```json
{ "url": "https://vm.tiktok.com/ZMabc123/" }
```

Reads the public caption **and** the public comment list (including one page of
replies) to find Alight Motion share links. Only known hosts are returned and
nothing is downloaded. Charged once to the `preset` daily family.

### Music (Audius)

`POST /api/v1/music`

```json
{ "action": "search", "query": "lofi" }
{ "action": "trending" }
{ "action": "stream", "id": "ZRRBr6" }
{ "action": "download", "id": "ZRRBr6" }
```

`search`/`trending` return up to 20 tracks. `stream` returns a short-lived
signed CDN URL for in-app playback (free). `download` returns the same URL but
is charged once to the `media` daily family.

### Provider capability flags

`GET /api/v1/providers`

Returns which login methods and tool families are enabled on this deployment.
Only booleans, the (public) Google OAuth client ID, and the public Android
signing fingerprint used in Google Cloud setup are exposed — never keys.

```json
{
  "data": {
    "auth": { "emailOtp": true, "google": true },
    "googleClientId": "....apps.googleusercontent.com",
    "googleAndroid": { "packageName": "com.dockkey.app", "sha1": "90:3D:...", "projectNumber": "166285786853" },
    "payments": false,
    "tools": { "media": true, "music": true, "removebg": true, "vectorize": false, "vectorizeMaintenance": true, "document": true, "preset": true }
  },
  "meta": { "action": "providers" }
}
```

### Convert an image to SVG

`POST /api/v1/vectorize`

Request body:

```json
{
  "image": "data:image/png;base64,...",
  "filename": "logo.png",
  "mode": "preview"
}
```

`mode` is one of `production`, `preview`, or `test`. The image is converted
through Vectorizer.AI using server-side Basic Auth credentials.

## Error response

Errors use a consistent structure:

```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Terlalu banyak permintaan. Coba lagi sebentar."
  }
}
```

## Common error codes

| HTTP | Code | Meaning |
|---|---|---|
| 400 | `INVALID_REQUEST` | Invalid request body |
| 400 | `MAGIC_LINK_REQUIRED` | Verification link is missing |
| 405 | `METHOD_NOT_ALLOWED` | HTTP method is not supported |
| 429 | `RATE_LIMITED` | DockKey request limit reached |
| 429 | `PROVIDER_QUOTA_OR_RATE_LIMIT` | Provider quota or limit reached |
| 502 | `PROVIDER_AUTH_FAILED` | Provider rejected backend credentials |
| 502 | `PROVIDER_UNAVAILABLE` / `PROVIDER_REJECTED` | Provider unavailable or rejected the operation |
| 503 | `PROVIDER_NOT_CONFIGURED` / `BACKEND_MISCONFIGURED` | Backend configuration is missing or invalid |
| 503 | `RATE_LIMIT_NOT_CONFIGURED` / `RATE_LIMIT_UNAVAILABLE` | Distributed rate limiting is unavailable |
| 504 | `PROVIDER_TIMEOUT` | Provider did not respond in time |

Email addresses are trimmed and lower-cased before being sent to the provider. Raw provider responses and provider session tokens are not returned to the mobile app.