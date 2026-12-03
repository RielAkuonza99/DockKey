# API Reference

DockKey's backend exposes a small HTTP API through Vercel Functions. The base URL is the deployed API origin.

## Endpoints

### Health check

`GET /api/v1/health`

Returns service health, version, and non-sensitive configuration status.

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