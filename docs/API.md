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
    "version": "3.0.0-beta",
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
- Provider chain: Cutout Labs (primary) → useknockout (failover only on quota/5xx/timeout).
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
The backend calls FastSaver (`https://api.fastsaver.io`) as the primary
provider and automatically switches to InterAPI (`https://api.interapi.dev`)
when FastSaver is out of credits, rate-limited, or unavailable. Provider keys
are server-side only.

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
      { "id": "video-best", "kind": "video", "label": "MP4", "ext": "mp4", "url": "https://..." }
    ]
  },
  "meta": { "action": "media-resolve" }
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